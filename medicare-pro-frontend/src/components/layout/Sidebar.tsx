import { Button } from "../ui/button";
import { useNavigate, useLocation } from "react-router";
import {
  Home,
  Calendar,
  Users,
  LogOut,
  Stethoscope,
  Wallet,
  Settings,
  Book,
  MessageCircle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

interface SidebarProps {
  mobile?: boolean;
}

const Sidebar = ({ mobile }: SidebarProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const isDoctor = user?.role === "doctor";
  const isMessagesOrChat = () =>
    location.pathname === "/messages" || location.pathname.startsWith("/chat/");

  const isActive = (path: string) =>
    location.pathname.startsWith(path) ? "default" : "ghost";

  return (
    <div className={`flex flex-col h-full p-4 gap-2 ${mobile ? "pb-0" : ""}`}>
      <div
        className="flex items-center gap-2 mb-12 cursor-pointer"
        onClick={() => navigate("/dashboard")}
      >
        <Stethoscope className="h-8 w-8 text-primary" />
        <span className="font-semibold text-2xl">Medicare PRO</span>
      </div>

      <div className="flex flex-col gap-2">
        <Button
          variant={isActive("/dashboard")}
          onClick={() => navigate("/dashboard")}
          className="justify-start"
        >
          <Home className="h-4 w-4 mr-2" />
          Acasă
        </Button>
        <Button
          variant={isActive("/appointments")}
          onClick={() => navigate("/appointments")}
          className="justify-start"
        >
          <Calendar className="h-4 w-4 mr-2" />
          Programări
        </Button>
        {isDoctor && (
          <Button
            variant={isActive("/patients")}
            onClick={() => navigate("/patients")}
            className="justify-start"
          >
            <Users className="h-4 w-4 mr-2" />
            Pacienți
          </Button>
        )}
        {!isDoctor && (
          <Button
            variant={isActive("/payments")}
            onClick={() => navigate("/payments")}
            className="justify-start"
          >
            <Wallet className="h-4 w-4 mr-2" />
            Metode de plată
          </Button>
        )}

        <Button
          variant={isMessagesOrChat() ? "default" : "ghost"}
          onClick={() => navigate("/messages")}
          className="justify-start"
        >
          <MessageCircle className="h-4 w-4 mr-2" />
          Mesaje
        </Button>
        {!isDoctor && (
          <Button
            variant={isActive("/blog")}
            onClick={() => navigate("/blog")}
            className="justify-start"
          >
            <Book className="h-4 w-4 mr-2" />
            Blog
          </Button>
        )}
        <Button
          variant={isActive("/profile")}
          onClick={() => navigate("/profile")}
          className="justify-start"
        >
          <Settings className="h-4 w-4 mr-2" />
          Setări
        </Button>
      </div>
      <div className="mt-auto">
        <Button
          variant="destructive"
          onClick={logout}
          className="w-full justify-start"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Deconectare
        </Button>
      </div>
    </div>
  );
};

export default Sidebar;
