import { useState } from "react";
import { FeedItem } from "@shared/schema";
import { Star, ChevronDown, Pencil, Code, Video, Palette } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface FeedItemProps {
  item: FeedItem;
}

export function FeedItemComponent({ item }: FeedItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'writing':
        return <Pencil className="w-4 h-4" />;
      case 'development':
        return <Code className="w-4 h-4" />;
      case 'education':
        return <Video className="w-4 h-4" />;
      case 'ui/ux design':
      case 'mobile app':
        return <Palette className="w-4 h-4" />;
      default:
        return <Pencil className="w-4 h-4" />;
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(timestamp).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (days > 0) {
      return `${days} day${days > 1 ? 's' : ''} ago`;
    } else if (hours > 0) {
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
      return 'Just now';
    }
  };

  const getProjectTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'video': 'bg-primary/20 text-primary border border-primary/30',
      'photography': 'bg-secondary/20 text-secondary border border-secondary/30',
      'design': 'bg-accent/20 text-accent border border-accent/30',
      'writing': 'bg-primary/15 text-primary border border-primary/20',
      'website': 'bg-secondary/15 text-secondary border border-secondary/20',
      'UI/UX Design': 'bg-primary/20 text-primary border border-primary/30',
      'Mobile App': 'bg-secondary/20 text-secondary border border-secondary/30',
      'Web Platform': 'bg-accent/20 text-accent border border-accent/30',
      'Data Viz': 'bg-primary/15 text-primary border border-primary/20',
      'Design System': 'bg-secondary/15 text-secondary border border-secondary/20',
      'EdTech': 'bg-accent/15 text-accent border border-accent/20',
      'development': 'bg-primary/20 text-primary border border-primary/30',
      'education': 'bg-secondary/20 text-secondary border border-secondary/30',
      'ui/ux design': 'bg-accent/20 text-accent border border-accent/30',
      'mobile app': 'bg-secondary/20 text-secondary border border-secondary/30'
    };
    return colors[type.toLowerCase()] || 'bg-primary/15 text-primary border border-primary/20';
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4 cursor-pointer hover:shadow-md transition-all">
      <div 
        className="flex items-start justify-between"
        onClick={() => setIsExpanded(!isExpanded)}
        data-testid={`feed-item-${item.id}`}
      >
        <div className="flex items-start space-x-3 flex-1">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center mt-1 ${
            item.isShowcase ? 'bg-amber-100 dark:bg-amber-900' : 'bg-secondary'
          }`}>
            {item.isShowcase ? (
              <Star className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            ) : (
              <div className="text-secondary-foreground">
                {getIcon(item.category)}
              </div>
            )}
          </div>
          <div className="flex-1">
            <p className="text-foreground font-medium">{item.title}</p>
            <div className="flex items-center space-x-3 mt-2">
              <span className="text-xs text-muted-foreground">
                {formatTimestamp(item.timestamp)}
              </span>
              {item.isShowcase && (
                <span className="text-xs bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200 px-2 py-1 rounded font-medium">
                  Showcase
                </span>
              )}
              <span className={`text-xs px-2 py-1 rounded ${getProjectTypeColor(item.category)}`}>
                {item.category}
              </span>
            </div>
          </div>
        </div>
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        </motion.div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="mt-4 pt-4 border-t border-border" data-testid={`feed-item-content-${item.id}`}>
              {item.imageUrl && (
                <img 
                  src={item.imageUrl} 
                  alt={item.title}
                  className="w-full h-48 object-cover rounded-lg mb-3"
                />
              )}
              
              {item.description && (
                <p className="text-muted-foreground mb-3">{item.description}</p>
              )}

              {item.details && (
                <div className="space-y-2">
                  {typeof item.details === 'object' && Object.entries(item.details).map(([key, value]) => (
                    <div key={key} className="text-sm">
                      <span className="font-medium capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}:</span>{' '}
                      <span className="text-muted-foreground">{String(value)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
