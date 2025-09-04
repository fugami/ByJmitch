import { useQuery } from "@tanstack/react-query";
import { ActivityData, Post } from "@shared/schema";
import { useMemo } from "react";

// Custom hook to calculate heatmap stats
export function useHeatmapStats() {
  const { data: posts, isLoading: postsLoading } = useQuery<Post[]>({
    queryKey: ['/api/posts'],
  });

  const { heatmapData, stats, maxShips } = useMemo(() => {
    if (!posts) return { heatmapData: [], stats: { total: 0, thisWeek: 0, currentStreak: 0, bestStreak: 0 }, maxShips: 0 };

    // Count all posts (both ships and showcases) by date
    const allPosts = posts; // Count both 'ship' and 'showcase' types
    const shipCountByDate = new Map<string, number>();
    
    // Count all posts by date from actual posts (using local time)
    allPosts.forEach(post => {
      const date = new Date(post.timestamp);
      const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      shipCountByDate.set(dateStr, (shipCountByDate.get(dateStr) || 0) + 1);
    });

    // Generate 4 weeks of data (28 days) with most recent day in bottom right
    const weeks = [];
    const today = new Date();
    let maxShipsInPeriod = 0;
    
    // Calculate the start date (27 days ago) to end on today
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - 27);
    
    for (let week = 0; week < 4; week++) {
      const weekData = [];
      for (let day = 0; day < 7; day++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + (week * 7 + day));
        const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        const shipCount = shipCountByDate.get(dateStr) || 0;
        
        // Track maximum ships in any single day
        maxShipsInPeriod = Math.max(maxShipsInPeriod, shipCount);
        
        weekData.push({
          date: dateStr,
          shipCount
        });
      }
      weeks.push(weekData);
    }

    // Calculate stats from last 28 days of actual posts
    const last28Days = new Date(today);
    last28Days.setDate(today.getDate() - 28);
    
    const recentShips = allPosts.filter(post => {
      const postDate = new Date(post.timestamp);
      return postDate >= last28Days;
    });
    const totalShips = recentShips.length;
    
    // This week ships
    const thisWeekStart = new Date(today);
    thisWeekStart.setDate(today.getDate() - today.getDay());
    const thisWeekShips = allPosts
      .filter(post => {
        const postDate = new Date(post.timestamp);
        return postDate >= thisWeekStart;
      })
      .length;

    // Calculate streaks based on the actual daily data in the heatmap
    let currentStreak = 0;
    let bestStreak = 0;
    
    // Flatten heatmap data and sort by date (most recent first)
    const allDays = weeks.flat().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    // Calculate current streak (from most recent day backwards)
    for (const day of allDays) {
      if (day.shipCount > 0) {
        currentStreak++;
      } else {
        // Stop counting current streak when we hit a day with no activity
        break;
      }
    }
    
    // Calculate best streak (scan through all days for longest consecutive sequence)
    let tempStreak = 0;
    for (const day of allDays) {
      if (day.shipCount > 0) {
        tempStreak++;
        bestStreak = Math.max(bestStreak, tempStreak);
      } else {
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
      },
      maxShips: maxShipsInPeriod
    };
  }, [posts]);

  return { heatmapData, stats, maxShips, isLoading: postsLoading };
}

export function Heatmap() {
  const { heatmapData, stats, maxShips, isLoading: postsLoading } = useHeatmapStats();

  const getOpacityStyle = (shipCount: number) => {
    if (maxShips === 0) {
      // If no ships at all, show minimum opacity
      return { opacity: 0.2 };
    }
    
    if (shipCount === 0) {
      return { opacity: 0.2 };
    }
    
    // Calculate proportional opacity: ((100-20) * (ships/max)) + 20
    const opacityPercentage = ((100 - 20) * (shipCount / maxShips)) + 20;
    return { opacity: opacityPercentage / 100 };
  };

  if (postsLoading) {
    return (
      <div className="bg-card border border-border rounded-lg p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4">Shipping Activity</h3>
        <div className="animate-pulse bg-muted h-32 rounded"></div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-card border border-border rounded-lg p-6 mb-6 edgy-border">
        <h3 className="text-lg font-bold mb-4 text-primary uppercase tracking-widest">SHIPPING ACTIVITY</h3>
        <p className="text-sm text-muted-foreground mb-4 font-mono">
          <span className="font-bold text-accent">{stats.total} SHIPS</span> IN THE LAST 28 DAYS
        </p>
        
        <div className="space-y-2">
          <div className="grid grid-cols-7 gap-2 w-full">
            {heatmapData.map((week, weekIndex) =>
              week.map((day, dayIndex) => (
                <div
                  key={`${weekIndex}-${dayIndex}`}
                  className="aspect-square rounded-sm transition-all duration-200 hover:scale-110 hover:ring-2 hover:ring-primary cursor-pointer bg-accent relative group"
                  style={getOpacityStyle(day.shipCount)}
                  data-testid={`heatmap-cell-${day.date}`}
                >
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <span className="text-white font-bold text-xs">{day.shipCount}</span>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground mt-3">
            <span>Less</span>
            <div className="flex space-x-1">
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
                const exampleShips = Math.round(maxShips * ratio);
                return (
                  <div
                    key={index}
                    className="w-3 h-3 rounded-sm bg-accent"
                    style={getOpacityStyle(exampleShips)}
                    title={`${exampleShips} ships`}
                  />
                );
              })}
            </div>
            <span>More</span>
          </div>
        </div>
      </div>

      
    </>
  );
}
