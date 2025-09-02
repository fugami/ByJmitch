import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ShowcaseProject } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";

export function ShowcaseTab() {
  const { data: projects, isLoading } = useQuery<ShowcaseProject[]>({
    queryKey: ['/api/showcase-projects'],
  });

  const [selectedProject, setSelectedProject] = useState<ShowcaseProject | null>(null);

  const getProjectTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'UI/UX Design': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      'Mobile App': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      'Web Platform': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      'Data Viz': 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200',
      'Design System': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
      'EdTech': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200'
    };
    return colors[type] || 'bg-muted text-muted-foreground';
  };

  const getClientTypeColor = (type: string) => {
    return type === 'Client' 
      ? 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
      : 'bg-gray-50 text-gray-600 dark:bg-gray-900 dark:text-gray-400';
  };

  if (isLoading) {
    return (
      <div>
        <div className="space-y-12">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-4">
              <div className="h-8 bg-muted animate-pulse rounded w-1/3"></div>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {Array.from({ length: 5 }).map((_, j) => (
                  <div key={j} className="aspect-[4/3] bg-muted animate-pulse rounded"></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-16">
      {/* Projects by Category */}
      {projects?.map((project, index) => (
        <motion.div
          key={project.id}
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: index * 0.1 }}
          viewport={{ once: true }}
          className="space-y-6"
        >
          {/* Project Header */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-light tracking-tight text-foreground uppercase" data-testid={`project-title-${project.id}`}>
                {project.title}
              </h2>
              <button 
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setSelectedProject(project)}
                data-testid={`button-view-project-${project.id}`}
              >
                VIEW PROJECT →
              </button>
            </div>
            
            <div className="flex items-center space-x-3">
              <span className={`text-xs px-2 py-1 rounded ${getProjectTypeColor(project.projectType)}`}>
                {project.projectType}
              </span>
              <span className={`text-xs px-2 py-1 rounded ${getClientTypeColor(project.clientType)}`}>
                {project.clientType}
              </span>
              <span className="text-xs text-muted-foreground font-mono" data-testid={`project-date-${project.id}`}>
                {project.date}
              </span>
              {project.duration && (
                <span className="text-xs text-muted-foreground">
                  • {project.duration}
                </span>
              )}
            </div>
          </div>

          {/* Project Images Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {/* Main project image */}
            {project.imageUrl && (
              <motion.div
                className="col-span-2 md:col-span-2 lg:col-span-2 aspect-[4/3] group cursor-pointer"
                whileHover={{ scale: 1.02 }}
                onClick={() => setSelectedProject(project)}
                data-testid={`project-main-image-${project.id}`}
              >
                <img 
                  src={project.imageUrl}
                  alt={project.title}
                  className="w-full h-full object-cover bg-muted group-hover:brightness-110 transition-all duration-300"
                />
              </motion.div>
            )}
            
            {/* Additional placeholder images */}
            {Array.from({ length: project.imageUrl ? 3 : 5 }).map((_, i) => (
              <motion.div
                key={i}
                className="aspect-[4/3] bg-muted group cursor-pointer"
                whileHover={{ scale: 1.02 }}
                onClick={() => setSelectedProject(project)}
                data-testid={`project-image-${project.id}-${i}`}
              >
                <div className="w-full h-full flex items-center justify-center text-muted-foreground/50 text-xs">
                  {i + (project.imageUrl ? 2 : 1)}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      ))}

      {/* Project Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-background max-w-4xl w-full max-h-[90vh] overflow-y-auto rounded-lg"
              onClick={(e) => e.stopPropagation()}
              data-testid={`project-modal-${selectedProject.id}`}
            >
              {selectedProject.imageUrl && (
                <img 
                  src={selectedProject.imageUrl}
                  alt={selectedProject.title}
                  className="w-full h-64 md:h-80 object-cover"
                />
              )}
              
              <div className="p-8 space-y-6">
                <div className="space-y-4">
                  <h3 className="text-3xl font-light text-foreground">{selectedProject.title}</h3>
                  <p className="text-muted-foreground leading-relaxed text-lg">
                    {selectedProject.description}
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium text-foreground mb-2">Project Type</h4>
                      <span className={`text-sm px-3 py-1 rounded ${getProjectTypeColor(selectedProject.projectType)}`}>
                        {selectedProject.projectType}
                      </span>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-foreground mb-2">Client</h4>
                      <span className={`text-sm px-3 py-1 rounded ${getClientTypeColor(selectedProject.clientType)}`}>
                        {selectedProject.clientType}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-foreground mb-2">Timeline</h4>
                      <p className="text-sm text-muted-foreground">
                        {selectedProject.date}
                        {selectedProject.duration && ` • ${selectedProject.duration}`}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {selectedProject.tools && (
                      <div>
                        <h4 className="text-sm font-medium text-foreground mb-2">Tools & Technologies</h4>
                        <p className="text-sm text-muted-foreground">{selectedProject.tools}</p>
                      </div>
                    )}

                    {selectedProject.stats && (
                      <div>
                        <h4 className="text-sm font-medium text-foreground mb-2">Project Stats</h4>
                        <div className="space-y-2">
                          {selectedProject.stats.downloads && (
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Downloads</span>
                              <span className="text-sm font-medium">{selectedProject.stats.downloads}</span>
                            </div>
                          )}
                          {selectedProject.stats.rating && (
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Rating</span>
                              <span className="text-sm font-medium">{selectedProject.stats.rating} ★</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-6 border-t border-border">
                  <button 
                    className="bg-primary text-primary-foreground px-6 py-3 rounded font-medium hover:bg-primary/90 transition-colors"
                    onClick={() => setSelectedProject(null)}
                    data-testid="button-close-modal"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
