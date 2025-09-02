import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FeedItem } from "@shared/schema";
import { Heatmap } from "./heatmap";
import { Star, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function FeedTab() {
  const { data: feedItems, isLoading } = useQuery<FeedItem[]>({
    queryKey: ['/api/feed-items'],
  });

  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const toggleItem = (id: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  };

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(timestamp).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (days > 0) {
      return `${days}d`;
    } else if (hours > 0) {
      return `${hours}h`;
    } else {
      return 'now';
    }
  };

  if (isLoading) {
    return (
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-3">
          <div className="animate-pulse h-8 bg-muted rounded w-3/4"></div>
          <div className="animate-pulse h-8 bg-muted rounded w-2/3"></div>
          <div className="animate-pulse h-8 bg-muted rounded w-4/5"></div>
        </div>
        <div className="lg:col-span-1">
          <div className="animate-pulse bg-card border border-border rounded-lg p-6 h-64"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Minimal Feed Content */}
      <div className="lg:col-span-2">
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-6 text-primary uppercase tracking-widest">RECENT ACTIVITY</h2>
        </div>

        <div className="space-y-1">
          {feedItems?.map((item) => (
            <div key={item.id} className="group">
              <div 
                className={`flex items-center justify-between py-3 px-0 transition-colors ${
                  item.isPrivate ? 'opacity-60' : 'cursor-pointer hover:bg-muted/30 rounded-sm'
                }`}
                onClick={() => !item.isPrivate && toggleItem(item.id)}
                data-testid={`feed-item-${item.id}`}
              >
                <div className="flex items-center space-x-3 flex-1">
                  {item.isShowcase && (
                    <Star className="w-4 h-4 text-amber-500 flex-shrink-0" />
                  )}
                  <span className={`font-light leading-relaxed ${
                    item.isPrivate ? 'text-muted-foreground italic' : 'text-foreground'
                  }`}>
                    {item.title}
                  </span>
                </div>
                <div className="flex items-center space-x-3 flex-shrink-0">
                  <span className="text-xs text-muted-foreground font-mono w-8 text-right">
                    {formatTimestamp(item.timestamp)}
                  </span>
                  {!item.isPrivate && (
                    <motion.div
                      animate={{ rotate: expandedItems.has(item.id) ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    </motion.div>
                  )}
                </div>
              </div>

              <AnimatePresence>
                {expandedItems.has(item.id) && !item.isPrivate && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="pl-7 pb-4 pt-2" data-testid={`feed-item-content-${item.id}`}>
                      {item.imageUrl && (
                        <img 
                          src={item.imageUrl} 
                          alt={item.title}
                          className="w-full max-w-md h-48 object-cover rounded-lg mb-3"
                        />
                      )}
                      
                      {item.description && (
                        <p className="text-muted-foreground font-light leading-relaxed mb-3 max-w-lg">
                          {item.description}
                        </p>
                      )}

                      {item.details && (
                        <div className="space-y-1 text-sm">
                          {typeof item.details === 'object' && Object.entries(item.details).map(([key, value]) => (
                            <div key={key} className="flex">
                              <span className="text-muted-foreground font-mono text-xs w-24 flex-shrink-0">
                                {key.replace(/([A-Z])/g, ' $1').trim()}:
                              </span>
                              <span className="text-foreground font-light">{String(value)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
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
