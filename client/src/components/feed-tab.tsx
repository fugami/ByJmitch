import { useQuery } from "@tanstack/react-query";
import { FeedItem } from "@shared/schema";
import { FeedItemComponent } from "./feed-item";
import { Heatmap } from "./heatmap";

export function FeedTab() {
  const { data: feedItems, isLoading } = useQuery<FeedItem[]>({
    queryKey: ['/api/feed-items'],
  });

  if (isLoading) {
    return (
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="animate-pulse bg-card border border-border rounded-lg p-4 h-24"></div>
          <div className="animate-pulse bg-card border border-border rounded-lg p-4 h-24"></div>
          <div className="animate-pulse bg-card border border-border rounded-lg p-4 h-24"></div>
        </div>
        <div className="lg:col-span-1">
          <div className="animate-pulse bg-card border border-border rounded-lg p-6 h-64"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Feed Content */}
      <div className="lg:col-span-2 space-y-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold">Recent Activity</h2>
          <span className="text-sm text-muted-foreground">
            {feedItems?.length || 0} items
          </span>
        </div>

        {feedItems?.map((item) => (
          <FeedItemComponent key={item.id} item={item} />
        ))}
      </div>

      {/* Sidebar with Heatmap */}
      <div className="lg:col-span-1">
        <div className="sticky top-24">
          <Heatmap />
        </div>
      </div>
    </div>
  );
}
