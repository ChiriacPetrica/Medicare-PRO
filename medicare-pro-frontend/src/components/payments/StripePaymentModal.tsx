// components/StripePaymentModal.tsx
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { useState } from "react";
import { StripeWrapper } from "../providers/StripeWrapper";
import CheckoutForm from "../payments/CheckoutForm";
import { CreditCard } from "lucide-react";

type Props = {
  appointmentId: string;
  onPaid: () => void;
};

const StripePaymentModal = ({ appointmentId, onPaid }: Props) => {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="default" size="sm">
          <CreditCard className="h-4 w-4 mr-2" />
          Plătește
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold mb-2">
            Plătește 50 RON
          </DialogTitle>
        </DialogHeader>
        <StripeWrapper>
          <CheckoutForm
            appointmentId={appointmentId}
            onClose={() => setOpen(false)}
            onPaid={onPaid}
          />
        </StripeWrapper>
      </DialogContent>
    </Dialog>
  );
};

export default StripePaymentModal;
