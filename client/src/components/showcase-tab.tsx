import { useQuery } from "@tanstack/react-query";
import { ShowcaseProject } from "@shared/schema";
import { motion } from "framer-motion";

export function ShowcaseTab() {
  const { data: projects, isLoading } = useQuery<ShowcaseProject[]>({
    queryKey: ['/api/showcase-projects'],
  });

  const formatDate = (dateStr: string) => {
    // Convert "Dec 2023" format to "121223" format
    const months: Record<string, string> = {
      'Jan': '01', 'Feb': '02', 'Mar': '03', 'Apr': '04',
      'May': '05', 'Jun': '06', 'Jul': '07', 'Aug': '08',
      'Sep': '09', 'Oct': '10', 'Nov': '11', 'Dec': '12'
    };
    
    const [month, year] = dateStr.split(' ');
    const shortYear = year ? year.slice(-2) : '23';
    const monthNum = months[month] || '01';
    
    return `${monthNum}${shortYear}25`;
  };

  // Sample additional images for the hover effect
  const sampleImages = [
    "https://images.unsplash.com/photo-1626785774625-0b1c2c4eab67?w=150&h=150&fit=crop",
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&h=150&fit=crop", 
    "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=150&h=150&fit=crop",
    "https://images.unsplash.com/photo-1607706189992-eae578626c86?w=150&h=150&fit=crop",
    "https://images.unsplash.com/photo-1618556450991-2f1af64e8191?w=150&h=150&fit=crop"
  ];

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
          className="group flex items-center py-8 border-b border-border/20 hover:bg-muted/5 transition-colors duration-300"
          data-testid={`showcase-project-${project.id}`}
        >
          {/* Date */}
          <div className="w-24 flex-shrink-0 mr-8">
            <span className="text-sm text-foreground font-light tracking-wider">
              {formatDate(project.date)}
            </span>
          </div>

          {/* Images */}
          <div className="w-16 h-16 flex-shrink-0 mr-8 relative overflow-hidden">
            {/* Default image - grayscale and compressed */}
            <motion.div
              className="absolute inset-0"
              initial={false}
              animate={{
                x: 0,
                width: "100%"
              }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <img 
                src={project.imageUrl || sampleImages[index % sampleImages.length]}
                alt={project.title}
                className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
              />
            </motion.div>

            {/* Expanded images on hover */}
            <motion.div
              className="absolute inset-0 flex opacity-0 group-hover:opacity-100"
              initial={false}
              animate={{
                x: 0,
                width: "400%"
              }}
              transition={{ duration: 0.3, ease: "easeOut", delay: 0.1 }}
            >
              {sampleImages.slice(0, 4).map((img, i) => (
                <div key={i} className="w-1/4 h-full flex-shrink-0">
                  <img 
                    src={img}
                    alt={`${project.title} preview ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </motion.div>
          </div>

          {/* Project Title */}
          <div className="flex-1 min-w-0 mr-8">
            <h3 className="text-sm text-foreground font-light tracking-wide uppercase leading-tight" data-testid={`project-title-${project.id}`}>
              {project.title}
            </h3>
          </div>

          {/* Action Button */}
          <div className="flex-shrink-0">
            <button 
              className="px-4 py-2 border border-border text-xs text-muted-foreground hover:text-foreground hover:border-foreground transition-colors duration-200 font-light tracking-wide uppercase"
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
