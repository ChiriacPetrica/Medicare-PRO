import { useLocation, useNavigate } from "react-router";
import { Button } from "../ui/button";
import { ModeToggle } from "../ui/mode-toggle";
import { Avatar, AvatarFallback } from "../ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { LogOut, User, Stethoscope, Calendar } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };
  const location = useLocation();

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center px-4">
        <div
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => navigate("/dashboard")}
        >
          <Stethoscope className="h-6 w-6 text-primary" />
          <span className="font-semibold">Medicare PRO</span>
        </div>

        <div className="flex-1 flex items-center justify-center gap-2">
          <Button
            variant={
              location.pathname === "/appointments" ? "default" : "ghost"
            }
            className="flex items-center gap-2"
            onClick={() => navigate("/appointments")}
          >
            <Calendar className="h-4 w-4" />
            Programări
          </Button>
          <Button
            variant={location.pathname === "/profile" ? "default" : "ghost"}
            className="flex items-center gap-2"
            onClick={() => navigate("/profile")}
          >
            <User className="h-4 w-4" />
            Profil
          </Button>
        </div>

        <div className="flex items-center justify-end space-x-4">
          <ModeToggle />

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-8 w-8 rounded-full"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>
                      {`${user.firstName[0]}${user.lastName[0]}`}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuItem
                  className="flex items-center"
                  onClick={() => navigate("/profile")}
                >
                  <User className="mr-2 h-4 w-4" />
                  <span>Profil</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                  className="flex items-center text-destructive focus:text-destructive"
                  onClick={handleLogout}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Deconectare</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button onClick={() => navigate("/login")}>Login</Button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
