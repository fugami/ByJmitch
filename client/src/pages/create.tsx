import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { z } from "zod";
import { insertFeedItemSchema, insertShowcaseProjectSchema } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft } from "lucide-react";

export default function Create() {
  const [, navigate] = useLocation();
  const [contentType, setContentType] = useState<"showcase" | "ship">("ship");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Ship form schema
  const shipFormSchema = insertFeedItemSchema.extend({
    title: z.string().min(1, "Title is required"),
    description: z.string().optional(),
    imageUrl: z.string().url().optional().or(z.literal("")),
    isPrivate: z.boolean().default(false),
    isShowcase: z.boolean().default(false),
    details: z.object({
      timeSpent: z.string().optional(),
      technologies: z.string().optional(),
      learnings: z.string().optional(),
    }).optional(),
  });

  // Showcase form schema
  const showcaseFormSchema = insertShowcaseProjectSchema.extend({
    title: z.string().min(1, "Title is required"),
    description: z.string().min(1, "Description is required"),
    imageUrl: z.string().url().optional().or(z.literal("")),
    projectType: z.string().min(1, "Project type is required"),
    clientType: z.string().min(1, "Client type is required"),
    date: z.string().min(1, "Date is required"),
    duration: z.string().optional(),
    tools: z.string().optional(),
    stats: z.object({
      downloads: z.string().optional(),
      rating: z.string().optional(),
    }).optional(),
  });

  const shipForm = useForm({
    resolver: zodResolver(shipFormSchema),
    defaultValues: {
      title: "",
      description: "",
      imageUrl: "",
      isPrivate: false,
      isShowcase: false,
      details: {
        timeSpent: "",
        technologies: "",
        learnings: "",
      },
    },
  });

  const showcaseForm = useForm({
    resolver: zodResolver(showcaseFormSchema),
    defaultValues: {
      title: "",
      description: "",
      imageUrl: "",
      projectType: "",
      clientType: "",
      date: "",
      duration: "",
      tools: "",
      stats: {
        downloads: "",
        rating: "",
      },
    },
  });

  const createShipMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/feed-items', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/feed-items'] });
      queryClient.invalidateQueries({ queryKey: ['/api/activity-data'] });
      toast({
        title: "SUCCESS",
        description: "Ship created successfully",
      });
      navigate('/');
    },
    onError: () => {
      toast({
        title: "ERROR",
        description: "Failed to create ship",
        variant: "destructive",
      });
    },
  });

  const createShowcaseMutation = useMutation({
    mutationFn: (data: any) => apiRequest('POST', '/api/showcase-projects', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/showcase-projects'] });
      queryClient.invalidateQueries({ queryKey: ['/api/feed-items'] });
      queryClient.invalidateQueries({ queryKey: ['/api/activity-data'] });
      toast({
        title: "SUCCESS",
        description: "Showcase created successfully",
      });
      navigate('/');
    },
    onError: () => {
      toast({
        title: "ERROR",
        description: "Failed to create showcase",
        variant: "destructive",
      });
    },
  });

  const onSubmitShip = (data: any) => {
    const cleanData = {
      ...data,
      details: Object.values(data.details || {}).some(v => v) ? data.details : undefined,
      imageUrl: data.imageUrl || undefined,
    };
    createShipMutation.mutate(cleanData);
  };

  const onSubmitShowcase = async (data: any) => {
    const cleanData = {
      ...data,
      imageUrl: data.imageUrl || undefined,
      duration: data.duration || undefined,
      tools: data.tools || undefined,
      stats: Object.values(data.stats || {}).some(v => v) ? data.stats : undefined,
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
        imageUrl: data.imageUrl || undefined,
      };
      
      await createShipMutation.mutateAsync(feedData);
    } catch (error) {
      // Error handling is done by the mutations
    }
  };

  return (
    <div className="bg-background text-foreground min-h-screen">
      {/* Header */}
      <header className="border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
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

        {/* Forms */}
        {contentType === "ship" ? (
          <form onSubmit={shipForm.handleSubmit(onSubmitShip)} className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="ship-title" className="text-sm font-bold text-primary uppercase tracking-wide">
                  TITLE *
                </Label>
                <Input
                  id="ship-title"
                  {...shipForm.register("title")}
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
                <Label htmlFor="ship-image" className="text-sm font-bold text-primary uppercase tracking-wide">
                  IMAGE URL
                </Label>
                <Input
                  id="ship-image"
                  {...shipForm.register("imageUrl")}
                  placeholder="https://example.com/image.jpg"
                  className="mt-1 edgy-border"
                  data-testid="input-ship-image"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="ship-time" className="text-sm font-bold text-primary uppercase tracking-wide">
                    TIME SPENT
                  </Label>
                  <Input
                    id="ship-time"
                    {...shipForm.register("details.timeSpent")}
                    placeholder="2 hours"
                    className="mt-1 edgy-border"
                    data-testid="input-ship-time"
                  />
                </div>

                <div>
                  <Label htmlFor="ship-tech" className="text-sm font-bold text-primary uppercase tracking-wide">
                    TECHNOLOGIES
                  </Label>
                  <Input
                    id="ship-tech"
                    {...shipForm.register("details.technologies")}
                    placeholder="React, TypeScript"
                    className="mt-1 edgy-border"
                    data-testid="input-ship-tech"
                  />
                </div>

                <div>
                  <Label htmlFor="ship-learnings" className="text-sm font-bold text-primary uppercase tracking-wide">
                    LEARNINGS
                  </Label>
                  <Input
                    id="ship-learnings"
                    {...shipForm.register("details.learnings")}
                    placeholder="Key insights"
                    className="mt-1 edgy-border"
                    data-testid="input-ship-learnings"
                  />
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
          <form onSubmit={showcaseForm.handleSubmit(onSubmitShowcase)} className="space-y-6">
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="showcase-title" className="text-sm font-bold text-primary uppercase tracking-wide">
                    TITLE *
                  </Label>
                  <Input
                    id="showcase-title"
                    {...showcaseForm.register("title")}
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
                    {...showcaseForm.register("date")}
                    placeholder="Dec 2023"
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
                  {...showcaseForm.register("description")}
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
                <Label htmlFor="showcase-image" className="text-sm font-bold text-primary uppercase tracking-wide">
                  IMAGE URL
                </Label>
                <Input
                  id="showcase-image"
                  {...showcaseForm.register("imageUrl")}
                  placeholder="https://example.com/image.jpg"
                  className="mt-1 edgy-border"
                  data-testid="input-showcase-image"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="showcase-type" className="text-sm font-bold text-primary uppercase tracking-wide">
                    PROJECT TYPE *
                  </Label>
                  <Select onValueChange={(value) => showcaseForm.setValue("projectType", value)}>
                    <SelectTrigger className="mt-1 edgy-border" data-testid="select-showcase-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="UI/UX Design">UI/UX DESIGN</SelectItem>
                      <SelectItem value="Mobile App">MOBILE APP</SelectItem>
                      <SelectItem value="Web Platform">WEB PLATFORM</SelectItem>
                      <SelectItem value="Data Viz">DATA VIZ</SelectItem>
                      <SelectItem value="Design System">DESIGN SYSTEM</SelectItem>
                      <SelectItem value="EdTech">EDTECH</SelectItem>
                    </SelectContent>
                  </Select>
                  {showcaseForm.formState.errors.projectType && (
                    <p className="text-sm text-destructive mt-1">
                      {showcaseForm.formState.errors.projectType.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="showcase-client" className="text-sm font-bold text-primary uppercase tracking-wide">
                    CLIENT TYPE *
                  </Label>
                  <Select onValueChange={(value) => showcaseForm.setValue("clientType", value)}>
                    <SelectTrigger className="mt-1 edgy-border" data-testid="select-showcase-client">
                      <SelectValue placeholder="Select client" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Client">CLIENT</SelectItem>
                      <SelectItem value="Personal">PERSONAL</SelectItem>
                      <SelectItem value="Open Source">OPEN SOURCE</SelectItem>
                    </SelectContent>
                  </Select>
                  {showcaseForm.formState.errors.clientType && (
                    <p className="text-sm text-destructive mt-1">
                      {showcaseForm.formState.errors.clientType.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="showcase-duration" className="text-sm font-bold text-primary uppercase tracking-wide">
                    DURATION
                  </Label>
                  <Input
                    id="showcase-duration"
                    {...showcaseForm.register("duration")}
                    placeholder="2 weeks"
                    className="mt-1 edgy-border"
                    data-testid="input-showcase-duration"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="showcase-tools" className="text-sm font-bold text-primary uppercase tracking-wide">
                  TOOLS & TECHNOLOGIES
                </Label>
                <Input
                  id="showcase-tools"
                  {...showcaseForm.register("tools")}
                  placeholder="React, TypeScript, Figma"
                  className="mt-1 edgy-border"
                  data-testid="input-showcase-tools"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="showcase-downloads" className="text-sm font-bold text-primary uppercase tracking-wide">
                    DOWNLOADS
                  </Label>
                  <Input
                    id="showcase-downloads"
                    {...showcaseForm.register("stats.downloads")}
                    placeholder="1.2k"
                    className="mt-1 edgy-border"
                    data-testid="input-showcase-downloads"
                  />
                </div>

                <div>
                  <Label htmlFor="showcase-rating" className="text-sm font-bold text-primary uppercase tracking-wide">
                    RATING
                  </Label>
                  <Input
                    id="showcase-rating"
                    {...showcaseForm.register("stats.rating")}
                    placeholder="4.8"
                    className="mt-1 edgy-border"
                    data-testid="input-showcase-rating"
                  />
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