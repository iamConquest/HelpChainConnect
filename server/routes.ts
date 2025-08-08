import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertHelpRequestSchema, insertMessageSchema, insertReviewSchema, insertHelpOfferSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Help request routes
  app.post('/api/help-requests', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertHelpRequestSchema.parse({
        ...req.body,
        authorId: userId,
      });
      
      const helpRequest = await storage.createHelpRequest(data);
      res.json(helpRequest);
    } catch (error) {
      console.error("Error creating help request:", error);
      res.status(500).json({ message: "Failed to create help request" });
    }
  });

  app.get('/api/help-requests', async (req, res) => {
    try {
      const filters = {
        status: req.query.status as string,
        category: req.query.category as string,
        urgency: req.query.urgency as string,
        location: req.query.location as string,
        search: req.query.search as string,
      };
      
      const helpRequests = await storage.getHelpRequests(filters);
      res.json(helpRequests);
    } catch (error) {
      console.error("Error fetching help requests:", error);
      res.status(500).json({ message: "Failed to fetch help requests" });
    }
  });

  app.get('/api/help-requests/:id', async (req, res) => {
    try {
      const helpRequest = await storage.getHelpRequest(req.params.id);
      if (!helpRequest) {
        return res.status(404).json({ message: "Help request not found" });
      }
      res.json(helpRequest);
    } catch (error) {
      console.error("Error fetching help request:", error);
      res.status(500).json({ message: "Failed to fetch help request" });
    }
  });

  app.patch('/api/help-requests/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const { status } = req.body;
      const helpRequest = await storage.updateHelpRequestStatus(req.params.id, status);
      
      if (!helpRequest) {
        return res.status(404).json({ message: "Help request not found" });
      }
      
      res.json(helpRequest);
    } catch (error) {
      console.error("Error updating help request status:", error);
      res.status(500).json({ message: "Failed to update help request status" });
    }
  });

  app.get('/api/users/:id/help-requests', isAuthenticated, async (req: any, res) => {
    try {
      const helpRequests = await storage.getUserHelpRequests(req.params.id);
      res.json(helpRequests);
    } catch (error) {
      console.error("Error fetching user help requests:", error);
      res.status(500).json({ message: "Failed to fetch user help requests" });
    }
  });

  // Help offer routes
  app.post('/api/help-offers', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertHelpOfferSchema.parse({
        ...req.body,
        helperId: userId,
      });
      
      const helpOffer = await storage.createHelpOffer(data);
      res.json(helpOffer);
    } catch (error) {
      console.error("Error creating help offer:", error);
      res.status(500).json({ message: "Failed to create help offer" });
    }
  });

  app.get('/api/help-requests/:id/offers', isAuthenticated, async (req, res) => {
    try {
      const offers = await storage.getHelpOffersForRequest(req.params.id);
      res.json(offers);
    } catch (error) {
      console.error("Error fetching help offers:", error);
      res.status(500).json({ message: "Failed to fetch help offers" });
    }
  });

  app.patch('/api/help-offers/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const { status } = req.body;
      const offer = await storage.updateHelpOfferStatus(req.params.id, status);
      
      if (!offer) {
        return res.status(404).json({ message: "Help offer not found" });
      }
      
      res.json(offer);
    } catch (error) {
      console.error("Error updating help offer status:", error);
      res.status(500).json({ message: "Failed to update help offer status" });
    }
  });

  // Message routes
  app.post('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertMessageSchema.parse({
        ...req.body,
        senderId: userId,
      });
      
      const message = await storage.createMessage(data);
      res.json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  app.get('/api/help-requests/:id/messages', isAuthenticated, async (req, res) => {
    try {
      const messages = await storage.getMessagesForRequest(req.params.id);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  // Review routes
  app.post('/api/reviews', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertReviewSchema.parse({
        ...req.body,
        reviewerId: userId,
      });
      
      const review = await storage.createReview(data);
      res.json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  app.get('/api/users/:id/reviews', async (req, res) => {
    try {
      const reviews = await storage.getReviewsForUser(req.params.id);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  // Stats route
  app.get('/api/stats', async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Profile update route
  app.patch('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const updates = req.body;
      
      const user = await storage.updateUser(userId, updates);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(user);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket setup
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', (ws: WebSocket) => {
    console.log('New WebSocket connection');
    
    ws.on('message', (message: string) => {
      try {
        const data = JSON.parse(message);
        
        // Broadcast message to all connected clients
        wss.clients.forEach((client) => {
          if (client !== ws && client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
          }
        });
      } catch (error) {
        console.error('Error processing WebSocket message:', error);
      }
    });
    
    ws.on('close', () => {
      console.log('WebSocket connection closed');
    });
  });

  return httpServer;
}
