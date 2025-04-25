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
import {
  LogOut,
  User,
  Stethoscope,
  Calendar,
  Home,
  Menu,
  Users,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const location = useLocation();
  const isDoctor = user?.role == "doctor";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center px-4 justify-between">
        {/* Logo + Title */}
        <div
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => navigate("/dashboard")}
        >
          <Stethoscope className="h-6 w-6 text-primary" />
          <span className="font-semibold text-lg">Medicare PRO</span>
        </div>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center justify-center gap-2">
          <Button
            variant={location.pathname === "/dashboard" ? "default" : "ghost"}
            className="flex items-center gap-2"
            onClick={() => navigate("/dashboard")}
          >
            <Home className="h-4 w-4" />
            Acasă
          </Button>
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

          {isDoctor && (
            <Button
              variant={location.pathname === "/patients" ? "default" : "ghost"}
              className="flex items-center gap-2"
              onClick={() => navigate("/patients")}
            >
              <Users className="h-4 w-4" />
              Pacienți
            </Button>
          )}
          <Button
            variant={location.pathname === "/profile" ? "default" : "ghost"}
            className="flex items-center gap-2"
            onClick={() => navigate("/profile")}
          >
            <User className="h-4 w-4" />
            Profil
          </Button>
        </div>

        {/* Mobile Menu */}
        <div className="md:hidden flex items-center">
          <DropdownMenu>
            <ModeToggle />
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => navigate("/dashboard")}>
                <Home className="mr-2 h-4 w-4" />
                Acasa
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/appointments")}>
                <Calendar className="mr-2 h-4 w-4" />
                Programări
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/patients")}>
                <Users className="mr-2 h-4 w-4" />
                Pacienți
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/profile")}>
                <User className="mr-2 h-4 w-4" />
                Profil
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={handleLogout}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Deconectare
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Right Zone */}

        <div className="hidden md:flex items-center gap-4">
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
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => navigate("/profile")}>
                  <User className="mr-2 h-4 w-4" />
                  Profil
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={handleLogout}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Deconectare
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
