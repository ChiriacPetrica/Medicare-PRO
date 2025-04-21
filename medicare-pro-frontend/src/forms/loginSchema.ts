import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Adresa de email nu este validă"),
  password: z
    .string()
    .min(6, "Parola trebuie să aibă cel puțin 6 caractere")
    .max(50, "Parola nu poate depăși 50 de caractere"),
});

export type LoginFormData = z.infer<typeof loginSchema>;
