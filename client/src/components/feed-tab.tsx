import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Post } from "@shared/schema";
import { Heatmap, useHeatmapStats } from "./heatmap";
import { AudioPlayer } from "./ui/audio-player";
import { ImageGalleryModal } from "./image-gallery-modal";
import { Star, ChevronDown, BarChart3, PieChart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

// Helper function to generate display title
const getDisplayTitle = (item: Post) => {
  const categories = item.categories || [];
  
  // Special case for morning pages
  if (categories.includes('morning-pages')) {
    return 'Jordan practiced morning pages.';
  }
  
  // Extract original title from the prefixed title
  let originalTitle = item.title;
  if (item.title.startsWith('Jordan practiced ')) {
    originalTitle = item.title.replace('Jordan practiced ', '');
  }
  
  if (item.type === 'ship') {
    // Practice posts
    if (categories.length === 0) {
      return originalTitle;
    } else if (categories.length === 1) {
      return `Jordan practiced ${categories[0]} with his ${originalTitle}.`;
    } else if (categories.length === 2) {
      return `Jordan practiced ${categories[0]} & ${categories[1]} with his ${originalTitle}.`;
    } else {
      // More than 2 categories, show first two with & 
      return `Jordan practiced ${categories[0]} & ${categories[1]} with his ${originalTitle}.`;
    }
  } else {
    // Showcase posts: "Jordan shipped a [category] with his [title]."
    return categories.length > 0 
      ? `Jordan shipped a ${categories[0]} with his ${originalTitle}.`
      : originalTitle;
  }
};

export function FeedTab() {
  const [, navigate] = useLocation();
  const { data: allPosts, isLoading } = useQuery<Post[]>({
    queryKey: ['/api/posts'],
  });

  // Get calculated streak stats from the heatmap hook
  const { stats } = useHeatmapStats();

  // Show all posts in the feed (both ships and showcase projects)
  const feedItems = allPosts || [];
  const showcaseProjects = allPosts?.filter(post => post.type === 'showcase') || [];

  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [analyticsView, setAnalyticsView] = useState<'ships' | 'all'>('ships');
  const [galleryModal, setGalleryModal] = useState<{
    isOpen: boolean;
    images: string[];
    initialIndex: number;
    title: string;
  }>({ isOpen: false, images: [], initialIndex: 0, title: '' });

  const toggleItem = (id: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  };

  const hasExpandableContent = (item: Post) => {
    if (item.type === 'showcase') return true; // Showcase projects always have view more button
    return !!(item.description || 
              item.imageUrl || 
              (item.imageUrls && item.imageUrls.length > 0) || 
              item.voiceRecordingUrl || 
              item.details);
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

  const openGallery = (item: Post, imageIndex: number = 0) => {
    const images: string[] = [];
    if (item.imageUrls && item.imageUrls.length > 0) {
      images.push(...item.imageUrls);
    } else if (item.imageUrl) {
      images.push(item.imageUrl);
    }
    
    if (images.length > 0) {
      setGalleryModal({
        isOpen: true,
        images,
        initialIndex: imageIndex,
        title: item.title
      });
    }
  };

  const closeGallery = () => {
    setGalleryModal({ isOpen: false, images: [], initialIndex: 0, title: '' });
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
                  item.isPrivate || !hasExpandableContent(item) ? 'opacity-60' : 'cursor-pointer hover:bg-muted/30 rounded-sm'
                }`}
                onClick={() => !item.isPrivate && hasExpandableContent(item) && toggleItem(item.id)}
                data-testid={`feed-item-${item.id}`}
              >
                <div className="flex items-center space-x-3 flex-1">
                  {item.type === 'showcase' && (
                    <Star className="w-4 h-4 text-amber-500 flex-shrink-0" />
                  )}
                  <span className={`font-light leading-relaxed ${
                    item.isPrivate || !hasExpandableContent(item) ? 'text-muted-foreground' : 'text-foreground'
                  }`}>
                    {getDisplayTitle(item)}
                  </span>
                </div>
                <div className="flex items-center space-x-3 flex-shrink-0">
                  <span className={`text-xs text-muted-foreground font-mono w-10 text-right ${
                    !item.isPrivate && hasExpandableContent(item) ? '' : 'mr-7'
                  }`}>
                    {formatTimestamp(item.timestamp)}
                  </span>
                  {!item.isPrivate && hasExpandableContent(item) && (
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
                {expandedItems.has(item.id) && !item.isPrivate && hasExpandableContent(item) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="pl-7 pb-4 pt-2" data-testid={`feed-item-content-${item.id}`}>
                      {item.type === 'showcase' ? (
                        // Showcase projects: only show images and view more button
                        <div>
                          {/* Display multiple images if available */}
                          {(item.imageUrls && item.imageUrls.length > 0) ? (
                            <div className={`mb-3 ${item.imageUrls.length === 1 ? 'max-w-md' : 'grid grid-cols-2 gap-2 max-w-2xl'}`}>
                              {item.imageUrls.map((imageUrl, index) => (
                                <img 
                                  key={index}
                                  src={imageUrl} 
                                  alt={`${item.title} image ${index + 1}`}
                                  className="w-full h-48 object-cover rounded-lg border border-border cursor-pointer hover:opacity-90 transition-opacity"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openGallery(item, index);
                                  }}
                                  data-testid={`gallery-image-${item.id}-${index}`}
                                />
                              ))}
                            </div>
                          ) : item.imageUrl && (
                            <img 
                              src={item.imageUrl} 
                              alt={item.title}
                              className="w-full max-w-md h-48 object-cover rounded-lg border border-border mb-3 cursor-pointer hover:opacity-90 transition-opacity"
                              onClick={(e) => {
                                e.stopPropagation();
                                openGallery(item, 0);
                              }}
                              data-testid={`gallery-image-${item.id}-0`}
                            />
                          )}
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => navigate(`/showcase/${item.id}`)}
                            className="mt-2"
                          >
                            View More
                          </Button>
                        </div>
                      ) : (
                        // Ship posts: show all content
                        <div>
                          {/* Display multiple images if available */}
                          {(item.imageUrls && item.imageUrls.length > 0) ? (
                            <div className={`mb-3 ${item.imageUrls.length === 1 ? 'max-w-md' : 'grid grid-cols-2 gap-2 max-w-2xl'}`}>
                              {item.imageUrls.map((imageUrl, index) => (
                                <img 
                                  key={index}
                                  src={imageUrl} 
                                  alt={`${item.title} image ${index + 1}`}
                                  className="w-full h-48 object-cover rounded-lg border border-border cursor-pointer hover:opacity-90 transition-opacity"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openGallery(item, index);
                                  }}
                                  data-testid={`gallery-image-${item.id}-${index}`}
                                />
                              ))}
                            </div>
                          ) : item.imageUrl && (
                            <img 
                              src={item.imageUrl} 
                              alt={item.title}
                              className="w-full max-w-md h-48 object-cover rounded-lg border border-border mb-3 cursor-pointer hover:opacity-90 transition-opacity"
                              onClick={(e) => {
                                e.stopPropagation();
                                openGallery(item, 0);
                              }}
                              data-testid={`gallery-image-${item.id}-0`}
                            />
                          )}
                          
                          {item.voiceRecordingUrl && (
                            <div className="mb-3">
                              <AudioPlayer audioUrl={item.voiceRecordingUrl} />
                            </div>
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
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>

      {/* Sidebar with Analytics */}
      <div className="lg:col-span-1">
        <div className="sticky top-24 space-y-6">
          <Heatmap />
          
          {/* Quick Stats */}
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="text-sm font-bold text-primary uppercase tracking-wide mb-4">QUICK STATS</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-xs text-muted-foreground font-mono">TOTAL:</span>
                <span className="text-xs font-mono">{feedItems?.filter(item => !item.isShowcase).length || 0} SHIPS</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-xs text-muted-foreground font-mono">THIS WEEK:</span>
                <span className="text-xs font-mono">
                  {feedItems?.filter(item => {
                    const itemDate = new Date(item.timestamp);
                    const weekAgo = new Date();
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return itemDate >= weekAgo && !item.isShowcase;
                  }).length || 0} SHIPS
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-muted-foreground font-mono">CURRENT STREAK:</span>
                <span className="text-xs font-mono">{stats.currentStreak} DAYS</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-muted-foreground font-mono">BEST STREAK:</span>
                <span className="text-xs font-mono">{stats.bestStreak} DAYS</span>
              </div>
              
            </div>
          </div>

          {/* Type Breakdown */}
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-primary uppercase tracking-wide">TYPE BREAKDOWN</h3>
              <div className="flex space-x-1">
                <Button
                  size="sm"
                  variant={analyticsView === 'ships' ? 'default' : 'ghost'}
                  onClick={() => setAnalyticsView('ships')}
                  className="h-6 px-2 text-xs"
                >
                  PRACTICES
                </Button>
                <Button
                  size="sm"
                  variant={analyticsView === 'all' ? 'default' : 'ghost'}
                  onClick={() => setAnalyticsView('all')}
                  className="h-6 px-2 text-xs"
                >
                  SHOWCASES
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              {(() => {
                const items = analyticsView === 'ships' 
                  ? feedItems?.filter(item => item.type === 'ship') || []
                  : feedItems?.filter(item => item.type === 'showcase') || [];
                
                const typeCounts = items.reduce((acc, item) => {
                  const categories = item.categories || [];
                  categories.forEach(category => {
                    acc[category] = (acc[category] || 0) + 1;
                  });
                  return acc;
                }, {} as Record<string, number>);
                
                const total = Object.values(typeCounts).reduce((sum, count) => sum + count, 0);
                
                return Object.entries(typeCounts)
                  .filter(([type]) => type && type !== 'null')
                  .sort(([,a], [,b]) => b - a)
                  .map(([type, count]) => (
                    <div key={type} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-mono uppercase">{type}:</span>
                        <span className="font-mono">{count}</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-1.5">
                        <div 
                          className="bg-accent h-1.5 rounded-full transition-all duration-500"
                          style={{ width: `${(count / total) * 100}%` }}
                        />
                      </div>
                    </div>
                  ));
              })()}
            </div>
          </div>
        </div>
      </div>

      {/* Image Gallery Modal */}
      <ImageGalleryModal
        isOpen={galleryModal.isOpen}
        onClose={closeGallery}
        images={galleryModal.images}
        initialIndex={galleryModal.initialIndex}
        title={galleryModal.title}
      />
    </div>
  );
}
