import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MultiSelect } from "@/components/ui/multi-select";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { apiRequest } from "@/lib/queryClient";
import { VoiceRecorder } from "@/components/ui/voice-recorder";
import { PasswordProtection } from "@/components/password-protection";

// Category options for both ship and showcase
const SHIP_CATEGORY_OPTIONS = [
  { value: "video", label: "Video" },
  { value: "photography", label: "Photography" },
  { value: "design", label: "Design" },
  { value: "writing", label: "Writing" },
  { value: "code", label: "Code" },
  { value: "morning-pages", label: "Morning Pages" },
];

const SHOWCASE_CATEGORY_OPTIONS = [
  { value: "UI/UX Design", label: "UI/UX Design" },
  { value: "Mobile App", label: "Mobile App" },
  { value: "Web Platform", label: "Web Platform" },
  { value: "Data Viz", label: "Data Visualization" },
  { value: "Design System", label: "Design System" },
  { value: "Code", label: "Code" },
  { value: "EdTech", label: "Education Technology" },
  { value: "E-commerce", label: "E-commerce" },
  { value: "Marketing", label: "Marketing" },
  { value: "Analytics", label: "Analytics" },
];

export default function CreatePage() {
  const [, navigate] = useLocation();
  const [contentType, setContentType] = useState<"ship" | "showcase">("ship");
  const [shipImageFiles, setShipImageFiles] = useState<File[]>([]);
  const [showcaseImageFiles, setShowcaseImageFiles] = useState<File[]>([]);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const [showcaseVoiceRecording, setShowcaseVoiceRecording] = useState<Blob | null>(null);
  const [showcaseTranscript, setShowcaseTranscript] = useState<string | null>(null);
  const [showcaseOrganizedTranscript, setShowcaseOrganizedTranscript] = useState<string | null>(null);
  const [isOrganizingTranscript, setIsOrganizingTranscript] = useState(false);
  const [organizationError, setOrganizationError] = useState<string | null>(null);
  const [customShipCategories, setCustomShipCategories] = useState<{ value: string; label: string }[]>([]);
  const [customShowcaseCategories, setCustomShowcaseCategories] = useState<{ value: string; label: string }[]>([]);
  const queryClient = useQueryClient();

  // Ship form
  const shipForm = useForm<{
    title: string;
    description: string;
    categories: string[];
    isPrivate: boolean;
  }>({
    defaultValues: {
      title: "",
      description: "",
      categories: [],
      isPrivate: false,
    },
  });

  // Showcase form
  const showcaseForm = useForm<{
    title: string;
    description: string;
    categories: string[];
    clientType: string;
    date: string;
    imageUrl: string;
  }>({
    defaultValues: {
      title: "",
      description: "",
      categories: [],
      clientType: "Personal",
      date: "",
      imageUrl: "",
    },
  });

  const createShipMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/posts', { ...data, type: 'ship' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/activity-data'] });
      shipForm.reset();
      setShipImageFiles([]);
      navigate('/');
    },
  });

  const createShowcaseMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/posts', { ...data, type: 'showcase' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      showcaseForm.reset();
      setShowcaseImageFiles([]);
      setShowcaseVoiceRecording(null);
      setShowcaseTranscript(null);
      setShowcaseOrganizedTranscript(null);
      setIsOrganizingTranscript(false);
      setOrganizationError(null);
      navigate('/');
    },
  });

  // Function to organize transcript
  const organizeTranscript = async (transcript: string) => {
    setIsOrganizingTranscript(true);
    setOrganizationError(null);

    try {
      const response = await apiRequest('POST', '/api/organize-transcript', {
        transcript,
        projectData: {
          title: showcaseForm.watch('title'),
          categories: showcaseForm.watch('categories'),
          date: showcaseForm.watch('date'),
          clientType: showcaseForm.watch('clientType')
        }
      });

      const data = await response.json();
      setShowcaseOrganizedTranscript(data.content);
      showcaseForm.setValue("description", data.content);
      showcaseForm.trigger("description");
    } catch (error) {
      console.error('Organization error:', error);
      setOrganizationError('Failed to organize transcript. You can still edit the raw transcript below.');
      // Fallback to raw transcript
      showcaseForm.setValue("description", transcript);
      showcaseForm.trigger("description");
    } finally {
      setIsOrganizingTranscript(false);
    }
  };

  // Function to manually reorganize transcript
  const handleReorganizeTranscript = async () => {
    if (showcaseTranscript) {
      await organizeTranscript(showcaseTranscript);
    }
  };

  const onSubmitShip = async (data: any) => {
    // Validate required fields
    if (!data.categories || data.categories.length === 0) {
      shipForm.setError("categories", { type: "required", message: "At least one category is required" });
      return;
    }

    const title = `Jordan practiced ${data.title}`;

    let imageUrls: string[] = [];
    if (shipImageFiles.length > 0) {
      // Process all images
      imageUrls = await Promise.all(
        shipImageFiles.map(file => 
          new Promise<string>((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            
            img.onload = () => {
              // Calculate new dimensions (max 800px width)
              const maxWidth = 800;
              const maxHeight = 600;
              let { width, height } = img;
              
              if (width > maxWidth) {
                height = (height * maxWidth) / width;
                width = maxWidth;
              }
              if (height > maxHeight) {
                width = (width * maxHeight) / height;
                height = maxHeight;
              }
              
              canvas.width = width;
              canvas.height = height;
              ctx?.drawImage(img, 0, 0, width, height);
              
              // Convert to compressed data URL
              const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
              resolve(compressedDataUrl);
            };
            
            const reader = new FileReader();
            reader.onload = (e) => {
              img.src = e.target?.result as string;
            };
            reader.readAsDataURL(file);
          })
        )
      );
    }

    const cleanData = {
      title: title,
      description: data.description || undefined,
      categories: data.categories,
      isShowcase: false,
      isPrivate: data.isPrivate || false,
      imageUrl: imageUrls[0], // Use first image for now
      imageUrls: imageUrls,
    };
    createShipMutation.mutate(cleanData);
  };

  const onSubmitShowcase = async (data: any) => {
    // Clear any previous root errors
    showcaseForm.clearErrors("root");
    
    // Validate required fields
    if (!data.categories || data.categories.length === 0) {
      showcaseForm.setError("categories", { type: "required", message: "At least one category is required" });
      return;
    }

    // Check if there's a voice recording but transcript hasn't finished processing
    if (showcaseVoiceRecording && !showcaseOrganizedTranscript) {
      if (!showcaseTranscript) {
        showcaseForm.setError("root", { 
          type: "transcript", 
          message: "Please wait for the voice recording to be transcribed before submitting." 
        });
        return;
      }
      if (isOrganizingTranscript) {
        showcaseForm.setError("root", { 
          type: "transcript", 
          message: "Please wait for the transcript to finish organizing before submitting." 
        });
        return;
      }
      if (!showcaseOrganizedTranscript) {
        showcaseForm.setError("root", { 
          type: "transcript", 
          message: "Please wait for the transcript to be organized before submitting." 
        });
        return;
      }
    }

    let imageUrls: string[] = [];
    if (showcaseImageFiles.length > 0) {
      // Process all images
      imageUrls = await Promise.all(
        showcaseImageFiles.map(file => 
          new Promise<string>((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            
            img.onload = () => {
              // Calculate new dimensions (max 1200px width for showcase)
              const maxWidth = 1200;
              const maxHeight = 800;
              let { width, height } = img;
              
              if (width > maxWidth) {
                height = (height * maxWidth) / width;
                width = maxWidth;
              }
              if (height > maxHeight) {
                width = (width * maxHeight) / height;
                height = maxHeight;
              }
              
              canvas.width = width;
              canvas.height = height;
              ctx?.drawImage(img, 0, 0, width, height);
              
              // Convert to compressed data URL
              const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
              resolve(compressedDataUrl);
            };
            
            const reader = new FileReader();
            reader.onload = (e) => {
              img.src = e.target?.result as string;
            };
            reader.readAsDataURL(file);
          })
        )
      );
    }

    // Convert voice recording blob to data URL if it exists
    let voiceRecordingUrl: string | undefined = undefined;
    if (showcaseVoiceRecording) {
      voiceRecordingUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(showcaseVoiceRecording);
      });
    }

    const cleanData = {
      ...data,
      description: showcaseOrganizedTranscript || showcaseTranscript || (showcaseVoiceRecording ? "Voice recording captured" : data.description),
      imageUrl: imageUrls[0] || undefined,
      imageUrls: imageUrls,
      voiceRecordingUrl: voiceRecordingUrl,
      transcript: showcaseTranscript,
      organizedTranscript: showcaseOrganizedTranscript,
      clientType: "Personal", // Default value since we removed this field
    };
    
    // Create the unified post (no need for separate feed item anymore)
    createShowcaseMutation.mutate(cleanData);
  };

  const handleFileChange = (files: FileList | null, type: 'ship' | 'showcase') => {
    if (!files) return;
    
    const fileArray = Array.from(files).filter(file => file.type.startsWith('image/'));
    
    if (type === 'ship') {
      setShipImageFiles(prev => [...prev, ...fileArray]);
    } else {
      setShowcaseImageFiles(prev => [...prev, ...fileArray]);
    }
  };

  const removeImage = (index: number, type: 'ship' | 'showcase') => {
    if (type === 'ship') {
      setShipImageFiles(prev => prev.filter((_, i) => i !== index));
    } else {
      setShowcaseImageFiles(prev => prev.filter((_, i) => i !== index));
    }
  };

  const handleDragOver = (e: React.DragEvent, type: 'ship' | 'showcase') => {
    e.preventDefault();
    setDragOver(type);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(null);
  };

  const handleDrop = (e: React.DragEvent, type: 'ship' | 'showcase') => {
    e.preventDefault();
    setDragOver(null);
    handleFileChange(e.dataTransfer.files, type);
  };

  const handleCreateShipCategory = (label: string) => {
    const value = label.toLowerCase().replace(/\s+/g, '-');
    const newCategory = { value, label };
    setCustomShipCategories(prev => [...prev, newCategory]);
  };

  const handleCreateShowcaseCategory = (label: string) => {
    const value = label.toLowerCase().replace(/\s+/g, '-');
    const newCategory = { value, label };
    setCustomShowcaseCategories(prev => [...prev, newCategory]);
  };

  // Combine default and custom categories
  const allShipCategories = [...SHIP_CATEGORY_OPTIONS, ...customShipCategories];
  const allShowcaseCategories = [...SHOWCASE_CATEGORY_OPTIONS, ...customShowcaseCategories];

  return (
    <PasswordProtection pageName="CREATE">
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/')}
                className="text-muted-foreground hover:text-primary"
                data-testid="button-back"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                BACK
              </Button>
              <h1 className="text-xl font-bold tracking-wider uppercase">CREATE NEW</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Content Type Selection */}
        <div className="mb-8">
          <h2 className="text-lg font-bold mb-4 text-primary uppercase tracking-widest">CONTENT TYPE</h2>
          <div className="flex space-x-4">
            <Button
              variant={contentType === "ship" ? "default" : "outline"}
              onClick={() => setContentType("ship")}
              className="font-bold uppercase tracking-wide edgy-border"
              data-testid="button-select-ship"
            >
              PRACTICE
            </Button>
            <Button
              variant={contentType === "showcase" ? "default" : "outline"}
              onClick={() => setContentType("showcase")}
              className="font-bold uppercase tracking-wide edgy-border"
              data-testid="button-select-showcase"
            >
              SHOWCASE
            </Button>
          </div>
        </div>

        {/* Ship Form */}
        {contentType === "ship" ? (
          <form onSubmit={shipForm.handleSubmit(onSubmitShip)} className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="ship-title" className="text-sm font-bold text-primary uppercase tracking-wide">
                  TITLE *
                </Label>
                <Input
                  id="ship-title"
                  {...shipForm.register("title", { required: "Title is required" })}
                  placeholder="What did you practice today?"
                  className="mt-1 edgy-border"
                  data-testid="input-ship-title"
                />
                {shipForm.formState.errors.title && (
                  <p className="text-sm text-destructive mt-1">
                    {shipForm.formState.errors.title.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="ship-description" className="text-sm font-bold text-primary uppercase tracking-wide">
                  DESCRIPTION
                </Label>
                <Textarea
                  id="ship-description"
                  {...shipForm.register("description")}
                  placeholder="Optional details about your practice..."
                  className="mt-1 edgy-border"
                  rows={3}
                  data-testid="input-ship-description"
                />
              </div>

              <div>
                <Label htmlFor="ship-categories" className="text-sm font-bold text-primary uppercase tracking-wide">
                  CATEGORIES *
                </Label>
                <MultiSelect
                  options={allShipCategories}
                  selectedValues={shipForm.watch("categories") || []}
                  onSelectionChange={(values) => {
                    shipForm.setValue("categories", values);
                    shipForm.trigger("categories");
                  }}
                  onCreateCategory={handleCreateShipCategory}
                  placeholder="Select practice categories..."
                  className="mt-1"
                  error={shipForm.formState.errors.categories?.message}
                />
              </div>

              <div>
                <Label htmlFor="ship-image" className="text-sm font-bold text-primary uppercase tracking-wide">
                  IMAGES (OPTIONAL)
                </Label>
                <div 
                  className={`mt-1 border-2 border-dashed rounded-lg p-4 text-center transition-colors edgy-border ${
                    dragOver === 'ship' 
                      ? 'border-accent bg-accent/10' 
                      : 'border-border hover:border-accent'
                  }`}
                  onDragOver={(e) => handleDragOver(e, 'ship')}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, 'ship')}
                >
                  <Input
                    id="ship-image"
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    data-testid="input-ship-image"
                    onChange={(e) => handleFileChange(e.target.files, 'ship')}
                  />
                  <label htmlFor="ship-image" className="cursor-pointer">
                    <div className="space-y-2">
                      <div className="text-muted-foreground">
                        <svg className="mx-auto h-8 w-8" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                          <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                      <div className="text-sm">
                        <span className="font-semibold text-primary">Click to upload</span> or drag & drop images
                      </div>
                      <p className="text-xs text-muted-foreground font-mono">
                        {shipImageFiles.length > 0 
                          ? `${shipImageFiles.length} image${shipImageFiles.length > 1 ? 's' : ''} selected`
                          : "PNG, JPG, GIF up to 10MB each"
                        }
                      </p>
                    </div>
                  </label>
                </div>
                
                {shipImageFiles.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {shipImageFiles.map((file, index) => (
                      <div key={index} className="relative group">
                        <div className="aspect-square bg-muted rounded-lg flex items-center justify-center text-xs font-mono p-2 text-center">
                          <span className="truncate">{file.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeImage(index, 'ship')}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="ship-private"
                    checked={shipForm.watch("isPrivate")}
                    onCheckedChange={(checked) => shipForm.setValue("isPrivate", checked)}
                    data-testid="switch-ship-private"
                  />
                  <Label htmlFor="ship-private" className="text-sm text-muted-foreground font-mono uppercase">
                    PRIVATE PRACTICE
                  </Label>
                </div>
              </div>
            </div>

            <Button
              type="submit"
              disabled={createShipMutation.isPending}
              className="w-full font-bold uppercase tracking-widest edgy-border"
              data-testid="button-create-ship"
            >
              {createShipMutation.isPending ? "SHIPPING..." : "SHIP A PRACTICE"}
            </Button>
          </form>
        ) : (
          /* Showcase Form */
          <form onSubmit={showcaseForm.handleSubmit(onSubmitShowcase)} className="space-y-6">
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="showcase-title" className="text-sm font-bold text-primary uppercase tracking-wide">
                    TITLE *
                  </Label>
                  <Input
                    id="showcase-title"
                    {...showcaseForm.register("title", { required: "Title is required" })}
                    placeholder="Project name"
                    className="mt-1 edgy-border"
                    data-testid="input-showcase-title"
                  />
                  {showcaseForm.formState.errors.title && (
                    <p className="text-sm text-destructive mt-1">
                      {showcaseForm.formState.errors.title.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="showcase-date" className="text-sm font-bold text-primary uppercase tracking-wide">
                    DATE *
                  </Label>
                  <Input
                    id="showcase-date"
                    type="date"
                    {...showcaseForm.register("date", { required: "Date is required" })}
                    className="mt-1 edgy-border"
                    data-testid="input-showcase-date"
                  />
                  {showcaseForm.formState.errors.date && (
                    <p className="text-sm text-destructive mt-1">
                      {showcaseForm.formState.errors.date.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label className="text-sm font-bold text-primary uppercase tracking-wide">
                  VOICE DESCRIPTION *
                </Label>
                <div className="mt-1">
                  <VoiceRecorder
                    onRecordingComplete={async (audioBlob, transcript) => {
                      setShowcaseVoiceRecording(audioBlob);
                      setShowcaseTranscript(transcript || null);
                      
                      if (transcript) {
                        // Auto-organize the transcript
                        await organizeTranscript(transcript);
                      }
                    }}
                    projectData={{
                      title: showcaseForm.watch('title'),
                      categories: showcaseForm.watch('categories'),
                      date: showcaseForm.watch('date'),
                      clientType: "Personal"
                    }}
                    className="edgy-border"
                  />
                </div>
                {showcaseForm.formState.errors.description && !showcaseVoiceRecording && (
                  <p className="text-sm text-destructive mt-1">
                    Voice description is required
                  </p>
                )}

                {/* Raw Transcript Display */}
                {showcaseTranscript && (
                  <div className="mt-4 p-4 bg-gray-900 rounded-lg edgy-border border-gray-700">
                    <h4 className="text-sm font-bold text-cyan-400 uppercase tracking-wide mb-2">Raw Transcript</h4>
                    <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                      {showcaseTranscript}
                    </p>
                  </div>
                )}

                {/* Organization Process */}
                {isOrganizingTranscript && (
                  <div className="mt-4 p-4 bg-gray-900 rounded-lg edgy-border border-cyan-500/20">
                    <div className="flex items-center gap-3">
                      <div className="animate-spin w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full"></div>
                      <span className="text-cyan-400 text-sm font-medium">Organizing transcript...</span>
                    </div>
                    <p className="text-gray-400 text-xs mt-1">AI is consolidating ideas and adding structure</p>
                  </div>
                )}

                {/* Organization Error */}
                {organizationError && (
                  <div className="mt-4 p-4 bg-red-950/50 border border-red-500/50 rounded-lg">
                    <p className="text-red-400 text-sm">
                      {organizationError}
                    </p>
                  </div>
                )}

                {/* Organized Transcript Editing */}
                {showcaseOrganizedTranscript && (
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-bold text-cyan-400 uppercase tracking-wide">
                        Organized Description (Editable)
                      </Label>
                      <Button
                        type="button"
                        onClick={handleReorganizeTranscript}
                        variant="outline"
                        size="sm"
                        disabled={isOrganizingTranscript}
                        className="text-xs h-7 bg-black text-cyan-400 border-cyan-500 hover:bg-cyan-500/10 edgy-border"
                        data-testid="button-reorganize"
                      >
                        Reorganize
                      </Button>
                    </div>
                    <Textarea
                      value={showcaseOrganizedTranscript}
                      onChange={(e) => {
                        setShowcaseOrganizedTranscript(e.target.value);
                        showcaseForm.setValue("description", e.target.value);
                        showcaseForm.trigger("description");
                      }}
                      className="min-h-[200px] edgy-border bg-gray-900 text-gray-300"
                      placeholder="Edit your organized transcript..."
                      data-testid="textarea-organized-transcript"
                    />
                    <p className="text-xs text-gray-400">
                      Edit the organized content above before saving your project
                    </p>
                  </div>
                )}
              </div>

              <div>
                <Label htmlFor="showcase-categories" className="text-sm font-bold text-primary uppercase tracking-wide">
                  PROJECT CATEGORIES *
                </Label>
                <MultiSelect
                  options={allShowcaseCategories}
                  selectedValues={showcaseForm.watch("categories") || []}
                  onSelectionChange={(values) => {
                    showcaseForm.setValue("categories", values);
                    showcaseForm.clearErrors("categories");
                    showcaseForm.clearErrors("root");
                    showcaseForm.trigger("categories");
                  }}
                  onCreateCategory={handleCreateShowcaseCategory}
                  placeholder="Select project categories..."
                  className="mt-1"
                  error={showcaseForm.formState.errors.categories?.message}
                />
              </div>

              <div>
                <Label htmlFor="showcase-image" className="text-sm font-bold text-primary uppercase tracking-wide">
                  IMAGES (OPTIONAL)
                </Label>
                <div 
                  className={`mt-1 border-2 border-dashed rounded-lg p-8 text-center transition-colors edgy-border ${
                    dragOver === 'showcase' 
                      ? 'border-accent bg-accent/10' 
                      : 'border-border hover:border-accent'
                  }`}
                  onDragOver={(e) => handleDragOver(e, 'showcase')}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, 'showcase')}
                >
                  <Input
                    id="showcase-image"
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    data-testid="input-showcase-image"
                    onChange={(e) => handleFileChange(e.target.files, 'showcase')}
                  />
                  <label htmlFor="showcase-image" className="cursor-pointer">
                    <div className="space-y-2">
                      <div className="text-muted-foreground">
                        <svg className="mx-auto h-12 w-12" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                          <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                      <div className="text-sm">
                        <span className="font-semibold text-primary">Click to upload</span> or drag & drop images
                      </div>
                      <p className="text-xs text-muted-foreground font-mono">
                        {showcaseImageFiles.length > 0 
                          ? `${showcaseImageFiles.length} image${showcaseImageFiles.length > 1 ? 's' : ''} selected`
                          : "PNG, JPG, GIF up to 10MB each"
                        }
                      </p>
                    </div>
                  </label>
                </div>
                
                {showcaseImageFiles.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {showcaseImageFiles.map((file, index) => (
                      <div key={index} className="relative group">
                        <div className="aspect-square bg-muted rounded-lg flex items-center justify-center text-xs font-mono p-2 text-center">
                          <span className="truncate">{file.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeImage(index, 'showcase')}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Display root form errors */}
            {showcaseForm.formState.errors.root && (
              <div className="p-4 bg-red-950/50 border border-red-500/50 rounded-lg">
                <p className="text-red-400 text-sm">
                  {showcaseForm.formState.errors.root.message}
                </p>
              </div>
            )}

            <Button
              type="submit"
              disabled={createShowcaseMutation.isPending}
              className="w-full font-bold uppercase tracking-widest edgy-border"
              data-testid="button-create-showcase"
            >
              {createShowcaseMutation.isPending ? "SHIPPING..." : "SHIP A SHOWCASE"}
            </Button>
          </form>
        )}
        </div>
      </div>
    </PasswordProtection>
  );
}