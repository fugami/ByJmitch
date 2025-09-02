import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { apiRequest } from "@/lib/queryClient";

export default function CreatePage() {
  const [, navigate] = useLocation();
  const [contentType, setContentType] = useState<"ship" | "showcase">("ship");
  const [shipImageFile, setShipImageFile] = useState<File | null>(null);
  const [showcaseImageFile, setShowcaseImageFile] = useState<File | null>(null);
  const queryClient = useQueryClient();

  // Ship form
  const shipForm = useForm<{
    title: string;
    description: string;
    practiceType: string;
    isPrivate: boolean;
  }>({
    defaultValues: {
      title: "",
      description: "",
      practiceType: "",
      isPrivate: false,
    },
  });

  // Showcase form
  const showcaseForm = useForm({
    defaultValues: {
      title: "",
      description: "",
      projectType: "",
      date: "",
      imageUrl: "",
    },
  });

  const createShipMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/feed-items', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/feed-items'] });
      queryClient.invalidateQueries({ queryKey: ['/api/activity-data'] });
      shipForm.reset();
      setShipImageFile(null);
      navigate('/');
    },
  });

  const createShowcaseMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/showcase-projects', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/showcase-projects'] });
      queryClient.invalidateQueries({ queryKey: ['/api/feed-items'] });
      showcaseForm.reset();
      setShowcaseImageFile(null);
      navigate('/');
    },
  });

  const onSubmitShip = async (data: any) => {
    // Validate required fields
    if (!data.practiceType) {
      shipForm.setError("practiceType", { type: "required", message: "Practice type is required" });
      return;
    }

    const title = `Jordan practiced ${data.title}`;

    let imageUrl = undefined;
    if (shipImageFile) {
      // Compress and convert file to data URL
      imageUrl = await new Promise<string>((resolve) => {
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
        reader.readAsDataURL(shipImageFile);
      });
    }

    const cleanData = {
      title: title,
      description: data.description || undefined,
      category: data.practiceType,
      isShowcase: false,
      isPrivate: data.isPrivate || false,
      imageUrl: imageUrl,
    };
    createShipMutation.mutate(cleanData);
  };

  const onSubmitShowcase = async (data: any) => {
    // Validate required fields
    if (!data.projectType) {
      showcaseForm.setError("projectType", { type: "required", message: "Project type is required" });
      return;
    }

    let imageUrl = undefined;
    if (showcaseImageFile) {
      // Compress and convert file to data URL
      imageUrl = await new Promise<string>((resolve) => {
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
        reader.readAsDataURL(showcaseImageFile);
      });
    }

    const cleanData = {
      ...data,
      imageUrl: imageUrl || undefined,
      clientType: "Personal", // Default value since we removed this field
    };
    
    try {
      // Create the showcase project first
      await createShowcaseMutation.mutateAsync(cleanData);
      
      // Then create a feed item for the showcase
      const feedData = {
        title: `Jordan launched the ${data.title} project`,
        category: "Project Launch",
        isShowcase: true,
        isPrivate: false,
        imageUrl: imageUrl || undefined,
      };
      
      await apiRequest('POST', '/api/feed-items', feedData);
      queryClient.invalidateQueries({ queryKey: ['/api/feed-items'] });
    } catch (error) {
      // Error handling is done by the mutations
    }
  };

  return (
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
              SHIP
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
          <p className="text-sm text-muted-foreground mt-2 font-mono">
            {contentType === "ship" 
              ? "Quick updates and progress logs - appears in feed only"
              : "Full project documentation - appears in both showcase and feed"
            }
          </p>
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
                  placeholder="What did you ship today?"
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
                  placeholder="Optional details about your ship..."
                  className="mt-1 edgy-border"
                  rows={3}
                  data-testid="input-ship-description"
                />
              </div>

              <div>
                <Label htmlFor="ship-practice-type" className="text-sm font-bold text-primary uppercase tracking-wide">
                  PRACTICE TYPE *
                </Label>
                <Select onValueChange={(value) => {
                  shipForm.setValue("practiceType", value);
                  shipForm.trigger("practiceType");
                }}>
                  <SelectTrigger className="mt-1 edgy-border" data-testid="select-ship-practice-type">
                    <SelectValue placeholder="Select practice type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="video">VIDEO</SelectItem>
                    <SelectItem value="photography">PHOTOGRAPHY</SelectItem>
                    <SelectItem value="design">DESIGN</SelectItem>
                    <SelectItem value="writing">WRITING</SelectItem>
                  </SelectContent>
                </Select>
                {shipForm.formState.errors.practiceType && (
                  <p className="text-sm text-destructive mt-1">
                    Practice type is required
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="ship-image" className="text-sm font-bold text-primary uppercase tracking-wide">
                  IMAGE (OPTIONAL)
                </Label>
                <div className="mt-1 border-2 border-dashed border-border rounded-lg p-4 text-center hover:border-accent transition-colors edgy-border">
                  <Input
                    id="ship-image"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    data-testid="input-ship-image"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setShipImageFile(file);
                        console.log('Ship image selected:', file.name);
                      }
                    }}
                  />
                  <label htmlFor="ship-image" className="cursor-pointer">
                    <div className="space-y-2">
                      <div className="text-muted-foreground">
                        <svg className="mx-auto h-8 w-8" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                          <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                      <div className="text-sm">
                        <span className="font-semibold text-primary">Click to upload</span> or drag image
                      </div>
                      <p className="text-xs text-muted-foreground font-mono">
                        {shipImageFile ? `Selected: ${shipImageFile.name}` : "PNG, JPG, GIF up to 10MB"}
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="ship-private"
                    {...shipForm.register("isPrivate")}
                    data-testid="switch-ship-private"
                  />
                  <Label htmlFor="ship-private" className="text-sm text-muted-foreground font-mono uppercase">
                    PRIVATE SHIP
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
              {createShipMutation.isPending ? "CREATING..." : "CREATE SHIP"}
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
                <Label htmlFor="showcase-description" className="text-sm font-bold text-primary uppercase tracking-wide">
                  DESCRIPTION *
                </Label>
                <Textarea
                  id="showcase-description"
                  {...showcaseForm.register("description", { required: "Description is required" })}
                  placeholder="Detailed project description..."
                  className="mt-1 edgy-border"
                  rows={4}
                  data-testid="input-showcase-description"
                />
                {showcaseForm.formState.errors.description && (
                  <p className="text-sm text-destructive mt-1">
                    {showcaseForm.formState.errors.description.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="showcase-type" className="text-sm font-bold text-primary uppercase tracking-wide">
                  PROJECT TYPE *
                </Label>
                <Select onValueChange={(value) => {
                  showcaseForm.setValue("projectType", value);
                  showcaseForm.trigger("projectType"); // Trigger validation
                }}>
                  <SelectTrigger className="mt-1 edgy-border" data-testid="select-showcase-type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="video">VIDEO</SelectItem>
                    <SelectItem value="photography">PHOTOGRAPHY</SelectItem>
                    <SelectItem value="design">DESIGN</SelectItem>
                    <SelectItem value="writing">WRITING</SelectItem>
                  </SelectContent>
                </Select>
                {showcaseForm.formState.errors.projectType && (
                  <p className="text-sm text-destructive mt-1">
                    Project type is required
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="showcase-image" className="text-sm font-bold text-primary uppercase tracking-wide">
                  IMAGE (OPTIONAL)
                </Label>
                <div className="mt-1 border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-accent transition-colors edgy-border">
                  <Input
                    id="showcase-image"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    data-testid="input-showcase-image"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setShowcaseImageFile(file);
                        console.log('Showcase image selected:', file.name);
                      }
                    }}
                  />
                  <label htmlFor="showcase-image" className="cursor-pointer">
                    <div className="space-y-2">
                      <div className="text-muted-foreground">
                        <svg className="mx-auto h-12 w-12" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                          <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                      <div className="text-sm">
                        <span className="font-semibold text-primary">Click to upload</span> or drag and drop
                      </div>
                      <p className="text-xs text-muted-foreground font-mono">
                        {showcaseImageFile ? `Selected: ${showcaseImageFile.name}` : "PNG, JPG, GIF up to 10MB"}
                      </p>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <Button
              type="submit"
              disabled={createShowcaseMutation.isPending}
              className="w-full font-bold uppercase tracking-widest edgy-border"
              data-testid="button-create-showcase"
            >
              {createShowcaseMutation.isPending ? "CREATING..." : "CREATE SHOWCASE"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}