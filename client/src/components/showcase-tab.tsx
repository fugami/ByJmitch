import { useQuery } from "@tanstack/react-query";
import { ShowcaseProject } from "@shared/schema";
import { motion } from "framer-motion";

export function ShowcaseTab() {
  const { data: projects, isLoading } = useQuery<ShowcaseProject[]>({
    queryKey: ['/api/showcase-projects'],
  });

  const getProjectTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'UI/UX Design': 'from-blue-600 to-purple-600',
      'Mobile App': 'from-green-600 to-emerald-600',
      'Web Platform': 'from-purple-600 to-pink-600',
      'Data Viz': 'from-cyan-600 to-blue-600',
      'Design System': 'from-orange-600 to-red-600',
      'EdTech': 'from-emerald-600 to-teal-600'
    };
    return colors[type] || 'from-gray-600 to-gray-700';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <div className="space-y-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-96 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-800 dark:to-gray-900 animate-pulse rounded-none"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen -mx-4 sm:-mx-6 lg:-mx-8">
      {/* Header */}
      <div className="px-4 sm:px-6 lg:px-8 mb-16">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-5xl font-light tracking-tight text-foreground mb-4">Portfolio</h2>
          <div className="w-24 h-px bg-gradient-to-r from-transparent via-foreground to-transparent mx-auto mb-6"></div>
          <p className="text-lg text-muted-foreground font-light leading-relaxed">
            Selected works that define creative exploration and technical mastery
          </p>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="space-y-0">
        {projects?.map((project, index) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: index * 0.1 }}
            viewport={{ once: true, margin: "-100px" }}
            className="group relative h-screen flex items-center overflow-hidden"
            data-testid={`showcase-project-${project.id}`}
          >
            {/* Background Image */}
            <div className="absolute inset-0 w-full h-full">
              {project.imageUrl ? (
                <div className="relative w-full h-full">
                  <img 
                    src={project.imageUrl}
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 transition-colors duration-500"></div>
                </div>
              ) : (
                <div className={`w-full h-full bg-gradient-to-br ${getProjectTypeColor(project.projectType)} opacity-90`}>
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-500"></div>
                </div>
              )}
            </div>

            {/* Content */}
            <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8">
              <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
                <motion.div 
                  initial={{ opacity: 0, x: -50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3 mb-4">
                      <span className="text-xs tracking-widest uppercase text-white/70 font-medium">
                        {project.projectType}
                      </span>
                      <div className="w-8 h-px bg-white/30"></div>
                      <span className="text-xs tracking-widest uppercase text-white/70 font-medium">
                        {project.clientType}
                      </span>
                    </div>
                    <h3 className="text-4xl lg:text-6xl font-light text-white leading-tight tracking-tight" data-testid={`project-title-${project.id}`}>
                      {project.title}
                    </h3>
                  </div>
                  
                  <p className="text-lg lg:text-xl text-white/90 font-light leading-relaxed max-w-lg" data-testid={`project-description-${project.id}`}>
                    {project.description}
                  </p>

                  <div className="flex items-center space-x-6 pt-4">
                    <span className="text-sm text-white/60 font-mono tracking-wide" data-testid={`project-date-${project.id}`}>
                      {project.date}
                    </span>
                    {project.duration && (
                      <span className="text-sm text-white/60 font-mono tracking-wide">
                        {project.duration}
                      </span>
                    )}
                  </div>

                  {project.stats && (
                    <div className="flex items-center space-x-8 pt-6">
                      {project.stats.downloads && (
                        <div className="text-center">
                          <div className="text-2xl font-light text-white">{project.stats.downloads}</div>
                          <div className="text-xs text-white/60 uppercase tracking-wide">Downloads</div>
                        </div>
                      )}
                      {project.stats.rating && (
                        <div className="text-center">
                          <div className="text-2xl font-light text-white">{project.stats.rating}</div>
                          <div className="text-xs text-white/60 uppercase tracking-wide">Rating</div>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>

                {project.tools && (
                  <motion.div 
                    initial={{ opacity: 0, x: 50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                    className="lg:text-right"
                  >
                    <div className="space-y-3">
                      <h4 className="text-sm uppercase tracking-widest text-white/70 font-medium">Technology Stack</h4>
                      <div className="space-y-2">
                        {project.tools.split(', ').map((tool, i) => (
                          <motion.div
                            key={tool}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.5 + (i * 0.1) }}
                            className="text-white/90 font-light text-lg"
                          >
                            {tool.trim()}
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Scroll Indicator */}
            {index < (projects?.length || 0) - 1 && (
              <motion.div 
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                className="absolute bottom-8 right-8 text-white/60"
              >
                <div className="w-px h-16 bg-gradient-to-b from-white/60 to-transparent"></div>
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Footer CTA */}
      <div className="h-screen flex items-center justify-center bg-foreground text-background">
        <div className="text-center space-y-8">
          <motion.h3 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl lg:text-6xl font-light tracking-tight"
          >
            Let's Create Together
          </motion.h3>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <button 
              className="border border-background/30 text-background px-8 py-4 text-lg font-light tracking-wide hover:bg-background hover:text-foreground transition-all duration-300"
              data-testid="button-contact"
            >
              Start a Project
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
