import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FeedItem, ShowcaseProject } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Trash2, Edit3, Save, X } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function AdminPage() {
  const [editingFeedItem, setEditingFeedItem] = useState<string | null>(null);
  const [editingShowcase, setEditingShowcase] = useState<string | null>(null);
  const [editData, setEditData] = useState<any>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: feedItems, isLoading: feedLoading } = useQuery<FeedItem[]>({
    queryKey: ['/api/feed-items'],
  });

  const { data: showcaseProjects, isLoading: showcaseLoading } = useQuery<ShowcaseProject[]>({
    queryKey: ['/api/showcase-projects'],
  });

  // Mutations for feed items
  const updateFeedMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await apiRequest('PUT', `/api/feed-items/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/feed-items'] });
      setEditingFeedItem(null);
      setEditData({});
      toast({ description: "Feed item updated successfully" });
    },
    onError: () => {
      toast({ description: "Failed to update feed item", variant: "destructive" });
    }
  });

  const deleteFeedMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/feed-items/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/feed-items'] });
      toast({ description: "Feed item deleted successfully" });
    },
    onError: () => {
      toast({ description: "Failed to delete feed item", variant: "destructive" });
    }
  });

  // Mutations for showcase projects
  const updateShowcaseMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await apiRequest('PUT', `/api/showcase-projects/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/showcase-projects'] });
      setEditingShowcase(null);
      setEditData({});
      toast({ description: "Showcase project updated successfully" });
    },
    onError: () => {
      toast({ description: "Failed to update showcase project", variant: "destructive" });
    }
  });

  const deleteShowcaseMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/showcase-projects/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/showcase-projects'] });
      toast({ description: "Showcase project deleted successfully" });
    },
    onError: () => {
      toast({ description: "Failed to delete showcase project", variant: "destructive" });
    }
  });

  const startEdit = (type: 'feed' | 'showcase', item: FeedItem | ShowcaseProject) => {
    if (type === 'feed') {
      setEditingFeedItem(item.id);
      setEditData({
        title: item.title,
        description: item.description || '',
        category: (item as FeedItem).category,
      });
    } else {
      setEditingShowcase(item.id);
      setEditData({
        title: item.title,
        description: item.description || '',
        projectType: (item as ShowcaseProject).projectType,
        date: (item as ShowcaseProject).date,
      });
    }
  };

  const cancelEdit = () => {
    setEditingFeedItem(null);
    setEditingShowcase(null);
    setEditData({});
  };

  const saveEdit = (type: 'feed' | 'showcase', id: string) => {
    if (type === 'feed') {
      updateFeedMutation.mutate({ id, data: editData });
    } else {
      updateShowcaseMutation.mutate({ id, data: editData });
    }
  };

  const formatDate = (dateString: string | Date) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (feedLoading || showcaseLoading) {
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
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8" data-testid="admin-title">Admin Panel</h1>
        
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
                            disabled={updateFeedMutation.isPending}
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
                            onClick={() => deleteFeedMutation.mutate(item.id)}
                            disabled={deleteFeedMutation.isPending}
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
                      <Input
                        value={editData.category || ''}
                        onChange={(e) => setEditData({...editData, category: e.target.value})}
                        data-testid={`input-category-${item.id}`}
                      />
                    ) : (
                      <p className="text-sm text-muted-foreground">{item.category}</p>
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
                            disabled={updateShowcaseMutation.isPending}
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
                            onClick={() => deleteShowcaseMutation.mutate(project.id)}
                            disabled={deleteShowcaseMutation.isPending}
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
                      <Input
                        value={editData.projectType || ''}
                        onChange={(e) => setEditData({...editData, projectType: e.target.value})}
                        data-testid={`input-type-${project.id}`}
                      />
                    ) : (
                      <p className="text-sm text-muted-foreground">{project.projectType}</p>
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
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}