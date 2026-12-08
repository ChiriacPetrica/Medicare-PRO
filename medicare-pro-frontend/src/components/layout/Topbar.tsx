import { Input } from "../ui/input";
import { useAuth } from "../../context/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { useNavigate } from "react-router";
import { Bell, LogOut, Search, User } from "lucide-react";
import { ModeToggle } from "../ui/mode-toggle";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "../ui/sheet";
import { Menu } from "lucide-react";
import { useState } from "react";
import Sidebar from "./Sidebar";

const Topbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };
  const isDoctor = user?.role === "doctor";

  return (
    <header className="h-16 w-full border-b bg-background flex items-center justify-between px-4">
      <Sheet open={open} onOpenChange={setOpen}>
        <div className="md:hidden top-4 left-4 z-50 ">
          <SheetTrigger asChild>
            <Button size="icon" variant="outline">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
        </div>
        <SheetContent side="left" className="p-0">
          <Sidebar mobile={true} />
          <SheetClose asChild>
            <Button
              variant="outline"
              className="w-full rounded-none border-t"
              onClick={() => setOpen(false)}
            >
              Close
            </Button>
          </SheetClose>
        </SheetContent>
      </Sheet>

      {isDoctor && (
        <div className="flex-1 flex justify-center mx-2">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input placeholder="Search patients..." className="pl-10" />
          </div>
        </div>
      )}

      {!isDoctor && (
        <div className="hidden md:flex flex-1 justify-center items-center gap-4">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search appointments by date..."
              className="pl-10"
            />
          </div>
        </div>
      )}

      <div className="flex items-center gap-4">
        <ModeToggle />
        <DropdownMenu>
          <DropdownMenuTrigger>
            <div className="relative">
              <Bell className="w-5 h-5 text-foreground" />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-semibold rounded-full w-4 h-4 flex items-center justify-center">
                3
              </span>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              Tomorrow's appointment at 10:00
            </DropdownMenuItem>
            <DropdownMenuItem>Prescription available</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {user && (
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium">{`${user.firstName} ${user.lastName}`}</p>
            {isDoctor && (
              <p className="text-xs text-muted-foreground">
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              </p>
            )}
          </div>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
              <Avatar className="h-8 w-8">
                {user?.avatar ? (
                  <AvatarImage src={user.avatar} />
                ) : (
                  <AvatarFallback>
                    {`${user?.firstName[0]}${user?.lastName[0]}`}
                  </AvatarFallback>
                )}
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => navigate("/profile")}>
              <User className="mr-2 h-4 w-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive"
              onClick={handleLogout}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default Topbar;
