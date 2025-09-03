import { type FeedItem, type InsertFeedItem, type ShowcaseProject, type InsertShowcaseProject, type ActivityData, type InsertActivityData, type Post, type InsertPost, type InsertShipPost, type InsertShowcasePost, feedItems, showcaseProjects, activityData, posts } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // Unified Posts
  getPosts(): Promise<Post[]>;
  getPostsByType(type: 'ship' | 'showcase'): Promise<Post[]>;
  getPostById(id: string): Promise<Post | null>;
  createPost(post: InsertShipPost | InsertShowcasePost): Promise<Post>;
  updatePost(id: string, post: Partial<InsertPost>): Promise<Post | null>;
  deletePost(id: string): Promise<boolean>;
  
  // Legacy methods - for backward compatibility during migration
  getFeedItems(): Promise<FeedItem[]>;
  createFeedItem(item: InsertFeedItem): Promise<FeedItem>;
  updateFeedItem(id: string, item: Partial<InsertFeedItem>): Promise<FeedItem | null>;
  deleteFeedItem(id: string): Promise<boolean>;
  
  getShowcaseProjects(): Promise<ShowcaseProject[]>;
  getShowcaseProjectById(id: string): Promise<ShowcaseProject | null>;
  createShowcaseProject(project: InsertShowcaseProject): Promise<ShowcaseProject>;
  updateShowcaseProject(id: string, project: Partial<InsertShowcaseProject>): Promise<ShowcaseProject | null>;
  deleteShowcaseProject(id: string): Promise<boolean>;
  
  // Activity Data
  getActivityData(): Promise<ActivityData[]>;
  createActivityData(data: InsertActivityData): Promise<ActivityData>;
  updateActivityData(date: string, shipCount: number): Promise<ActivityData>;
}

export class DatabaseStorage implements IStorage {
  // Unified Posts Methods
  async getPosts(): Promise<Post[]> {
    return await db.select().from(posts).orderBy(desc(posts.timestamp));
  }

  async getPostsByType(type: 'ship' | 'showcase'): Promise<Post[]> {
    return await db.select().from(posts).where(eq(posts.type, type)).orderBy(desc(posts.timestamp));
  }

  async getPostById(id: string): Promise<Post | null> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post || null;
  }

  async createPost(insertPost: InsertShipPost | InsertShowcasePost): Promise<Post> {
    const insertData = {
      ...insertPost,
      imageUrls: insertPost.imageUrls as string[] | null
    };
    const [post] = await db
      .insert(posts)
      .values([insertData])
      .returning();
    
    // Update activity data when creating a ship
    if (post.type === 'ship') {
      const today = new Date().toISOString().split('T')[0];
      const existing = await db.select().from(activityData).where(eq(activityData.date, today));
      
      if (existing.length > 0) {
        await db
          .update(activityData)
          .set({ shipCount: existing[0].shipCount + 1 })
          .where(eq(activityData.date, today));
      } else {
        await db
          .insert(activityData)
          .values([{ date: today, shipCount: 1 }]);
      }
    }
    
    return post;
  }

  async updatePost(id: string, post: Partial<InsertPost>): Promise<Post | null> {
    const updateData = {
      ...post,
      imageUrls: post.imageUrls as string[] | null
    };
    const [updatedPost] = await db
      .update(posts)
      .set(updateData)
      .where(eq(posts.id, id))
      .returning();
    return updatedPost || null;
  }

  async deletePost(id: string): Promise<boolean> {
    const result = await db
      .delete(posts)
      .where(eq(posts.id, id));
    return true; // Drizzle doesn't return count, assume success if no error
  }

  // Legacy Methods - for backward compatibility
  async getFeedItems(): Promise<FeedItem[]> {
    return await db.select().from(feedItems).orderBy(desc(feedItems.timestamp));
  }

  async createFeedItem(insertItem: InsertFeedItem): Promise<FeedItem> {
    const insertData = {
      ...insertItem,
      imageUrls: insertItem.imageUrls as string[] | null
    };
    const [feedItem] = await db
      .insert(feedItems)
      .values([insertData])
      .returning();
    
    // Update activity data when creating a ship
    const today = new Date().toISOString().split('T')[0];
    const existing = await db.select().from(activityData).where(eq(activityData.date, today));
    
    if (existing.length > 0) {
      await db
        .update(activityData)
        .set({ shipCount: existing[0].shipCount + 1 })
        .where(eq(activityData.date, today));
    } else {
      await db
        .insert(activityData)
        .values([{ date: today, shipCount: 1 }]);
    }
    
    return feedItem;
  }

  async updateFeedItem(id: string, item: Partial<InsertFeedItem>): Promise<FeedItem | null> {
    const updateData = {
      ...item,
      imageUrls: item.imageUrls as string[] | null
    };
    const [updatedItem] = await db
      .update(feedItems)
      .set(updateData)
      .where(eq(feedItems.id, id))
      .returning();
    return updatedItem || null;
  }

  async deleteFeedItem(id: string): Promise<boolean> {
    const result = await db
      .delete(feedItems)
      .where(eq(feedItems.id, id));
    return true; // Drizzle doesn't return count, assume success if no error
  }

  async getShowcaseProjects(): Promise<ShowcaseProject[]> {
    return await db.select().from(showcaseProjects).orderBy(desc(showcaseProjects.date));
  }

  async getShowcaseProjectById(id: string): Promise<ShowcaseProject | null> {
    const [project] = await db.select().from(showcaseProjects).where(eq(showcaseProjects.id, id));
    return project || null;
  }

  async createShowcaseProject(insertProject: InsertShowcaseProject): Promise<ShowcaseProject> {
    const insertData = {
      ...insertProject,
      imageUrls: insertProject.imageUrls as string[] | null
    };
    const [showcaseProject] = await db
      .insert(showcaseProjects)
      .values([insertData])
      .returning();
    return showcaseProject;
  }

  async updateShowcaseProject(id: string, project: Partial<InsertShowcaseProject>): Promise<ShowcaseProject | null> {
    const updateData = {
      ...project,
      imageUrls: project.imageUrls as string[] | null
    };
    const [updatedProject] = await db
      .update(showcaseProjects)
      .set(updateData)
      .where(eq(showcaseProjects.id, id))
      .returning();
    return updatedProject || null;
  }

  async deleteShowcaseProject(id: string): Promise<boolean> {
    const result = await db
      .delete(showcaseProjects)
      .where(eq(showcaseProjects.id, id));
    return true; // Drizzle doesn't return count, assume success if no error
  }

  async getActivityData(): Promise<ActivityData[]> {
    return await db.select().from(activityData);
  }

  async createActivityData(insertData: InsertActivityData): Promise<ActivityData> {
    const [activityItem] = await db
      .insert(activityData)
      .values([insertData])
      .returning();
    return activityItem;
  }

  async updateActivityData(date: string, shipCount: number): Promise<ActivityData> {
    const existing = await db.select().from(activityData).where(eq(activityData.date, date));
    
    if (existing.length > 0) {
      const [updated] = await db
        .update(activityData)
        .set({ shipCount })
        .where(eq(activityData.date, date))
        .returning();
      return updated;
    } else {
      return this.createActivityData({ date, shipCount });
    }
  }
}

export class MemStorage implements IStorage {
  private feedItems: Map<string, FeedItem>;
  private showcaseProjects: Map<string, ShowcaseProject>;
  private activityData: Map<string, ActivityData>;

  constructor() {
    this.feedItems = new Map();
    this.showcaseProjects = new Map();
    this.activityData = new Map();
    
    // Initialize with some sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Sample feed items
    const sampleFeedItems: InsertFeedItem[] = [
      {
        title: "Jordan wrote a draft of a blog post",
        description: "Completed a 1,200-word draft on \"Design Systems in Modern Web Development\" covering component libraries, token systems, and scalability patterns.",
        category: "Writing",
        isShowcase: false,
        isPrivate: false,
        details: {
          wordCount: 1247,
          status: "Ready for review"
        }
      },
      {
        title: "Jordan completed the redesign of TaskFlow dashboard",
        description: "Complete UI/UX redesign of a project management dashboard with improved data visualization, streamlined navigation, and modern component library implementation.",
        category: "UI/UX Design",
        isShowcase: true,
        isPrivate: false,
        imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        details: {
          duration: "3 weeks",
          client: "TaskFlow Inc.",
          tools: "Figma, React, Tailwind",
          team: "Solo project"
        }
      },
      {
        title: "Jordan prototyped a new animation library",
        description: "Built a lightweight CSS animation library focusing on micro-interactions and scroll-triggered animations. Includes 15 pre-built animations and a simple API.",
        category: "Development",
        isShowcase: false,
        isPrivate: false,
        details: {
          packageName: "@jordan/animate",
          size: "2.3KB gzipped",
          dependencies: "zero dependencies"
        }
      },
      {
        title: "Jordan launched the Mindful Moments mobile app",
        description: "A mindfulness and meditation app with guided sessions, progress tracking, and beautiful ambient soundscapes. Built with React Native and launched on both iOS and Android.",
        category: "Mobile App",
        isShowcase: true,
        isPrivate: false,
        imageUrl: "https://images.unsplash.com/photo-1544027993-37dbfe43562a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
        details: {
          downloads: "1.2K downloads",
          rating: "4.8 rating",
          platform: "iOS & Android"
        }
      },
      {
        title: "Jordan worked on a confidential client project",
        description: null,
        category: "Development",
        isShowcase: false,
        isPrivate: true,
        details: null
      },
      {
        title: "Jordan recorded a design system workshop",
        description: "45-minute workshop covering the fundamentals of building scalable design systems, including token architecture, component documentation, and team adoption strategies.",
        category: "Education",
        isShowcase: false,
        isPrivate: false,
        details: {
          duration: "45 minutes",
          attendees: "87 participants",
          platform: "YouTube Live"
        }
      },
      {
        title: "Jordan attended a private strategy meeting",
        description: null,
        category: "Business",
        isShowcase: false,
        isPrivate: true,
        details: null
      }
    ];

    // Sample showcase projects
    const sampleProjects: InsertShowcaseProject[] = [
      {
        title: "TaskFlow Dashboard",
        description: "A comprehensive redesign of a project management platform focusing on user experience and data visualization.",
        projectType: "UI/UX Design",
        clientType: "Client",
        imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300",
        date: "Dec 2023",
        duration: "3 weeks",
        tools: "Figma, React, Tailwind"
      },
      {
        title: "Mindful Moments",
        description: "Mobile meditation app with guided sessions, progress tracking, and ambient soundscapes for mindfulness practice.",
        projectType: "Mobile App",
        clientType: "Personal",
        imageUrl: "https://images.unsplash.com/photo-1544027993-37dbfe43562a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300",
        date: "Nov 2023",
        stats: {
          downloads: "1.2K",
          rating: 4.8
        }
      },
      {
        title: "Artisan Marketplace",
        description: "E-commerce platform for independent artists and craftspeople to showcase and sell their handmade creations.",
        projectType: "Web Platform",
        clientType: "Client",
        imageUrl: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300",
        date: "Oct 2023"
      },
      {
        title: "FinanceFlow Analytics",
        description: "Advanced financial analytics dashboard with real-time data visualization and predictive insights for investment firms.",
        projectType: "Data Viz",
        clientType: "Client",
        imageUrl: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300",
        date: "Sep 2023"
      },
      {
        title: "DesignSystem Pro",
        description: "Comprehensive design system and component library built for scalable web applications with detailed documentation.",
        projectType: "Design System",
        clientType: "Personal",
        imageUrl: "https://images.unsplash.com/photo-1559028006-448665bd7c7f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300",
        date: "Aug 2023"
      },
      {
        title: "EduFlow Learning",
        description: "Interactive learning platform with gamified progression, video content, and collaborative study features for online education.",
        projectType: "EdTech",
        clientType: "Client",
        imageUrl: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300",
        date: "Jul 2023"
      },
      {
        title: "Creative Portfolio Demo",
        description: "Interactive demo showcasing modern web development techniques with smooth animations and responsive design. Features video integration and modern UI components.",
        projectType: "Web Development",
        clientType: "Personal",
        imageUrl: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300",
        date: "Jan 2024",
        duration: "2 weeks",
        tools: "React, TypeScript, Framer Motion",
        videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        stats: {
          views: "2.5K",
          likes: 89
        }
      }
    ];

    // Create sample data
    sampleFeedItems.forEach(item => {
      const id = randomUUID();
      const feedItem: FeedItem = {
        id,
        title: item.title,
        description: item.description ?? null,
        category: item.category ?? "General",
        isShowcase: item.isShowcase ?? false,
        isPrivate: item.isPrivate ?? false,
        imageUrl: item.imageUrl ?? null,
        imageUrls: (item.imageUrls as string[]) ?? null,
        voiceRecordingUrl: item.voiceRecordingUrl ?? null,
        transcript: item.transcript ?? null,
        timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
        details: item.details ?? {}
      };
      this.feedItems.set(id, feedItem);
    });

    sampleProjects.forEach(project => {
      const id = randomUUID();
      const showcaseProject: ShowcaseProject = {
        id,
        title: project.title,
        description: project.description,
        projectType: project.projectType,
        clientType: project.clientType,
        date: project.date,
        duration: project.duration ?? null,
        imageUrl: project.imageUrl ?? null,
        imageUrls: (project.imageUrls as string[]) ?? null,
        voiceRecordingUrl: project.voiceRecordingUrl ?? null,
        transcript: project.transcript ?? null,
        organizedTranscript: project.organizedTranscript ?? null,
        tools: project.tools ?? null,
        stats: project.stats ?? {},
        videoUrl: (project as any).videoUrl ?? null
      };
      this.showcaseProjects.set(id, showcaseProject);
    });

    // Generate sample activity data for the last year
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      // Random ship count (0-4, weighted towards lower numbers)
      const shipCount = Math.random() < 0.7 ? Math.floor(Math.random() * 3) : Math.floor(Math.random() * 5);
      
      const activityItem: ActivityData = {
        id: randomUUID(),
        date: dateStr,
        shipCount
      };
      this.activityData.set(dateStr, activityItem);
    }
  }

  async getFeedItems(): Promise<FeedItem[]> {
    return Array.from(this.feedItems.values()).sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  async createFeedItem(insertItem: InsertFeedItem): Promise<FeedItem> {
    const id = randomUUID();
    const feedItem: FeedItem = {
      id,
      title: insertItem.title,
      description: insertItem.description ?? null,
      category: insertItem.category ?? "General",
      isShowcase: insertItem.isShowcase ?? false,
      isPrivate: insertItem.isPrivate ?? false,
      imageUrl: insertItem.imageUrl ?? null,
      imageUrls: (insertItem.imageUrls as string[]) ?? null,
      voiceRecordingUrl: insertItem.voiceRecordingUrl ?? null,
      transcript: insertItem.transcript ?? null,
      timestamp: new Date(),
      details: insertItem.details ?? {}
    };
    this.feedItems.set(id, feedItem);
    
    // Update activity data when creating a ship
    const today = new Date().toISOString().split('T')[0];
    const existing = this.activityData.get(today);
    if (existing) {
      existing.shipCount += 1;
      this.activityData.set(today, existing);
    } else {
      const activityData: ActivityData = {
        id: randomUUID(),
        date: today,
        shipCount: 1
      };
      this.activityData.set(today, activityData);
    }
    
    return feedItem;
  }

  async getShowcaseProjects(): Promise<ShowcaseProject[]> {
    return Array.from(this.showcaseProjects.values());
  }

  async getShowcaseProjectById(id: string): Promise<ShowcaseProject | null> {
    return this.showcaseProjects.get(id) || null;
  }

  async createShowcaseProject(insertProject: InsertShowcaseProject): Promise<ShowcaseProject> {
    const id = randomUUID();
    const showcaseProject: ShowcaseProject = {
      id,
      title: insertProject.title,
      description: insertProject.description,
      projectType: insertProject.projectType,
      clientType: insertProject.clientType,
      date: insertProject.date,
      duration: insertProject.duration ?? null,
      imageUrl: insertProject.imageUrl ?? null,
      imageUrls: (insertProject.imageUrls as string[]) ?? null,
      voiceRecordingUrl: insertProject.voiceRecordingUrl ?? null,
      transcript: insertProject.transcript ?? null,
      organizedTranscript: insertProject.organizedTranscript ?? null,
      tools: insertProject.tools ?? null,
      stats: insertProject.stats ?? {}
    };
    this.showcaseProjects.set(id, showcaseProject);
    return showcaseProject;
  }

  async getActivityData(): Promise<ActivityData[]> {
    return Array.from(this.activityData.values());
  }

  async createActivityData(insertData: InsertActivityData): Promise<ActivityData> {
    const id = randomUUID();
    const activityData: ActivityData = {
      id,
      date: insertData.date,
      shipCount: insertData.shipCount ?? 0
    };
    this.activityData.set(insertData.date, activityData);
    return activityData;
  }

  async updateActivityData(date: string, shipCount: number): Promise<ActivityData> {
    const existing = this.activityData.get(date);
    if (existing) {
      existing.shipCount = shipCount;
      this.activityData.set(date, existing);
      return existing;
    } else {
      return this.createActivityData({ date, shipCount });
    }
  }

  async updateFeedItem(id: string, item: Partial<InsertFeedItem>): Promise<FeedItem | null> {
    const existing = this.feedItems.get(id);
    if (!existing) return null;
    
    const updated = { ...existing, ...item };
    this.feedItems.set(id, updated);
    return updated;
  }

  async deleteFeedItem(id: string): Promise<boolean> {
    return this.feedItems.delete(id);
  }

  async updateShowcaseProject(id: string, project: Partial<InsertShowcaseProject>): Promise<ShowcaseProject | null> {
    const existing = this.showcaseProjects.get(id);
    if (!existing) return null;
    
    const updated = { ...existing, ...project };
    this.showcaseProjects.set(id, updated);
    return updated;
  }

  async deleteShowcaseProject(id: string): Promise<boolean> {
    return this.showcaseProjects.delete(id);
  }

  // Unified Posts Methods - For MemStorage compatibility
  async getPosts(): Promise<Post[]> {
    // Convert legacy data to new format - this is a temporary compatibility layer
    const posts: Post[] = [];
    
    // Add feed items as ship posts
    for (const [id, item] of this.feedItems) {
      posts.push({
        id: item.id,
        title: item.title,
        description: item.description || null,
        type: 'ship',
        category: item.category,
        projectType: null,
        clientType: null,
        isPrivate: item.isPrivate,
        details: item.details,
        stats: null,
        imageUrl: item.imageUrl,
        imageUrls: item.imageUrls,
        voiceRecordingUrl: item.voiceRecordingUrl,
        transcript: item.transcript,
        organizedTranscript: null,
        date: null,
        duration: null,
        tools: null,
        videoUrl: null,
        timestamp: item.timestamp
      });
    }
    
    // Add showcase projects as showcase posts
    for (const [id, project] of this.showcaseProjects) {
      posts.push({
        id: project.id,
        title: project.title,
        description: project.description,
        type: 'showcase',
        category: null,
        projectType: project.projectType,
        clientType: project.clientType,
        isPrivate: false,
        details: null,
        stats: project.stats,
        imageUrl: project.imageUrl,
        imageUrls: project.imageUrls,
        voiceRecordingUrl: project.voiceRecordingUrl,
        transcript: project.transcript,
        organizedTranscript: project.organizedTranscript,
        date: project.date,
        duration: project.duration,
        tools: project.tools,
        videoUrl: project.videoUrl,
        timestamp: new Date() // MemStorage doesn't track creation time for showcase
      });
    }
    
    return posts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  async getPostsByType(type: 'ship' | 'showcase'): Promise<Post[]> {
    const allPosts = await this.getPosts();
    return allPosts.filter(post => post.type === type);
  }

  async getPostById(id: string): Promise<Post | null> {
    const allPosts = await this.getPosts();
    return allPosts.find(post => post.id === id) || null;
  }

  async createPost(insertPost: InsertShipPost | InsertShowcasePost): Promise<Post> {
    // For MemStorage, redirect to legacy methods for now
    if (insertPost.type === 'ship') {
      const feedItem = await this.createFeedItem({
        title: insertPost.title,
        description: insertPost.description || undefined,
        category: insertPost.category,
        isShowcase: false,
        isPrivate: insertPost.isPrivate,
        details: insertPost.details,
        imageUrl: insertPost.imageUrl,
        imageUrls: insertPost.imageUrls,
        voiceRecordingUrl: insertPost.voiceRecordingUrl,
        transcript: insertPost.transcript
      });
      
      // Convert to Post format
      return {
        id: feedItem.id,
        title: feedItem.title,
        description: feedItem.description || null,
        type: 'ship',
        category: feedItem.category,
        projectType: null,
        clientType: null,
        isPrivate: feedItem.isPrivate,
        details: feedItem.details,
        stats: null,
        imageUrl: feedItem.imageUrl,
        imageUrls: feedItem.imageUrls,
        voiceRecordingUrl: feedItem.voiceRecordingUrl,
        transcript: feedItem.transcript,
        organizedTranscript: null,
        date: null,
        duration: null,
        tools: null,
        timestamp: feedItem.timestamp
      };
    } else {
      const showcase = await this.createShowcaseProject({
        title: insertPost.title,
        description: insertPost.description || '',
        projectType: insertPost.projectType,
        clientType: insertPost.clientType,
        date: insertPost.date,
        duration: insertPost.duration,
        tools: insertPost.tools,
        imageUrl: insertPost.imageUrl,
        imageUrls: insertPost.imageUrls,
        voiceRecordingUrl: insertPost.voiceRecordingUrl,
        transcript: insertPost.transcript,
        organizedTranscript: insertPost.organizedTranscript,
        stats: insertPost.stats
      });
      
      // Convert to Post format
      return {
        id: showcase.id,
        title: showcase.title,
        description: showcase.description,
        type: 'showcase',
        category: null,
        projectType: showcase.projectType,
        clientType: showcase.clientType,
        isPrivate: false,
        details: null,
        stats: showcase.stats,
        imageUrl: showcase.imageUrl,
        imageUrls: showcase.imageUrls,
        voiceRecordingUrl: showcase.voiceRecordingUrl,
        transcript: showcase.transcript,
        organizedTranscript: showcase.organizedTranscript,
        date: showcase.date,
        duration: showcase.duration,
        tools: showcase.tools,
        timestamp: new Date()
      };
    }
  }

  async updatePost(id: string, post: Partial<InsertPost>): Promise<Post | null> {
    // Check if it's a feed item or showcase project
    if (this.feedItems.has(id)) {
      const updatedItem = await this.updateFeedItem(id, {
        title: post.title,
        description: post.description || undefined,
        category: post.category,
        isPrivate: post.isPrivate,
        details: post.details,
        imageUrl: post.imageUrl,
        imageUrls: post.imageUrls,
        voiceRecordingUrl: post.voiceRecordingUrl,
        transcript: post.transcript
      });
      if (!updatedItem) return null;
      
      // Convert to Post format
      return {
        id: updatedItem.id,
        title: updatedItem.title,
        description: updatedItem.description || null,
        type: 'ship',
        category: updatedItem.category,
        projectType: null,
        clientType: null,
        isPrivate: updatedItem.isPrivate,
        details: updatedItem.details,
        stats: null,
        imageUrl: updatedItem.imageUrl,
        imageUrls: updatedItem.imageUrls,
        voiceRecordingUrl: updatedItem.voiceRecordingUrl,
        transcript: updatedItem.transcript,
        organizedTranscript: null,
        date: null,
        duration: null,
        tools: null,
        timestamp: updatedItem.timestamp
      };
    } else if (this.showcaseProjects.has(id)) {
      const updatedProject = await this.updateShowcaseProject(id, {
        title: post.title,
        description: post.description || '',
        projectType: post.projectType,
        clientType: post.clientType,
        date: post.date,
        duration: post.duration,
        tools: post.tools,
        imageUrl: post.imageUrl,
        imageUrls: post.imageUrls,
        voiceRecordingUrl: post.voiceRecordingUrl,
        transcript: post.transcript,
        organizedTranscript: post.organizedTranscript,
        stats: post.stats
      });
      if (!updatedProject) return null;
      
      // Convert to Post format
      return {
        id: updatedProject.id,
        title: updatedProject.title,
        description: updatedProject.description,
        type: 'showcase',
        category: null,
        projectType: updatedProject.projectType,
        clientType: updatedProject.clientType,
        isPrivate: false,
        details: null,
        stats: updatedProject.stats,
        imageUrl: updatedProject.imageUrl,
        imageUrls: updatedProject.imageUrls,
        voiceRecordingUrl: updatedProject.voiceRecordingUrl,
        transcript: updatedProject.transcript,
        organizedTranscript: updatedProject.organizedTranscript,
        date: updatedProject.date,
        duration: updatedProject.duration,
        tools: updatedProject.tools,
        timestamp: new Date()
      };
    }
    return null;
  }

  async deletePost(id: string): Promise<boolean> {
    // Try deleting from both collections
    const deletedFromFeed = this.feedItems.delete(id);
    const deletedFromShowcase = this.showcaseProjects.delete(id);
    return deletedFromFeed || deletedFromShowcase;
  }
}

export const storage = new DatabaseStorage();
