import { CardFormData } from "../schemas/cardSchema";
import { api } from "../lib/api";

export const addPaymentMethod = async (card: CardFormData) => {
  const res = await api.post("/payment-methods", card);

  if (!res.data) {
    throw new Error("Eroare la salvarea metodei de plată");
  }

  return res.data;
};

export const getPaymentMethods = async () => {
  const res = await api.get("/payment-methods");

  return res.data;
};

export const deletePaymentMethod = async (id: string) => {
  const res = await api.delete(`/payment-methods/${id}`);

  return res.data;
};
