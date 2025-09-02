import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertFeedItemSchema, insertShowcaseProjectSchema, insertActivityDataSchema } from "@shared/schema";
import { transcribeAudio } from "./transcription";
import { organizeTranscript } from "./blog-generation";

export async function registerRoutes(app: Express): Promise<Server> {
  // Feed Items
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
      
      let organizedTranscript = null;
      try {
        // Automatically organize the transcript if project data is provided
        if (projectData && transcriptionResult.text) {
          const organizationResult = await organizeTranscript(transcriptionResult.text, projectData);
          organizedTranscript = organizationResult.content;
        }
      } catch (organizationError) {
        console.warn("Failed to auto-organize transcript:", organizationError);
        // Continue with just the transcription if organization fails
      }
      
      res.json({
        ...transcriptionResult,
        organizedTranscript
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
