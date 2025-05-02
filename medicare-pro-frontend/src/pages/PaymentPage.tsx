import { useParams } from "react-router";
import { StripeWrapper } from "../components/providers/StripeWrapper";
import CheckoutForm from "../components/payments/CheckoutForm";

const PaymentPage = () => {
  const { id } = useParams();

  return (
    <div className="max-w-md mx-auto py-10">
      <h2 className="text-xl font-semibold mb-6">Plata consultației</h2>
      <StripeWrapper>
        <CheckoutForm appointmentId={id!} />
      </StripeWrapper>
    </div>
  );
};

export default PaymentPage;
