import { cn } from "@/lib/utils";
import { useAuth } from "@clerk/clerk-react";
import Containers from "./Containers";
import LogoContainer from "@/components/LogoContainer";
import NavigationRoutes from "@/components/NavigationRoutes";
import { NavLink } from "react-router-dom";
import { ProfileContainer } from "./ProfileContainer";
import { ToggleContainer } from "./ToggleContainer";
import { useEffect, useState } from "react";
import { ModeToggle } from "./mode-toggle";

const Header = () => {
  const { userId } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-in-out border-b border-border/40",
        scrolled ? "bg-background/80 backdrop-blur-md py-2" : "bg-background py-4"
      )}
    >
      <Containers>
        <div className="flex items-center justify-between w-full">
          <LogoContainer />
          
          <nav className="hidden md:flex items-center gap-8">
            <NavigationRoutes isMobile={false} />
            
            {userId && (
              <>
                <NavLink
                  to={"/generate"}
                  className={({ isActive }) =>
                    cn(
                      "text-sm font-medium text-muted-foreground hover:text-foreground transition-colors tracking-wide uppercase",
                      isActive && "text-foreground font-bold border-b-2 border-primary"
                    )
                  }
                >
                  Dashboard
                </NavLink>
                <NavLink
                  to={"/profile"}
                  className={({ isActive }) =>
                    cn(
                      "text-sm font-medium text-muted-foreground hover:text-primary transition-colors tracking-wide uppercase",
                      isActive && "text-primary font-bold border-b-2 border-primary"
                    )
                  }
                >
                  Profile
                </NavLink>
              </>
            )}
          </nav>

          <div className="flex items-center gap-4">
            <ModeToggle />
            <ProfileContainer />
            <ToggleContainer />
          </div>
        </div>
      </Containers>
    </header>
  );
};

export default Header;
