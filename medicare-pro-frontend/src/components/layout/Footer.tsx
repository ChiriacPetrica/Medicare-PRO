import { Separator } from "../ui/separator";
import { Github, Facebook, Linkedin } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-background border-t py-6 mt-8">
      <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
        <div className="text-center md:text-left text-sm text-muted-foreground">
          © {new Date().getFullYear()} Medicare PRO. Toate drepturile rezervate.
        </div>

        <Separator className="my-4 md:hidden" />

        <div className="flex space-x-4">
          <a
            href="https://github.com/ChiriacPetrica"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition"
          >
            <Github className="h-5 w-5" />
          </a>
          <a
            href="https://www.facebook.com/petricachr77"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition"
          >
            <Facebook className="h-5 w-5" />
          </a>
          <a
            href="https://www.linkedin.com/in/chiriac-petric%C4%83-4a69442a9/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition"
          >
            <Linkedin className="h-5 w-5" />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
