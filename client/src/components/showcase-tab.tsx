import { useQuery } from "@tanstack/react-query";
import { ShowcaseProject } from "@shared/schema";
import { motion } from "framer-motion";
import { useLocation } from "wouter";

export function ShowcaseTab() {
  const { data: projects, isLoading } = useQuery<ShowcaseProject[]>({
    queryKey: ['/api/showcase-projects'],
  });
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

  // Project-specific preview images
  const getProjectImages = (project: ShowcaseProject, index: number): string[] => {
    const imageSets = [
      // TaskFlow Dashboard - UI/UX focused
      [
        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=150&h=150&fit=crop",
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=150&h=150&fit=crop",
        "https://images.unsplash.com/photo-1553877522-43269d4ea984?w=150&h=150&fit=crop",
        "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=150&h=150&fit=crop"
      ],
      // Mindful Moments - App screenshots
      [
        "https://images.unsplash.com/photo-1544027993-37dbfe43562a?w=150&h=150&fit=crop",
        "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=150&h=150&fit=crop",
        "https://images.unsplash.com/photo-1512486130939-2c4f79935e4f?w=150&h=150&fit=crop"
      ],
      // Artisan Marketplace - E-commerce
      [
        "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=150&h=150&fit=crop",
        "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=150&h=150&fit=crop",
        "https://images.unsplash.com/photo-1556742111-a301076d9d18?w=150&h=150&fit=crop",
        "https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=150&h=150&fit=crop",
        "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=150&h=150&fit=crop"
      ],
      // FinanceFlow Analytics - Data viz
      [
        "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=150&h=150&fit=crop",
        "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=150&h=150&fit=crop"
      ],
      // DesignSystem Pro - Design system
      [
        "https://images.unsplash.com/photo-1559028006-448665bd7c7f?w=150&h=150&fit=crop",
        "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=150&h=150&fit=crop",
        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=150&h=150&fit=crop",
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=150&h=150&fit=crop"
      ],
      // EduFlow Learning - Education
      [
        "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=150&h=150&fit=crop",
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=150&h=150&fit=crop",
        "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=150&h=150&fit=crop"
      ]
    ];

    return imageSets[index % imageSets.length] || imageSets[0];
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
              const projectImages = getProjectImages(project, index);
              
              return (
                <motion.div 
                  className="flex"
                  animate={{
                    gap: "0px"
                  }}
                  whileHover={{
                    gap: "5px"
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
              {project.projectType}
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
