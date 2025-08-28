import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ShowcaseProject } from "@shared/schema";
import { Star, ChevronDown, Palette, Code, Monitor, BarChart3, Package, GraduationCap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function ShowcaseTab() {
  const { data: projects, isLoading } = useQuery<ShowcaseProject[]>({
    queryKey: ['/api/showcase-projects'],
  });

  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set());

  const toggleProject = (id: string) => {
    const newExpanded = new Set(expandedProjects);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedProjects(newExpanded);
  };

  const getIcon = (projectType: string) => {
    switch (projectType.toLowerCase()) {
      case 'ui/ux design':
        return <Palette className="w-5 h-5" />;
      case 'mobile app':
        return <Monitor className="w-5 h-5" />;
      case 'web platform':
        return <Code className="w-5 h-5" />;
      case 'data viz':
        return <BarChart3 className="w-5 h-5" />;
      case 'design system':
        return <Package className="w-5 h-5" />;
      case 'edtech':
        return <GraduationCap className="w-5 h-5" />;
      default:
        return <Code className="w-5 h-5" />;
    }
  };

  const getProjectTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'UI/UX Design': 'bg-primary/10 text-primary border-primary/20',
      'Mobile App': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 border-green-200 dark:border-green-800',
      'Web Platform': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 border-purple-200 dark:border-purple-800',
      'Data Viz': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 border-blue-200 dark:border-blue-800',
      'Design System': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 border-orange-200 dark:border-orange-800',
      'EdTech': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800'
    };
    return colors[type] || 'bg-muted text-muted-foreground border-border';
  };

  const getClientTypeColor = (type: string) => {
    return type === 'Client' 
      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-800'
      : 'bg-gray-50 text-gray-700 dark:bg-gray-900 dark:text-gray-300 border-gray-200 dark:border-gray-700';
  };

  if (isLoading) {
    return (
      <div>
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-2">Showcase Projects</h2>
          <p className="text-muted-foreground">A collection of my recent creative projects and collaborations</p>
        </div>
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse bg-card border border-border rounded-lg p-6 h-32"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-2">Showcase Projects</h2>
        <p className="text-muted-foreground">A collection of my recent creative projects and collaborations</p>
      </div>

      <div className="space-y-4">
        {projects?.map((project) => (
          <div key={project.id} className="bg-card border border-border rounded-lg hover:shadow-md transition-all">
            <div 
              className="p-6 cursor-pointer"
              onClick={() => toggleProject(project.id)}
              data-testid={`showcase-project-${project.id}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                  <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900 rounded-lg flex items-center justify-center mt-1 flex-shrink-0">
                    <Star className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-xl font-semibold text-foreground" data-testid={`project-title-${project.id}`}>
                        {project.title}
                      </h3>
                      <div className="text-muted-foreground">
                        {getIcon(project.projectType)}
                      </div>
                    </div>
                    <p className="text-muted-foreground mb-4 leading-relaxed max-w-3xl" data-testid={`project-description-${project.id}`}>
                      {project.description}
                    </p>
                    <div className="flex items-center space-x-3">
                      <span className={`text-sm px-3 py-1 rounded-full border ${getProjectTypeColor(project.projectType)}`}>
                        {project.projectType}
                      </span>
                      <span className={`text-sm px-3 py-1 rounded-full border ${getClientTypeColor(project.clientType)}`}>
                        {project.clientType}
                      </span>
                      <span className="text-sm text-muted-foreground" data-testid={`project-date-${project.id}`}>
                        {project.date}
                      </span>
                      {project.duration && (
                        <span className="text-sm text-muted-foreground">
                          • {project.duration}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <motion.div
                  animate={{ rotate: expandedProjects.has(project.id) ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown className="w-5 h-5 text-muted-foreground" />
                </motion.div>
              </div>
            </div>

            <AnimatePresence>
              {expandedProjects.has(project.id) && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <div className="px-6 pb-6 pt-0 border-t border-border" data-testid={`project-content-${project.id}`}>
                    {project.imageUrl && (
                      <img 
                        src={project.imageUrl} 
                        alt={project.title}
                        className="w-full max-w-2xl h-64 object-cover rounded-lg mb-4 mt-4"
                      />
                    )}
                    
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        {project.tools && (
                          <div>
                            <h4 className="text-sm font-medium text-foreground mb-1">Tools & Technologies</h4>
                            <p className="text-sm text-muted-foreground">{project.tools}</p>
                          </div>
                        )}
                        
                        {project.duration && (
                          <div>
                            <h4 className="text-sm font-medium text-foreground mb-1">Project Duration</h4>
                            <p className="text-sm text-muted-foreground">{project.duration}</p>
                          </div>
                        )}
                      </div>

                      {project.stats && (
                        <div className="space-y-3">
                          <h4 className="text-sm font-medium text-foreground mb-1">Project Stats</h4>
                          <div className="space-y-2">
                            {project.stats.downloads && (
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Downloads</span>
                                <span className="text-sm font-medium">{project.stats.downloads}</span>
                              </div>
                            )}
                            {project.stats.rating && (
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Rating</span>
                                <div className="flex items-center space-x-1">
                                  <Star className="w-3 h-3 text-amber-500" />
                                  <span className="text-sm font-medium">{project.stats.rating}</span>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      <div className="mt-12 text-center">
        <button 
          className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors"
          data-testid="button-view-all-projects"
        >
          View All Projects
        </button>
      </div>
    </div>
  );
}
