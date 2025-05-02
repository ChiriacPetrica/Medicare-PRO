import { useEffect, useState } from "react";
import { useStripe, useElements, CardElement } from "@stripe/react-stripe-js";
import { Button } from "../../components/ui/button";
import { api } from "../../lib/api";
import { errorToast, successToast } from "../../components/ui/custom-toast";
import { Toaster } from "../ui/sonner";

type Props = {
  appointmentId: string;
  onClose: () => void;
  onPaid: () => void;
};

const CheckoutForm = ({ appointmentId, onClose, onPaid }: Props) => {
  const stripe = useStripe();
  const elements = useElements();
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchClientSecret = async () => {
      try {
        const res = await api.post("/payment/create-intent", { appointmentId });

        setClientSecret(res.data.clientSecret);
      } catch (err) {
        console.error("❌ Eroare la fetch clientSecret", err);
      }
    };

    fetchClientSecret();
  }, [appointmentId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements || !clientSecret) return;

    setLoading(true);

    const result = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: elements.getElement(CardElement)!,
      },
    });

    if (result.error) {
      errorToast(result.error.message || "Plata a eșuat.");
    } else if (result.paymentIntent?.status === "succeeded") {
      successToast("Plata a fost efectuată cu succes!");

      try {
        await api.patch(`/payment/mark-paid/${appointmentId}`);
        onClose();
        onPaid();
      } catch (error) {
        console.error("Eroare la marcarea programării ca plătită:", error);
      }
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Toaster />
      <div className="p-4 border rounded-md bg-white dark:bg-background">
        <CardElement
          options={{
            hidePostalCode: true,
            style: {
              base: {
                color: "#e2e8f0",
                fontSize: "16px",
                fontFamily: "Inter, sans-serif",
                fontSmoothing: "antialiased",
                iconColor: "#38bdf8",
                "::placeholder": {
                  color: "#94a3b8",
                },
              },
              invalid: {
                color: "#f87171",
                iconColor: "#f87171",
              },
            },
          }}
        />
      </div>
      <Button type="submit" disabled={!stripe || loading} className="w-full">
        {loading ? "Se procesează..." : "Plătește acum"}
      </Button>
    </form>
  );
};

export default CheckoutForm;
