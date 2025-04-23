import { z } from "zod";

export const medicalRecordSchema = z.object({
  bloodType: z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]),
  age: z.number().min(0).max(150),
  weight: z.number().min(0),
  height: z.number().min(0),
  allergies: z.string().optional(),
  chronicConditions: z.string().optional(),
  surgeries: z.string().optional(),
  medications: z.string().optional(),
  observations: z.string().optional(),
});

export type MedicalRecordFormData = z.infer<typeof medicalRecordSchema>;
