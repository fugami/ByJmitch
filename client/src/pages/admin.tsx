import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Post } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { MultiSelect } from "@/components/ui/multi-select";
import { PasswordProtection } from "@/components/password-protection";
import { useState } from "react";
import { Trash2, Edit3, Save, X, ArrowLeft } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

// Category options for editing
const SHIP_CATEGORY_OPTIONS = [
  { value: "video", label: "Video" },
  { value: "photography", label: "Photography" },
  { value: "design", label: "Design" },
  { value: "writing", label: "Writing" },
  { value: "web-dev", label: "Web Dev" },
  { value: "morning-pages", label: "Morning Pages" },
];

const SHOWCASE_CATEGORY_OPTIONS = [
  { value: "UI/UX Design", label: "UI/UX Design" },
  { value: "Mobile App", label: "Mobile App" },
  { value: "Web Platform", label: "Web Platform" },
  { value: "Data Viz", label: "Data Visualization" },
  { value: "Design System", label: "Design System" },
  { value: "EdTech", label: "Education Technology" },
  { value: "E-commerce", label: "E-commerce" },
  { value: "Marketing", label: "Marketing" },
  { value: "Analytics", label: "Analytics" },
];

export function AdminPage() {
  const [editingFeedItem, setEditingFeedItem] = useState<string | null>(null);
  const [editingShowcase, setEditingShowcase] = useState<string | null>(null);
  const [editData, setEditData] = useState<any>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: allPosts, isLoading } = useQuery<Post[]>({
    queryKey: ['/api/posts'],
  });

  // Filter posts by type
  const feedItems = allPosts?.filter(post => post.type === 'ship') || [];
  const showcaseProjects = allPosts?.filter(post => post.type === 'showcase') || [];

  // Unified post mutations
  const updatePostMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await apiRequest('PUT', `/api/posts/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      setEditingFeedItem(null);
      setEditingShowcase(null);
      setEditData({});
      toast({ description: "Post updated successfully" });
    },
    onError: () => {
      toast({ description: "Failed to update post", variant: "destructive" });
    }
  });

  const deletePostMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/posts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      toast({ description: "Post deleted successfully" });
    },
    onError: () => {
      toast({ description: "Failed to delete post", variant: "destructive" });
    }
  });

  const startEdit = (type: 'feed' | 'showcase', item: Post) => {
    if (type === 'feed') {
      setEditingFeedItem(item.id);
      setEditData({
        title: item.title,
        description: item.description || '',
        categories: (item as FeedItem).categories || [],
        videoUrl: item.videoUrl || '',
      });
    } else {
      setEditingShowcase(item.id);
      setEditData({
        title: item.title,
        description: item.description || '',
        categories: (item as ShowcaseProject).categories || [],
        date: (item as ShowcaseProject).date,
        videoUrl: item.videoUrl || '',
      });
    }
  };

  const cancelEdit = () => {
    setEditingFeedItem(null);
    setEditingShowcase(null);
    setEditData({});
  };

  const saveEdit = (type: 'feed' | 'showcase', id: string) => {
    updatePostMutation.mutate({ id, data: editData });
  };

  const formatDate = (dateString: string | Date) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Admin Panel</h1>
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <PasswordProtection pageName="ADMIN">
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-6xl mx-auto">
        <div className="flex items-center mb-8">
          <Link href="/">
            <Button
              variant="ghost"
              size="sm"
              className="mr-4 p-2"
              data-testid="button-back"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold" data-testid="admin-title">Admin Panel</h1>
        </div>
        
        <Tabs defaultValue="feed" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="feed" data-testid="tab-feed">Feed Items</TabsTrigger>
            <TabsTrigger value="showcase" data-testid="tab-showcase">Showcase Projects</TabsTrigger>
          </TabsList>
          
          <TabsContent value="feed" className="space-y-4">
            <h2 className="text-xl font-semibold">Manage Feed Items</h2>
            {feedItems?.map((item) => (
              <Card key={item.id} data-testid={`feed-item-${item.id}`}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    {editingFeedItem === item.id ? (
                      <Input
                        value={editData.title || ''}
                        onChange={(e) => setEditData({...editData, title: e.target.value})}
                        className="text-lg font-semibold"
                        data-testid={`input-title-${item.id}`}
                      />
                    ) : (
                      <span>{item.title}</span>
                    )}
                    <div className="flex gap-2">
                      {editingFeedItem === item.id ? (
                        <>
                          <Button
                            size="sm"
                            onClick={() => saveEdit('feed', item.id)}
                            disabled={updatePostMutation.isPending}
                            data-testid={`button-save-${item.id}`}
                          >
                            <Save className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={cancelEdit}
                            data-testid={`button-cancel-${item.id}`}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => startEdit('feed', item)}
                            data-testid={`button-edit-${item.id}`}
                          >
                            <Edit3 className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => deletePostMutation.mutate(item.id)}
                            disabled={deletePostMutation.isPending}
                            data-testid={`button-delete-${item.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Category</Label>
                    {editingFeedItem === item.id ? (
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Categories:</label>
                        <MultiSelect
                          options={SHIP_CATEGORY_OPTIONS}
                          selectedValues={Array.isArray(editData.categories) ? editData.categories : []}
                          onSelectionChange={(values) => setEditData({...editData, categories: values})}
                          placeholder="Select categories..."
                        />
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {item.categories?.map((category, index) => (
                          <span key={index} className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                            {category}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <Label>Description</Label>
                    {editingFeedItem === item.id ? (
                      <Textarea
                        value={editData.description || ''}
                        onChange={(e) => setEditData({...editData, description: e.target.value})}
                        rows={3}
                        data-testid={`textarea-description-${item.id}`}
                      />
                    ) : (
                      <p className="text-sm text-muted-foreground">{item.description || 'No description'}</p>
                    )}
                  </div>
                  <div>
                    <Label>Video URL</Label>
                    {editingFeedItem === item.id ? (
                      <Input
                        value={editData.videoUrl || ''}
                        onChange={(e) => setEditData({...editData, videoUrl: e.target.value})}
                        placeholder="YouTube, Loom, Instagram, or Twitter video URL"
                        data-testid={`input-video-url-${item.id}`}
                      />
                    ) : (
                      <p className="text-sm text-muted-foreground">{item.videoUrl || 'No video'}</p>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Created: {formatDate(item.timestamp)}
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
          
          <TabsContent value="showcase" className="space-y-4">
            <h2 className="text-xl font-semibold">Manage Showcase Projects</h2>
            {showcaseProjects?.map((project) => (
              <Card key={project.id} data-testid={`showcase-project-${project.id}`}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    {editingShowcase === project.id ? (
                      <Input
                        value={editData.title || ''}
                        onChange={(e) => setEditData({...editData, title: e.target.value})}
                        className="text-lg font-semibold"
                        data-testid={`input-title-${project.id}`}
                      />
                    ) : (
                      <span>{project.title}</span>
                    )}
                    <div className="flex gap-2">
                      {editingShowcase === project.id ? (
                        <>
                          <Button
                            size="sm"
                            onClick={() => saveEdit('showcase', project.id)}
                            disabled={updatePostMutation.isPending}
                            data-testid={`button-save-${project.id}`}
                          >
                            <Save className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={cancelEdit}
                            data-testid={`button-cancel-${project.id}`}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => startEdit('showcase', project)}
                            data-testid={`button-edit-${project.id}`}
                          >
                            <Edit3 className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => deletePostMutation.mutate(project.id)}
                            disabled={deletePostMutation.isPending}
                            data-testid={`button-delete-${project.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Project Type</Label>
                    {editingShowcase === project.id ? (
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Categories:</label>
                        <MultiSelect
                          options={SHOWCASE_CATEGORY_OPTIONS}
                          selectedValues={Array.isArray(editData.categories) ? editData.categories : []}
                          onSelectionChange={(values) => setEditData({...editData, categories: values})}
                          placeholder="Select categories..."
                        />
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {project.categories?.map((category, index) => (
                          <span key={index} className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                            {category}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <Label>Date</Label>
                    {editingShowcase === project.id ? (
                      <Input
                        value={editData.date || ''}
                        onChange={(e) => setEditData({...editData, date: e.target.value})}
                        data-testid={`input-date-${project.id}`}
                      />
                    ) : (
                      <p className="text-sm text-muted-foreground">{project.date}</p>
                    )}
                  </div>
                  <div>
                    <Label>Description</Label>
                    {editingShowcase === project.id ? (
                      <Textarea
                        value={editData.description || ''}
                        onChange={(e) => setEditData({...editData, description: e.target.value})}
                        rows={3}
                        data-testid={`textarea-description-${project.id}`}
                      />
                    ) : (
                      <p className="text-sm text-muted-foreground">{project.description || 'No description'}</p>
                    )}
                  </div>
                  <div>
                    <Label>Video URL</Label>
                    {editingShowcase === project.id ? (
                      <Input
                        value={editData.videoUrl || ''}
                        onChange={(e) => setEditData({...editData, videoUrl: e.target.value})}
                        placeholder="YouTube, Loom, Instagram, or Twitter video URL"
                        data-testid={`input-video-url-${project.id}`}
                      />
                    ) : (
                      <p className="text-sm text-muted-foreground">{project.videoUrl || 'No video'}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
        </div>
      </div>
    </PasswordProtection>
  );
}