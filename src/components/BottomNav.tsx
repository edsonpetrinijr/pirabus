"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Grid, List, MapPin } from "lucide-react";

const navItems = [
  { href: "/", icon: Grid, label: "Home" },
  { href: "/routes", icon: List, label: "Linhas" },
  { href: "/planner", icon: MapPin, label: "Planejar" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 h-12 bg-[#1e293b] border-t border-[rgba(255,255,255,0.08)]">
      <div className="max-w-lg mx-auto h-full flex items-center justify-around">
        {navItems.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center justify-center gap-0.5 px-6 py-1 transition-colors ${
                isActive ? "text-[#3b82f6]" : "text-[#94a3b8] hover:text-[#f1f5f9]"
              }`}
            >
              <Icon className="w-5 h-5" />
              {isActive && <span className="text-[10px] font-medium">{label}</span>}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
