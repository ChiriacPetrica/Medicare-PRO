import { z } from "zod";

export const cardSchema = z.object({
  cardNumber: z
    .string()
    .min(16, "Cardul trebuie să aibă 16 cifre")
    .max(19, "Cardul trebuie să aibă maxim 19 cifre"),
  cardholderName: z.string().min(3, "Numele este prea scurt"),
  expiry: z.string().regex(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/, "Format MM/YY"),
  cvv: z.string().min(3, "CVV invalid").max(4, "CVV invalid"),
  brand: z.string().optional(),
});

export type CardFormData = z.infer<typeof cardSchema>;
