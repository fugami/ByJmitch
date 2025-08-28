import { useQuery } from "@tanstack/react-query";
import { ActivityData } from "@shared/schema";
import { useMemo } from "react";

export function Heatmap() {
  const { data: activityData, isLoading } = useQuery<ActivityData[]>({
    queryKey: ['/api/activity-data'],
  });

  const { heatmapData, stats } = useMemo(() => {
    if (!activityData) return { heatmapData: [], stats: { total: 0, thisWeek: 0, currentStreak: 0, bestStreak: 0 } };

    // Create a map for quick lookup
    const dataMap = new Map(activityData.map(item => [item.date, item.shipCount]));

    // Generate 53 weeks of data (365 days)
    const weeks = [];
    const today = new Date();
    
    for (let week = 52; week >= 0; week--) {
      const weekData = [];
      for (let day = 0; day < 7; day++) {
        const date = new Date(today);
        date.setDate(date.getDate() - (week * 7 + day));
        const dateStr = date.toISOString().split('T')[0];
        const shipCount = dataMap.get(dateStr) || 0;
        
        weekData.push({
          date: dateStr,
          shipCount,
          level: Math.min(shipCount, 4) // Cap at level 4 for colors
        });
      }
      weeks.push(weekData);
    }

    // Calculate stats
    const totalShips = activityData.reduce((sum, item) => sum + item.shipCount, 0);
    
    // This week ships
    const thisWeekStart = new Date(today);
    thisWeekStart.setDate(today.getDate() - today.getDay());
    const thisWeekShips = activityData
      .filter(item => new Date(item.date) >= thisWeekStart)
      .reduce((sum, item) => sum + item.shipCount, 0);

    // Calculate streaks
    let currentStreak = 0;
    let bestStreak = 0;
    let tempStreak = 0;
    
    const sortedData = activityData.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    for (const item of sortedData) {
      if (item.shipCount > 0) {
        tempStreak++;
        if (tempStreak === 1 && currentStreak === 0) {
          currentStreak = tempStreak;
        } else if (currentStreak > 0) {
          currentStreak = tempStreak;
        }
        bestStreak = Math.max(bestStreak, tempStreak);
      } else {
        if (currentStreak > 0) {
          currentStreak = 0;
        }
        tempStreak = 0;
      }
    }

    return {
      heatmapData: weeks,
      stats: {
        total: totalShips,
        thisWeek: thisWeekShips,
        currentStreak,
        bestStreak
      }
    };
  }, [activityData]);

  const getColorClass = (level: number) => {
    const colors = [
      'bg-gray-100 dark:bg-gray-800',
      'bg-green-200 dark:bg-green-900',
      'bg-green-300 dark:bg-green-700',
      'bg-green-400 dark:bg-green-600',
      'bg-green-500 dark:bg-green-500'
    ];
    return colors[level] || colors[0];
  };

  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-lg p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4">Shipping Activity</h3>
        <div className="animate-pulse bg-muted h-32 rounded"></div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-card border border-border rounded-lg p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4">Shipping Activity</h3>
        <p className="text-sm text-muted-foreground mb-4">
          <span className="font-medium text-foreground">{stats.total} ships</span> in the last year
        </p>
        
        <div className="space-y-2">
          <div className="flex text-xs text-muted-foreground justify-between">
            <span>Jan</span>
            <span>Dec</span>
          </div>
          <div className="grid grid-cols-53 gap-1">
            {heatmapData.map((week, weekIndex) =>
              week.map((day, dayIndex) => (
                <div
                  key={`${weekIndex}-${dayIndex}`}
                  className={`w-3 h-3 rounded-sm transition-all duration-200 hover:scale-110 hover:ring-2 hover:ring-primary cursor-pointer ${getColorClass(day.level)}`}
                  title={`${day.shipCount} ships on ${new Date(day.date).toLocaleDateString()}`}
                  data-testid={`heatmap-cell-${day.date}`}
                />
              ))
            )}
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground mt-3">
            <span>Less</span>
            <div className="flex space-x-1">
              {[0, 1, 2, 3, 4].map(level => (
                <div
                  key={level}
                  className={`w-3 h-3 rounded-sm ${getColorClass(level)}`}
                />
              ))}
            </div>
            <span>More</span>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4">Quick Stats</h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">This week</span>
            <span className="font-semibold" data-testid="stat-this-week">{stats.thisWeek} ships</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Showcases</span>
            <span className="font-semibold" data-testid="stat-showcases">12 projects</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Current streak</span>
            <span className="font-semibold text-primary" data-testid="stat-current-streak">{stats.currentStreak} days</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Best streak</span>
            <span className="font-semibold" data-testid="stat-best-streak">{stats.bestStreak} days</span>
          </div>
        </div>
      </div>
    </>
  );
}
