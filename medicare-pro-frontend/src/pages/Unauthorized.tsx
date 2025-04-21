import { Button } from "../components/ui/button";
import { useNavigate } from "react-router";

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <h1 className="text-4xl font-bold">Acces neautorizat</h1>
      <p className="text-xl text-muted-foreground">
        Trebuie să fii autentificat pentru a accesa această pagină
      </p>
      <Button onClick={() => navigate("/login")}>Autentificare</Button>
    </div>
  );
};

export default Unauthorized;
