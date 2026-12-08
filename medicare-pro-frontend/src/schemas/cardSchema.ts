import { z } from "zod";

export const cardSchema = z.object({
  cardNumber: z
    .string()
    .min(16, "Card number must have 16 digits")
    .max(19, "Card number can have at most 19 digits"),
  cardholderName: z.string().min(3, "Name is too short"),
  expiry: z.string().regex(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/, "Format MM/YY"),
  cvv: z.string().min(3, "Invalid CVV").max(4, "Invalid CVV"),
  brand: z.string().optional(),
});

export type CardFormData = z.infer<typeof cardSchema>;
