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
        // Randomize prompt elements to ensure uniqueness
        const ethnicities = ["Asian", "African", "Caucasian", "Latino", "Middle Eastern", "South Asian"];
        const ages = ["young adult", "middle-aged", "elderly", "20s", "30s", "40s", "50s"];
        const styles = ["casual", "professional", "streetwear", "formal", "sporty"];
        const expressions = ["smiling", "serious", "neutral", "laughing", "thoughtful"];
        const lighting = ["natural light", "studio lighting", "cinematic lighting", "sunset", "golden hour"];

        const randomElement = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
        
        const prompt = `A realistic portrait of a ${randomElement(ages)} ${randomElement(ethnicities)} man, ${randomElement(styles)} style, ${randomElement(expressions)} expression, ${randomElement(lighting)}, high quality, highly detailed, 4k photo`;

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

      const results = [];
      for (let i = 0; i < count; i++) {
        results.push(await generateSingle());
      }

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
