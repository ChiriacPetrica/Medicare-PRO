import { Button } from "../components/ui/button";
import { useNavigate } from "react-router";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="text-xl text-muted-foreground">Pagina nu a fost găsită</p>
      <Button onClick={() => navigate("/dashboard")}>
        Înapoi la pagina principală
      </Button>
    </div>
  );
};

export default NotFound;
