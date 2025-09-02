import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ShowcaseProject } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Calendar, Clock, Play, Pause, FileText, Copy, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useRef, useEffect } from "react";
import { apiRequest } from "@/lib/queryClient";

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [organizedTranscript, setOrganizedTranscript] = useState<string | null>(null);
  const [showOrganizedTranscript, setShowOrganizedTranscript] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const { data: project, isLoading, error } = useQuery<ShowcaseProject>({
    queryKey: ['/api/showcase-projects', id],
    enabled: !!id,
  });

  const organizeTranscriptMutation = useMutation({
    mutationFn: async () => {
      if (!project?.transcript) throw new Error("No transcript available");
      
      return apiRequest('/api/organize-transcript', {
        method: 'POST',
        body: {
          transcript: project.transcript,
          projectData: project
        }
      });
    },
    onSuccess: (data) => {
      setOrganizedTranscript(data.content);
      setShowOrganizedTranscript(true);
    }
  });

  const handleBackToShowcase = () => {
    navigate('/');
  };

  const toggleAudioPlayback = () => {
    if (audioRef.current) {
      if (isPlayingAudio) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlayingAudio(!isPlayingAudio);
    }
  };

  const handleAudioEnded = () => {
    setIsPlayingAudio(false);
  };

  const handleOrganizeTranscript = () => {
    organizeTranscriptMutation.mutate();
  };

  const handleCopyOrganizedTranscript = async () => {
    if (organizedTranscript) {
      await navigator.clipboard.writeText(organizedTranscript);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }
  };

  const handleReorganizeTranscript = () => {
    setOrganizedTranscript(null);
    organizeTranscriptMutation.mutate();
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.addEventListener('ended', handleAudioEnded);
      return () => audio.removeEventListener('ended', handleAudioEnded);
    }
  }, []);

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
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4 mx-auto" />
          <p className="text-gray-400">Loading project details...</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Project Not Found</h1>
          <p className="text-gray-400 mb-6">The project you're looking for doesn't exist.</p>
          <Button
            onClick={handleBackToShowcase}
            variant="outline"
            className="edgy-border bg-black text-cyan-400 border-cyan-500 hover:bg-cyan-500/10"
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
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="border-b border-gray-800">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button
              onClick={handleBackToShowcase}
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-cyan-400 hover:bg-cyan-500/10"
              data-testid="button-back-showcase"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Showcase
            </Button>
            <span className="text-gray-600">/</span>
            <span className="text-cyan-400 font-medium">{project.title}</span>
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
            className="text-4xl font-bold mb-4 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            {project.title}
          </motion.h1>
          
          <div className="flex items-center gap-6 text-sm text-gray-400 mb-6">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(project.date)}</span>
            </div>
            {project.duration && (
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>{project.duration}</span>
              </div>
            )}
            <div className="px-3 py-1 bg-gray-800 rounded-full text-xs font-medium">
              {project.projectType}
            </div>
            <div className="px-3 py-1 bg-gray-800 rounded-full text-xs font-medium">
              {project.clientType}
            </div>
          </div>
        </div>

        {/* Project Images */}
        {allImages.length > 0 && (
          <motion.div 
            className="mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="text-xl font-semibold mb-4 text-cyan-400">Project Gallery</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allImages.map((imageUrl, index) => (
                <motion.div
                  key={index}
                  className="relative group overflow-hidden rounded-lg edgy-border border-gray-700 hover:border-cyan-500/50 transition-colors"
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

        {/* Voice Recording */}
        {project.voiceRecordingUrl && (
          <motion.div 
            className="mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-xl font-semibold mb-4 text-cyan-400">Voice Recording</h2>
            <div className="p-4 bg-gray-900 rounded-lg edgy-border border-gray-700">
              <div className="flex items-center gap-4">
                <Button
                  onClick={toggleAudioPlayback}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2 bg-black text-cyan-400 border-cyan-500 hover:bg-cyan-500/10"
                  data-testid="button-play-audio"
                >
                  {isPlayingAudio ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  {isPlayingAudio ? 'Pause' : 'Play'} Recording
                </Button>
                <span className="text-sm text-gray-400">
                  Original voice description
                </span>
              </div>
              <audio
                ref={audioRef}
                src={project.voiceRecordingUrl}
                preload="metadata"
                className="hidden"
              />
            </div>
          </motion.div>
        )}

        {/* Project Description/Transcript */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h2 className="text-xl font-semibold mb-4 text-cyan-400">
            {project.transcript ? 'Transcribed Description' : 'Description'}
          </h2>
          <div className="p-6 bg-gray-900 rounded-lg edgy-border border-gray-700">
            <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
              {project.transcript || project.description}
            </p>
            
            {/* Transcript Organization */}
            {project.transcript && (
              <div className="mt-6 pt-6 border-t border-gray-700">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-cyan-400">Organized Transcript</h3>
                  <div className="flex gap-2">
                    {!organizedTranscript && !organizeTranscriptMutation.isPending && (
                      <Button
                        onClick={handleOrganizeTranscript}
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-2 bg-black text-cyan-400 border-cyan-500 hover:bg-cyan-500/10 edgy-border"
                        data-testid="button-organize-transcript"
                      >
                        <FileText className="w-4 h-4" />
                        Organize Transcript
                      </Button>
                    )}
                    
                    {organizeTranscriptMutation.isPending && (
                      <div className="flex items-center gap-2 text-cyan-400">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm">Organizing transcript...</span>
                      </div>
                    )}
                    
                    {organizedTranscript && (
                      <>
                        <Button
                          onClick={handleCopyOrganizedTranscript}
                          variant="outline"
                          size="sm"
                          className="flex items-center gap-2 bg-black text-green-400 border-green-500 hover:bg-green-500/10 edgy-border"
                          data-testid="button-copy-organized-transcript"
                        >
                          <Copy className="w-4 h-4" />
                          {copySuccess ? 'Copied!' : 'Copy'}
                        </Button>
                        <Button
                          onClick={handleReorganizeTranscript}
                          variant="outline"
                          size="sm"
                          className="flex items-center gap-2 bg-black text-cyan-400 border-cyan-500 hover:bg-cyan-500/10 edgy-border"
                          data-testid="button-reorganize-transcript"
                        >
                          <FileText className="w-4 h-4" />
                          Reorganize
                        </Button>
                        <Button
                          onClick={() => setShowOrganizedTranscript(!showOrganizedTranscript)}
                          variant="outline"
                          size="sm"
                          className="flex items-center gap-2 bg-black text-gray-400 border-gray-500 hover:bg-gray-500/10 edgy-border"
                          data-testid="button-toggle-organized-transcript"
                        >
                          {showOrganizedTranscript ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          {showOrganizedTranscript ? 'Hide' : 'Show'}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
                
                {/* Error State */}
                {organizeTranscriptMutation.error && (
                  <div className="p-3 bg-red-950/50 border border-red-500/50 rounded-lg">
                    <p className="text-red-400 text-sm">
                      Failed to organize transcript. Please try again.
                    </p>
                  </div>
                )}
                
                {/* Organized Transcript */}
                <AnimatePresence>
                  {organizedTranscript && showOrganizedTranscript && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mt-4 p-4 bg-gray-950/50 border border-cyan-500/20 rounded-lg edgy-border"
                    >
                      <div className="prose prose-invert prose-cyan max-w-none">
                        <div className="text-gray-300 whitespace-pre-wrap leading-relaxed">
                          {organizedTranscript.split('\n').map((line, index) => {
                            if (line.startsWith('# ')) {
                              return <h1 key={index} className="text-2xl font-bold text-cyan-400 mb-4 mt-6 first:mt-0">{line.slice(2)}</h1>;
                            } else if (line.startsWith('## ')) {
                              return <h2 key={index} className="text-xl font-semibold text-cyan-300 mb-3 mt-5">{line.slice(3)}</h2>;
                            } else if (line.startsWith('### ')) {
                              return <h3 key={index} className="text-lg font-medium text-cyan-200 mb-2 mt-4">{line.slice(4)}</h3>;
                            } else if (line.trim() === '') {
                              return <div key={index} className="h-4" />;
                            } else if (line.startsWith('**') && line.endsWith('**')) {
                              return <p key={index} className="font-semibold text-gray-200 mb-2">{line.slice(2, -2)}</p>;
                            } else if (line.startsWith('- ')) {
                              return <p key={index} className="ml-4 mb-1 text-gray-300">• {line.slice(2)}</p>;
                            } else {
                              return <p key={index} className="mb-3 text-gray-300 leading-relaxed">{line}</p>;
                            }
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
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
              <div className="p-4 bg-gray-900 rounded-lg edgy-border border-gray-700">
                <h3 className="text-lg font-semibold mb-3 text-cyan-400">Tools & Technologies</h3>
                <p className="text-gray-300">{project.tools}</p>
              </div>
            )}
            
            {project.stats && Object.keys(project.stats).length > 0 && (
              <div className="p-4 bg-gray-900 rounded-lg edgy-border border-gray-700">
                <h3 className="text-lg font-semibold mb-3 text-cyan-400">Project Stats</h3>
                <div className="space-y-2">
                  {Object.entries(project.stats).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="text-gray-400 capitalize">{key}:</span>
                      <span className="text-gray-300">{String(value)}</span>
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