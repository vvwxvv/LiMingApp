import { z } from 'zod';
import { markFieldSchema } from "./mark_schema";

// ObjectId validation regex (24-character hex string)

export const webSchema = z.object({
  id: z.string().optional(),
  web_url: z.string().optional(),
  cover_img_url: z.string().optional(),
  type: z.string().optional(),
  tag_en: z.string().optional(),
  tag_cn: z.string().optional(),
  caption_en: z.string().optional(),
  caption_cn: z.string().optional(),
  mark: markFieldSchema,
  order: z.string().optional(),
  updatedAt: z.string().optional(),
});
