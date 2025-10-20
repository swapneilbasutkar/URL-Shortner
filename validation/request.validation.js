// File has schemas for the incoming requests

import { xid, z } from "zod";

export const signUpPostRequestBodySchema = z.object({
  firstName: z.string(),
  lastName: z.string().optional(),
  email: z.email(),
  password: z.string().min(8),
});

export const loginPostRequestBodySchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

export const shortenPostRequestBodySchema = z.object({
  url: z.url(),
  code: z.string().optional(),
});
