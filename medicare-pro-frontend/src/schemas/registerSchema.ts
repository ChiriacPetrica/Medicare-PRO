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
      .string({ required_error: "Adresa de email este obligatorie" })
      .email("Adresa de email nu este validă"),
    password: z
      .string({ required_error: "Parola este obligatorie" })
      .min(6, "Parola trebuie să aibă cel puțin 6 caractere")
      .max(50, "Parola nu poate depăși 50 de caractere"),
    confirmPassword: z.string({
      required_error: "Confirmarea parolei este obligatorie",
    }),
    firstName: z
      .string({ required_error: "Numele este obligatoriu" })
      .min(2, "Numele trebuie să aibă cel puțin 2 caractere")
      .max(50, "Numele nu poate depăși 50 de caractere"),
    lastName: z
      .string({ required_error: "Prenumele este obligatoriu" })
      .min(2, "Prenumele trebuie să aibă cel puțin 2 caractere")
      .max(50, "Prenumele nu poate depăși 50 de caractere"),
    cnp: z
      .string({ required_error: "CNP-ul este obligatoriu" })
      .length(13, "CNP-ul trebuie să aibă exact 13 caractere")
      .regex(/^\d+$/, "CNP-ul trebuie să conțină doar cifre"),

    age: z
      .number({ required_error: "Vârsta este obligatorie" })
      .min(14, "Trebuie să ai cel puțin 14 ani pentru a te înregistra")
      .max(150, "Vârsta pare invalidă"),
    sex: z.enum(["male", "female"], {
      required_error: "Sexul este obligatoriu",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Parolele nu coincid",
    path: ["confirmPassword"],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;
