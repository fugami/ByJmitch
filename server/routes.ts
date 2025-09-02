import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertFeedItemSchema, insertShowcaseProjectSchema, insertActivityDataSchema, insertShipPostSchema, insertShowcasePostSchema } from "@shared/schema";
import { transcribeAudio } from "./transcription";
import { organizeTranscript } from "./blog-generation";

export async function registerRoutes(app: Express): Promise<Server> {
  // Unified Posts API
  app.get("/api/posts", async (req, res) => {
    try {
      const { type } = req.query;
      let posts;
      if (type === 'ship' || type === 'showcase') {
        posts = await storage.getPostsByType(type);
      } else {
        posts = await storage.getPosts();
      }
      res.json(posts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch posts" });
    }
  });

  app.get("/api/posts/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const post = await storage.getPostById(id);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      res.json(post);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch post" });
    }
  });

  app.post("/api/posts", async (req, res) => {
    try {
      console.log("Received post data:", JSON.stringify(req.body, null, 2));
      
      // Validate based on post type
      let validatedData;
      if (req.body.type === 'ship') {
        validatedData = insertShipPostSchema.parse(req.body);
      } else if (req.body.type === 'showcase') {
        validatedData = insertShowcasePostSchema.parse(req.body);
      } else {
        return res.status(400).json({ message: "Invalid post type. Must be 'ship' or 'showcase'" });
      }
      
      console.log("Validated post data:", JSON.stringify(validatedData, null, 2));
      const post = await storage.createPost(validatedData);
      console.log("Created post:", JSON.stringify(post, null, 2));
      res.status(201).json(post);
    } catch (error) {
      console.error("Error creating post:", error);
      res.status(400).json({ message: "Invalid post data" });
    }
  });

  app.put("/api/posts/:id", async (req, res) => {
    try {
      const { id } = req.params;
      // Use partial validation for updates
      const validatedData = req.body; // TODO: Add proper partial validation
      const post = await storage.updatePost(id, validatedData);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      res.json(post);
    } catch (error) {
      console.error("Error updating post:", error);
      res.status(400).json({ message: "Invalid post data" });
    }
  });

  app.delete("/api/posts/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deletePost(id);
      if (!success) {
        return res.status(404).json({ message: "Post not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting post:", error);
      res.status(500).json({ message: "Failed to delete post" });
    }
  });

  // Legacy APIs - Feed Items
  app.get("/api/feed-items", async (req, res) => {
    try {
      const feedItems = await storage.getFeedItems();
      res.json(feedItems);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch feed items" });
    }
  });

  app.post("/api/feed-items", async (req, res) => {
    try {
      console.log("Received feed item data:", JSON.stringify(req.body, null, 2));
      const validatedData = insertFeedItemSchema.parse(req.body);
      console.log("Validated data:", JSON.stringify(validatedData, null, 2));
      const feedItem = await storage.createFeedItem(validatedData);
      console.log("Created feed item:", JSON.stringify(feedItem, null, 2));
      res.status(201).json(feedItem);
    } catch (error) {
      console.error("Error creating feed item:", error);
      res.status(400).json({ message: "Invalid feed item data" });
    }
  });

  app.put("/api/feed-items/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = insertFeedItemSchema.partial().parse(req.body);
      const feedItem = await storage.updateFeedItem(id, validatedData);
      if (!feedItem) {
        return res.status(404).json({ message: "Feed item not found" });
      }
      res.json(feedItem);
    } catch (error) {
      console.error("Error updating feed item:", error);
      res.status(400).json({ message: "Invalid feed item data" });
    }
  });

  app.delete("/api/feed-items/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteFeedItem(id);
      if (!success) {
        return res.status(404).json({ message: "Feed item not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting feed item:", error);
      res.status(500).json({ message: "Failed to delete feed item" });
    }
  });

  // Showcase Projects
  app.get("/api/showcase-projects", async (req, res) => {
    try {
      const projects = await storage.getShowcaseProjects();
      res.json(projects);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch showcase projects" });
    }
  });

  app.get("/api/showcase-projects/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const project = await storage.getShowcaseProjectById(id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch project" });
    }
  });

  app.post("/api/showcase-projects", async (req, res) => {
    try {
      console.log("Received showcase project data:", JSON.stringify(req.body, null, 2));
      const validatedData = insertShowcaseProjectSchema.parse(req.body);
      console.log("Validated showcase data:", JSON.stringify(validatedData, null, 2));
      const project = await storage.createShowcaseProject(validatedData);
      console.log("Created showcase project:", JSON.stringify(project, null, 2));
      res.status(201).json(project);
    } catch (error) {
      console.error("Error creating showcase project:", error);
      res.status(400).json({ message: "Invalid showcase project data" });
    }
  });

  app.put("/api/showcase-projects/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = insertShowcaseProjectSchema.partial().parse(req.body);
      const project = await storage.updateShowcaseProject(id, validatedData);
      if (!project) {
        return res.status(404).json({ message: "Showcase project not found" });
      }
      res.json(project);
    } catch (error) {
      console.error("Error updating showcase project:", error);
      res.status(400).json({ message: "Invalid showcase project data" });
    }
  });

  app.delete("/api/showcase-projects/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteShowcaseProject(id);
      if (!success) {
        return res.status(404).json({ message: "Showcase project not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting showcase project:", error);
      res.status(500).json({ message: "Failed to delete showcase project" });
    }
  });

  // Activity Data
  app.get("/api/activity-data", async (req, res) => {
    try {
      const activityData = await storage.getActivityData();
      res.json(activityData);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch activity data" });
    }
  });

  app.post("/api/activity-data", async (req, res) => {
    try {
      const validatedData = insertActivityDataSchema.parse(req.body);
      const activityData = await storage.createActivityData(validatedData);
      res.status(201).json(activityData);
    } catch (error) {
      res.status(400).json({ message: "Invalid activity data" });
    }
  });

  app.put("/api/activity-data/:date", async (req, res) => {
    try {
      const { date } = req.params;
      const { shipCount } = req.body;
      const activityData = await storage.updateActivityData(date, shipCount);
      res.json(activityData);
    } catch (error) {
      res.status(400).json({ message: "Failed to update activity data" });
    }
  });

  // Transcription endpoint with automatic organization
  app.post("/api/transcribe", async (req, res) => {
    try {
      const { audioData, filename, projectData } = req.body;
      
      if (!audioData) {
        return res.status(400).json({ message: "No audio data provided" });
      }

      // Convert base64 data URL to buffer
      const base64Data = audioData.split(',')[1]; // Remove data URL prefix
      const audioBuffer = Buffer.from(base64Data, 'base64');
      
      const transcriptionResult = await transcribeAudio(audioBuffer, filename || 'recording.webm');
      
      // Only return transcription - organization will be handled separately
      res.json({
        ...transcriptionResult
      });
    } catch (error) {
      console.error("Transcription endpoint error:", error);
      res.status(500).json({ 
        message: "Failed to transcribe audio",
        error: (error as Error).message 
      });
    }
  });

  // Transcript organization endpoint
  app.post("/api/organize-transcript", async (req, res) => {
    try {
      const { transcript, projectData } = req.body;
      
      if (!transcript) {
        return res.status(400).json({ message: "No transcript provided" });
      }

      if (!projectData) {
        return res.status(400).json({ message: "No project data provided" });
      }

      const result = await organizeTranscript(transcript, projectData);
      
      res.json(result);
    } catch (error) {
      console.error("Transcript organization endpoint error:", error);
      res.status(500).json({ 
        message: "Failed to organize transcript",
        error: (error as Error).message 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
