import React from 'react';

interface VideoEmbedProps {
  url: string;
  title?: string;
  className?: string;
}

export function VideoEmbed({ url, title = "Video", className = "" }: VideoEmbedProps) {
  const getEmbedCode = (videoUrl: string) => {
    // YouTube
    if (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be')) {
      let videoId = '';
      if (videoUrl.includes('youtu.be/')) {
        videoId = videoUrl.split('youtu.be/')[1].split('?')[0];
      } else if (videoUrl.includes('youtube.com')) {
        const urlParams = new URLSearchParams(videoUrl.split('?')[1]);
        videoId = urlParams.get('v') || '';
      }
      
      if (videoId) {
        return (
          <iframe
            width="100%"
            height="100%"
            src={`https://www.youtube.com/embed/${videoId}`}
            title={title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            data-testid="video-youtube"
          />
        );
      }
    }
    
    // Loom
    if (videoUrl.includes('loom.com')) {
      const videoId = videoUrl.split('/share/')[1]?.split('?')[0];
      if (videoId) {
        return (
          <iframe
            width="100%"
            height="100%"
            src={`https://www.loom.com/embed/${videoId}`}
            title={title}
            frameBorder="0"
            webkitAllowFullScreen
            mozAllowFullScreen
            allowFullScreen
            data-testid="video-loom"
          />
        );
      }
    }
    
    // Instagram (limited embedding)
    if (videoUrl.includes('instagram.com')) {
      return (
        <div className="flex items-center justify-center bg-card border border-border rounded-lg p-8" data-testid="video-instagram-link">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">Instagram Video</p>
            <a 
              href={videoUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:text-accent transition-colors underline"
            >
              View on Instagram
            </a>
          </div>
        </div>
      );
    }
    
    // Twitter/X (limited embedding)
    if (videoUrl.includes('twitter.com') || videoUrl.includes('x.com')) {
      return (
        <div className="flex items-center justify-center bg-card border border-border rounded-lg p-8" data-testid="video-twitter-link">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">Twitter/X Video</p>
            <a 
              href={videoUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:text-accent transition-colors underline"
            >
              View on Twitter/X
            </a>
          </div>
        </div>
      );
    }
    
    // Generic video or unsupported platform
    return (
      <div className="flex items-center justify-center bg-card border border-border rounded-lg p-8" data-testid="video-generic-link">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">External Video</p>
          <a 
            href={videoUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-primary hover:text-accent transition-colors underline"
          >
            Open Video
          </a>
        </div>
      </div>
    );
  };

  return (
    <div className={`relative w-full aspect-video bg-black rounded-lg overflow-hidden ${className}`} data-testid="video-embed-container">
      {getEmbedCode(url)}
    </div>
  );
}