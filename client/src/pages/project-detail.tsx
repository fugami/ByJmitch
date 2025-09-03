import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Post } from "@shared/schema";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VideoEmbed } from "@/components/VideoEmbed";
import { useRef, useEffect } from "react";

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const audioRef = useRef<HTMLAudioElement>(null);

  const { data: project, isLoading, error } = useQuery<Post>({
    queryKey: ['/api/posts', id],
    enabled: !!id,
  });



  const handleBackToShowcase = () => {
    navigate('/');
  };



  const formatDate = (dateStr: string) => {
    let date: Date;
    
    if (dateStr.includes('-')) {
      date = new Date(dateStr);
    } else {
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mb-4 mx-auto" />
          <p className="text-muted-foreground">Loading project details...</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Project Not Found</h1>
          <p className="text-muted-foreground mb-6">The project you're looking for doesn't exist.</p>
          <Button
            onClick={handleBackToShowcase}
            variant="outline"
            className="edgy-border"
            data-testid="button-back-error"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Showcase
          </Button>
        </div>
      </div>
    );
  }

  const allImages = project.imageUrls && project.imageUrls.length > 0 
    ? project.imageUrls 
    : project.imageUrl 
    ? [project.imageUrl] 
    : [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button
              onClick={handleBackToShowcase}
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-primary"
              data-testid="button-back-showcase"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Showcase
            </Button>
            <span className="text-muted-foreground">/</span>
            <span className="text-accent font-medium">{project.title}</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-6xl mx-auto px-4 py-8"
      >
        {/* Project Header */}
        <div className="mb-8">
          <motion.h1 
            className="text-4xl font-bold mb-4 text-primary"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            {project.title}
          </motion.h1>
          
          <div className="flex items-center gap-6 text-sm text-muted-foreground mb-6">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{project.date ? formatDate(project.date) : 'No date'}</span>
            </div>
            {project.duration && (
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>{project.duration}</span>
              </div>
            )}
            {project.categories?.map((category, index) => (
              <div key={index} className="px-3 py-1 bg-card border border-border rounded-full text-xs font-medium">
                {category}
              </div>
            ))}
            <div className="px-3 py-1 bg-card border border-border rounded-full text-xs font-medium">
              {project.clientType}
            </div>
          </div>
        </div>

        {/* Project Video */}
        {project.videoUrl && (
          <motion.div 
            className="mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <VideoEmbed 
              url={project.videoUrl} 
              title={`${project.title} Video`}
              className="max-w-4xl mx-auto"
              data-testid="project-video"
            />
          </motion.div>
        )}

        {/* Project Images */}
        {allImages.length > 0 && (
          <motion.div 
            className="mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="text-xl font-semibold mb-4 text-primary">Project Gallery</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allImages.map((imageUrl: string, index: number) => (
                <motion.div
                  key={index}
                  className="relative group overflow-hidden rounded-lg edgy-border border-border hover:border-accent/50 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <img
                    src={imageUrl}
                    alt={`${project.title} - Image ${index + 1}`}
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                    data-testid={`image-project-${index}`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}



        {/* Project Description */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-xl font-semibold mb-4 text-primary">Description</h2>
          <div className="p-6 bg-card rounded-lg edgy-border border-border">
            {project.organizedTranscript ? (
              <div className="prose prose-invert prose-cyan max-w-none">
                <div className="text-gray-300 whitespace-pre-wrap leading-relaxed">
                  {project.organizedTranscript.split('\n').map((line, index) => {
                    if (line.startsWith('# ')) {
                      return <h1 key={index} className="text-2xl font-bold text-primary mb-4 mt-6 first:mt-0">{line.slice(2)}</h1>;
                    } else if (line.startsWith('## ')) {
                      return <h2 key={index} className="text-xl font-semibold text-primary mb-3 mt-5">{line.slice(3)}</h2>;
                    } else if (line.startsWith('### ')) {
                      return <h3 key={index} className="text-lg font-medium text-primary mb-2 mt-4">{line.slice(4)}</h3>;
                    } else if (line.trim() === '') {
                      return <div key={index} className="h-4" />;
                    } else if (line.startsWith('**') && line.endsWith('**')) {
                      return <p key={index} className="font-semibold text-foreground mb-2">{line.slice(2, -2)}</p>;
                    } else if (line.startsWith('- ')) {
                      return <p key={index} className="ml-4 mb-1 text-foreground">• {line.slice(2)}</p>;
                    } else {
                      return <p key={index} className="mb-3 text-foreground leading-relaxed">{line}</p>;
                    }
                  })}
                </div>
              </div>
            ) : (
              <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                {project.transcript || project.description}
              </p>
            )}
          </div>
        </motion.div>

        {/* Project Tools & Stats */}
        {(project.tools || (project.stats && Object.keys(project.stats).length > 0)) && (
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            {project.tools && (
              <div className="p-4 bg-card rounded-lg edgy-border border-border">
                <h3 className="text-lg font-semibold mb-3 text-primary">Tools & Technologies</h3>
                <p className="text-foreground">{project.tools}</p>
              </div>
            )}
            
            {project.stats && Object.keys(project.stats).length > 0 && (
              <div className="p-4 bg-card rounded-lg edgy-border border-border">
                <h3 className="text-lg font-semibold mb-3 text-primary">Project Stats</h3>
                <div className="space-y-2">
                  {Object.entries(project.stats).map(([key, value]: [string, unknown]) => (
                    <div key={key} className="flex justify-between">
                      <span className="text-muted-foreground capitalize">{key}:</span>
                      <span className="text-foreground">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}