import { z } from 'zod';

export const enquireSchema = z.object({
  id: z.string().optional(), // Handled by DB via ObjectId
  // zod 4: `required_error` became `error`, and the email check is its own type.
  name: z.string({ error: "Name is required" }),
  email: z.email({ error: "Email is required (and must be valid)" }),
  message: z.string().optional(),
  createdAt: z.union([z.date(), z.string()]).optional(), // Accepts Date object or ISO string
  status: z.string().optional(),
});

// Omit 'id' and 'createdAt' for creation since Prisma handles these defaults
// Make all fields optional for updates, but strictly require the 'id'
