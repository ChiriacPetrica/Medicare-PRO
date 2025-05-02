import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Adresa de email nu este validă"),
  password: z.string(),
});

export type LoginFormData = z.infer<typeof loginSchema>;
