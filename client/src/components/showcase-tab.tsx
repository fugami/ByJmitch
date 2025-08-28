import { useQuery } from "@tanstack/react-query";
import { ShowcaseProject } from "@shared/schema";
import { ShowcaseCard } from "./showcase-card";

export function ShowcaseTab() {
  const { data: projects, isLoading } = useQuery<ShowcaseProject[]>({
    queryKey: ['/api/showcase-projects'],
  });

  if (isLoading) {
    return (
      <div>
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-2">Showcase Projects</h2>
          <p className="text-muted-foreground">A collection of my recent creative projects and collaborations</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse bg-card border border-border rounded-lg h-80"></div>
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

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects?.map((project) => (
          <ShowcaseCard key={project.id} project={project} />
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
