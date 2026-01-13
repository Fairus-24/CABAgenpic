import { z } from "zod";
import { insertImageSchema, images } from "./schema";

export const api = {
  images: {
    generate: {
      method: "POST" as const,
      path: "/api/images/generate",
      input: z.object({
        count: z.number().min(1).max(10).optional().default(1),
      }),
      responses: {
        201: z.array(z.custom<typeof images.$inferSelect>()),
        500: z.object({ message: z.string() }),
      },
    },
    list: {
      method: "GET" as const,
      path: "/api/images",
      responses: {
        200: z.array(z.custom<typeof images.$inferSelect>()),
      },
    },
  },
};

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};
