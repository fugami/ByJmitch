import React, { useState, useRef, useEffect } from "react";
import { Mic, Square, Play, Pause, RotateCcw } from "lucide-react";
import { Button } from "./button";
import { Textarea } from "./textarea";

interface VoiceRecorderProps {
  onRecordingComplete: (audioBlob: Blob, transcript?: string, organizedTranscript?: string) => void;
  className?: string;
  projectData?: {
    title?: string;
    projectType?: string;
    clientType?: string;
    date?: string;
    duration?: string;
    tools?: string;
  };
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  onRecordingComplete,
  className = "",
  projectData,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcript, setTranscript] = useState<string>("");
  const [transcriptionError, setTranscriptionError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
        
        // Clean up previous audio URL
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
        
        // Start transcription
        await transcribeRecording(blob);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setDuration(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);

    } catch (error) {
      console.error("Error accessing microphone:", error);
      alert("Could not access microphone. Please check permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const togglePlayback = () => {
    if (!audioRef.current || !audioUrl) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
  };

  const transcribeRecording = async (blob: Blob) => {
    setIsTranscribing(true);
    setTranscriptionError(null);

    try {
      // Convert blob to data URL
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });

      // Send to transcription endpoint
      const response = await fetch('/api/transcribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          audioData: dataUrl,
          filename: 'recording.webm',
          projectData: projectData
        }),
      });

      if (!response.ok) {
        throw new Error(`Transcription failed: ${response.statusText}`);
      }

      const result = await response.json();
      setTranscript(result.text);
      onRecordingComplete(blob, result.text, result.organizedTranscript);
    } catch (error) {
      console.error('Transcription error:', error);
      setTranscriptionError((error as Error).message);
      onRecordingComplete(blob); // Still call callback without transcript
    } finally {
      setIsTranscribing(false);
    }
  };

  const retryTranscription = () => {
    if (audioBlob) {
      transcribeRecording(audioBlob);
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center gap-4">
        {!isRecording && !audioBlob ? (
          <Button
            type="button"
            onClick={startRecording}
            className="flex items-center gap-2"
            data-testid="button-start-recording"
          >
            <Mic className="w-4 h-4" />
            Start Recording
          </Button>
        ) : isRecording ? (
          <div className="flex items-center gap-4">
            <Button
              type="button"
              onClick={stopRecording}
              variant="destructive"
              className="flex items-center gap-2"
              data-testid="button-stop-recording"
            >
              <Square className="w-4 h-4" />
              Stop Recording
            </Button>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              Recording: {formatTime(duration)}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Button
              type="button"
              onClick={startRecording}
              variant="outline"
              className="flex items-center gap-2"
              data-testid="button-record-again"
            >
              <Mic className="w-4 h-4" />
              Record Again
            </Button>
            {audioUrl && (
              <Button
                type="button"
                onClick={togglePlayback}
                variant="outline"
                className="flex items-center gap-2"
                data-testid="button-play-recording"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                {isPlaying ? "Pause" : "Play"} Recording
              </Button>
            )}
            <div className="text-sm text-muted-foreground" data-testid="text-recording-duration">
              Duration: {formatTime(duration)}
            </div>
          </div>
        )}
      </div>

      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onEnded={handleAudioEnded}
          className="hidden"
        />
      )}

      {audioBlob && (
        <div className="p-3 bg-muted rounded-lg">
          <p className="text-sm text-muted-foreground">
            Voice recording captured ({(audioBlob.size / 1024).toFixed(1)} KB)
          </p>
        </div>
      )}

      {/* Transcription Loading State */}
      {isTranscribing && (
        <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
          <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-blue-700 dark:text-blue-300">
            Transcribing your voice recording...
          </span>
        </div>
      )}

      {/* Transcription Result */}
      {transcript && (
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            Transcription:
          </label>
          <Textarea
            value={transcript}
            readOnly
            rows={4}
            className="bg-muted/50 border-border text-sm"
            placeholder="Transcript will appear here..."
            data-testid="textarea-transcript"
          />
        </div>
      )}

      {/* Transcription Error */}
      {transcriptionError && (
        <div className="p-3 bg-red-50 dark:bg-red-950 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm text-red-700 dark:text-red-300">
              Transcription failed: {transcriptionError}
            </span>
            <Button
              type="button"
              onClick={retryTranscription}
              variant="outline"
              size="sm"
              className="flex items-center gap-1"
              data-testid="button-retry-transcription"
            >
              <RotateCcw className="w-3 h-3" />
              Retry
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};