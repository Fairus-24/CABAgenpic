import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Replit provides the API key automatically in the environment
  const openai = new OpenAI({ 
    apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
    baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  });

  app.post(api.images.generate.path, async (req, res) => {
    try {
      const { count = 1 } = api.images.generate.input.parse(req.body);
      
      const generateSingle = async () => {
        // Randomize prompt elements to ensure uniqueness and target 17-30 age group
        const ethnicities = ["Asian", "African", "Caucasian", "Latino", "Middle Eastern", "South Asian"];
        const ages = ["17 years old", "18 years old", "20 years old", "23 years old", "25 years old", "28 years old", "30 years old"];
        const styles = ["modern streetwear", "trendy casual", "oversized hoodie stylish", "hypebeast fashion", "minimalist trendy", "contemporary urban style"];
        const expressions = ["smiling", "confident", "neutral", "cool", "thoughtful"];
        const lighting = ["natural light", "urban night lights", "cinematic lighting", "golden hour", "studio portrait lighting"];

        const randomElement = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
        
        const prompt = `A realistic portrait of a ${randomElement(ages)} ${randomElement(ethnicities)} young man, wearing ${randomElement(styles)}, ${randomElement(expressions)} expression, ${randomElement(lighting)}, high quality, highly detailed, 4k photo, modern trendy vibe`;

        const response = await openai.images.generate({
          model: "gpt-image-1",
          prompt: prompt,
          size: "1024x1024",
        });

        const base64 = response.data[0]?.b64_json;
        if (!base64) throw new Error("Failed to generate image data");
        
        const imageUrl = `data:image/png;base64,${base64}`;

        return await storage.createImage({
          prompt: prompt,
          imageUrl: imageUrl,
        });
      };

      const results = await Promise.all(
        Array.from({ length: count }).map(() => generateSingle())
      );

      res.status(201).json(results);
    } catch (error) {
      console.error("Image generation error:", error);
      res.status(500).json({ 
        message: (error as Error).message || "Failed to generate image" 
      });
    }
  });

  app.get(api.images.list.path, async (req, res) => {
    const images = await storage.getImages();
    res.json(images);
  });

  return httpServer;
}
