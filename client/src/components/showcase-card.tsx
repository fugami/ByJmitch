import { ShowcaseProject } from "@shared/schema";
import { Star } from "lucide-react";
import { motion } from "framer-motion";

interface ShowcaseCardProps {
  project: ShowcaseProject;
}

export function ShowcaseCard({ project }: ShowcaseCardProps) {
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
      'EdTech': 'bg-accent/15 text-accent border border-accent/20'
    };
    return colors[type] || 'bg-primary/10 text-primary border border-primary/20';
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="bg-card border border-border rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
      data-testid={`showcase-card-${project.id}`}
    >
      {project.imageUrl && (
        <img 
          src={project.imageUrl} 
          alt={project.title}
          className="w-full h-48 object-cover"
        />
      )}
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-lg font-semibold" data-testid={`project-title-${project.id}`}>
            {project.title}
          </h3>
          <Star className="w-5 h-5 text-amber-500" />
        </div>
        <p className="text-muted-foreground text-sm mb-4" data-testid={`project-description-${project.id}`}>
          {project.description}
        </p>
        <div className="flex items-center justify-between">
          <div className="flex space-x-2">
            <span className={`text-xs px-2 py-1 rounded ${getProjectTypeColor(project.projectType)}`}>
              {project.projectType}
            </span>
            <span className="text-xs bg-card/60 text-foreground border border-border px-2 py-1 rounded">
              {project.clientType}
            </span>
          </div>
          <span className="text-xs text-muted-foreground" data-testid={`project-date-${project.id}`}>
            {project.date}
          </span>
        </div>

        {project.stats && (
          <div className="flex items-center space-x-4 text-sm mt-3 pt-3 border-t border-border">
            {project.stats.downloads && (
              <div className="flex items-center space-x-2">
                <span className="text-muted-foreground">{project.stats.downloads} downloads</span>
              </div>
            )}
            {project.stats.rating && (
              <div className="flex items-center space-x-2">
                <Star className="w-3 h-3 text-amber-500" />
                <span className="text-muted-foreground">{project.stats.rating} rating</span>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
