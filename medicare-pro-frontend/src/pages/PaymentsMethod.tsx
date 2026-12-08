import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { cardSchema, CardFormData } from "../schemas/cardSchema";
import Cards from "react-credit-cards-2";
import "react-credit-cards-2/dist/es/styles-compiled.css";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../components/ui/form";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import { Toaster } from "../components/ui/sonner";
import { successToast, errorToast } from "../components/ui/custom-toast";
import {
  addPaymentMethod,
  deletePaymentMethod,
  getPaymentMethods,
} from "../services/paymentMethods";
import creditCardType from "credit-card-type";
import { Card } from "../components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { PlusCircle } from "lucide-react";

export type PaymentMethod = {
  _id: string;
  userId: string;
  cardholderName: string;
  cardNumberMasked: string;
  expiry: string;
  brand: string;
  addedAt: string;
};

const Payments = () => {
  const [open, setOpen] = useState(false);
  const [cards, setCards] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [cardToDelete, setCardToDelete] = useState<PaymentMethod | null>(null);
  const [focused, setFocused] = useState<
    "number" | "name" | "expiry" | "cvc" | ""
  >("");

  const fetchCards = async () => {
    try {
      const data = await getPaymentMethods();
      setCards(data);
    } catch (err) {
      console.error("Error fetching cards:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCards();
  }, []);

  const form = useForm<CardFormData>({
    resolver: zodResolver(cardSchema),
    defaultValues: {
      cardNumber: "",
      cardholderName: "",
      expiry: "",
      cvv: "",
      brand: "unknown",
    },
  });

  const onSubmit = async (data: CardFormData) => {
    try {
      const detected = creditCardType(data.cardNumber)[0];
      const brand = detected?.type || "unknown";
      form.setValue("brand", brand);
      await addPaymentMethod(form.getValues());
      setOpen(false);
      form.reset();
      fetchCards();
      successToast("Card added successfully");
    } catch (error) {
      console.error(error);
      errorToast("Error adding the card");
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="patients"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
        className="max-w-6xl mx-auto py-10 space-y-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">
            Your saved payment methods
          </h2>
          <Toaster />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle />
                Add new card
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md flex flex-col items-center">
              <DialogHeader>
                <DialogTitle className="mb-4">Add a new card</DialogTitle>
              </DialogHeader>
              <Cards
                number={form.watch("cardNumber")}
                name={form.watch("cardholderName")}
                expiry={form.watch("expiry").replace("/", "")}
                cvc={form.watch("cvv")}
                focused={focused}
              />
              <div className="bg-yellow-100 text-yellow-900 border border-yellow-300 rounded-md p-3 w-full text-sm mt-4">
                <strong>Security note:</strong> We don't store or process your card
                details directly. Everything you enter is handled by a secure
                payment processor and is not stored on our servers.
              </div>

              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-6 w-full mt-6"
                >
                  <FormField
                    control={form.control}
                    name="cardNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Card number</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="1234 5678 9012 3456"
                            {...field}
                            onFocus={() => setFocused("number")}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="cardholderName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name on card</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="John Smith"
                            {...field}
                            onFocus={() => setFocused("name")}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex gap-4">
                    <FormField
                      control={form.control}
                      name="expiry"
                      render={({ field }) => (
                        <FormItem className="w-1/2">
                          <FormLabel>Expirare</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="MM/YY"
                              {...field}
                              onFocus={() => setFocused("expiry")}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="cvv"
                      render={({ field }) => (
                        <FormItem className="w-1/2">
                          <FormLabel>CVV</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="123"
                              {...field}
                              onFocus={() => setFocused("cvc")}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    Save card
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <Skeleton className="w-full h-[150px] rounded-xl" />
        ) : cards.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {cards.map((card) => (
              <Card
                key={card._id}
                className="p-4 space-y-2 flex flex-col items-center justify-between shadow-md border-accent/20 hover:border-primary/50"
              >
                <Cards
                  number={
                    "••••••••••••" +
                    card.cardNumberMasked.slice(-4).replace(/ /g, "")
                  }
                  name={card.cardholderName}
                  expiry={card.expiry.replace("/", "")}
                  cvc="•••"
                  focused=""
                  issuer={card.brand?.toLowerCase()}
                  preview={true}
                />

                <div className="w-full text-center space-y-1">
                  <div className="text-sm text-muted-foreground">
                    <span className="font-semibold uppercase">
                      {card.brand}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Expires <span className="font-medium">{card.expiry}</span>
                  </div>
                </div>

                <Button
                  variant="destructive"
                  onClick={() => setCardToDelete(card)}
                  className="w-full"
                >
                  Delete card
                </Button>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-muted-foreground border p-6 rounded-lg text-center">
            You have no saved payment methods.
          </div>
        )}

        <Dialog
          open={!!cardToDelete}
          onOpenChange={() => setCardToDelete(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm deletion</DialogTitle>
            </DialogHeader>
            <p>
              Are you sure you want to delete the card{" "}
              <strong>{cardToDelete?.cardNumberMasked}</strong>?
            </p>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => setCardToDelete(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={async () => {
                  if (!cardToDelete) return;
                  try {
                    await deletePaymentMethod(cardToDelete._id);
                    setCards((prev) =>
                      prev.filter((c) => c._id !== cardToDelete._id)
                    );
                  } catch (err) {
                    console.error(err);
                  } finally {
                    setCardToDelete(null);
                  }
                }}
              >
                Delete
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>
    </AnimatePresence>
  );
};

export default Payments;
