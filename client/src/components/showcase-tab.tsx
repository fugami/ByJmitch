import { useQuery } from "@tanstack/react-query";
import { Post } from "@shared/schema";
import { motion } from "framer-motion";
import { useLocation } from "wouter";

export function ShowcaseTab() {
  const { data: allPosts, isLoading } = useQuery<Post[]>({
    queryKey: ['/api/posts'],
  });

  // Filter posts to only show showcase projects
  const projects = allPosts?.filter(post => post.type === 'showcase') || [];
  const [, navigate] = useLocation();

  const formatDate = (dateStr: string) => {
    // Handle both "Dec 2023" format and ISO date format
    let date: Date;
    
    if (dateStr.includes('-')) {
      // ISO date format (YYYY-MM-DD)
      date = new Date(dateStr);
    } else {
      // "Dec 2023" format
      const months: Record<string, string> = {
        'Jan': '01', 'Feb': '02', 'Mar': '03', 'Apr': '04',
        'May': '05', 'Jun': '06', 'Jul': '07', 'Aug': '08',
        'Sep': '09', 'Oct': '10', 'Nov': '11', 'Dec': '12'
      };
      
      const [month, year] = dateStr.split(' ');
      const monthNum = months[month] || '01';
      date = new Date(`${year}-${monthNum}-01`);
    }
    
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    
    return `${year}.${month}.${day}`;
  };

  // Get actual project images from the project data
  const getProjectImages = (project: Post): string[] => {
    // First check if project has imageUrls array
    if (project.imageUrls && project.imageUrls.length > 0) {
      return project.imageUrls;
    }
    
    // Fall back to single imageUrl if available
    if (project.imageUrl) {
      return [project.imageUrl];
    }
    
    // Return empty array if no images - component will handle this case
    return [];
  };

  if (isLoading) {
    return (
      <div className="space-y-0">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center py-6 border-b border-border/30">
            <div className="w-20 h-6 bg-muted animate-pulse mr-8"></div>
            <div className="w-16 h-16 bg-muted animate-pulse mr-8"></div>
            <div className="flex-1">
              <div className="h-4 bg-muted animate-pulse w-3/4"></div>
            </div>
            <div className="w-20 h-8 bg-muted animate-pulse"></div>
          </div>
        ))}
      </div>
    );
  }

  // Show empty state if no projects
  if (projects.length === 0) {
    return (
      <div className="flex items-center justify-center py-32">
        <p className="text-muted-foreground text-lg font-mono">
          There's nothing here yet
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-0 font-mono">
      {projects?.map((project, index) => (
        <motion.div
          key={project.id}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: index * 0.05 }}
          viewport={{ once: true }}
          className="group flex items-center py-8 border-b border-border/20 hover:bg-muted/5 transition-colors duration-300 pt-[0px] pb-[0px]"
          data-testid={`showcase-project-${project.id}`}
        >
          {/* Date */}
          <div className="w-24 flex-shrink-0 mr-8">
            <span className="text-foreground tracking-wider font-bold text-[20px]">
              {formatDate(project.date)}
            </span>
          </div>

          {/* Images - Show all preview images by default */}
          <div className="flex-shrink-0 mr-8 relative">
            {(() => {
              const projectImages = getProjectImages(project);
              
              if (projectImages.length === 0) {
                // Show placeholder when no images are available
                return (
                  <div className="w-16 h-24 bg-muted/30 border border-border/20 rounded flex items-center justify-center">
                    <span className="text-muted-foreground text-xs">No Image</span>
                  </div>
                );
              }

              return (
                <motion.div 
                  className="flex"
                  animate={{
                    gap: "0px"
                  }}
                  whileHover={{
                    gap: "15px"
                  }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                >
                  {projectImages.map((img, i) => (
                    <div key={i} className="w-16 h-24 overflow-hidden">
                      <img 
                        src={img}
                        alt=""
                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 select-none pointer-events-none transition-all duration-300"
                        draggable={false}
                      />
                    </div>
                  ))}
                </motion.div>
              );
            })()}
          </div>

          {/* Spacer to push content right */}
          <div className="flex-1"></div>

          {/* Project Info & Action */}
          <div className="flex-shrink-0 text-right space-y-1">
            {/* Project Title */}
            <h3 className="text-sm text-primary font-bold tracking-widest uppercase leading-tight font-mono" data-testid={`project-title-${project.id}`}>
              {project.title}
            </h3>
            
            {/* Project Type */}
            <div className="text-xs text-accent font-mono tracking-wider uppercase">
              {project.category}
            </div>
            
            {/* Action Button */}
            <button 
              className="mt-2 px-4 py-2 bg-primary text-primary-foreground text-xs hover:bg-accent transition-colors duration-200 font-bold tracking-widest uppercase edgy-border"
              onClick={() => navigate(`/showcase/${project.id}`)}
              data-testid={`button-view-project-${project.id}`}
            >
              VIEW
            </button>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
