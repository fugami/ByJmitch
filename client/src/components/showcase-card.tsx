import { ShowcaseProject } from "@shared/schema";
import { Star } from "lucide-react";
import { motion } from "framer-motion";

interface ShowcaseCardProps {
  project: ShowcaseProject;
}

export function ShowcaseCard({ project }: ShowcaseCardProps) {
  const getProjectTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'UI/UX Design': 'bg-primary/10 text-primary',
      'Mobile App': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      'Web Platform': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      'Data Viz': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      'Design System': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
      'EdTech': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200'
    };
    return colors[type] || 'bg-muted text-muted-foreground';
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
            {project.categories?.map((category, index) => (
              <span key={index} className={`text-xs px-2 py-1 rounded ${getProjectTypeColor(category)}`}>
                {category}
              </span>
            ))}
            <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded">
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
