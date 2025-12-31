import { cn } from "@/lib/utils";
import { MainRoutes } from "@/lib/helper";
import { NavLink } from "react-router-dom";

interface NavigationRoutesProps {
  isMobile: boolean;
}

export default function NavigationRoutes({
  isMobile = false,
}: NavigationRoutesProps) {
  return (
    <ul
      className={cn(
        "flex items-center gap-6",
        isMobile && "items-start flex-col gap-8"
      )}
    >
      {MainRoutes.map((route) => (
        <NavLink
          key={route.href}
          to={route.href}
          className={({ isActive }) =>
            cn(
              "text-sm font-medium text-muted-foreground hover:text-foreground transition-colors tracking-wide uppercase",
              isActive && "text-foreground font-bold border-b-2 border-primary"
            )
          }
        >
          {route.label}
        </NavLink>
      ))}
    </ul>
  );
}
