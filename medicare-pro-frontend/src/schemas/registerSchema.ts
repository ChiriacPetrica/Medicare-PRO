import { z } from "zod";

// const isValidCNP = (cnp: string): boolean => {
//   if (!/^\d{13}$/.test(cnp)) return false;

//   const control = "279146358279";
//   const sum = cnp
//     .split("")
//     .slice(0, 12)
//     .reduce((acc, digit, i) => acc + Number(digit) * Number(control[i]), 0);

//   const remainder = sum % 11;
//   const checkDigit = remainder === 10 ? 1 : remainder;

//   return checkDigit === Number(cnp[12]);
// };

export const registerSchema = z
  .object({
    email: z
      .string({ required_error: "Email address is required" })
      .email("Email address is not valid"),
    password: z
      .string({ required_error: "Password is required" })
      .min(6, "Password must be at least 6 characters")
      .max(50, "Password cannot exceed 50 characters"),
    confirmPassword: z.string({
      required_error: "Password confirmation is required",
    }),
    firstName: z
      .string({ required_error: "First name is required" })
      .min(2, "First name must be at least 2 characters")
      .max(50, "First name cannot exceed 50 characters"),
    lastName: z
      .string({ required_error: "Last name is required" })
      .min(2, "Last name must be at least 2 characters")
      .max(50, "Last name cannot exceed 50 characters"),
    cnp: z
      .string({ required_error: "CNP is required" })
      .length(13, "CNP must be exactly 13 characters")
      .regex(/^\d+$/, "CNP must contain digits only"),

    age: z
      .number({ required_error: "Age is required" })
      .min(14, "You must be at least 14 years old to register")
      .max(150, "Age looks invalid"),
    sex: z.enum(["male", "female"], {
      required_error: "Sex is required",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;
