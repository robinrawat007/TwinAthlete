"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

export function MobileBottomNav() {
  const pathname = usePathname();

  const links = [
    { label: "Home", href: "/", icon: "🏠" },
    { label: "Discover", href: "/discover", icon: "🔍" },
    { label: "Sphere", href: "#", icon: "🌐" },
    { label: "Profile", href: "/profile", icon: "👤" },
  ];

  return (
    <nav className="fixed bottom-6 left-6 right-6 z-50 flex h-20 items-center justify-around rounded-[2rem] hyper-glass px-6 shadow-[0_20px_40px_rgba(0,0,0,0.5)] lg:hidden">
      {links.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={[
              "relative flex flex-col items-center gap-1 transition-all duration-300",
              active ? "scale-110 text-white" : "text-text-secondary opacity-60",
            ].join(" ")}
          >
            {active && (
              <motion.div
                layoutId="mobile-nav-indicator"
                className="absolute -top-3 h-1 w-6 rounded-full bg-brand shadow-[0_0_10px_rgba(14,165,233,1)]"
              />
            )}
            <span className="text-2xl">{link.icon}</span>
          </Link>
        );
      })}
    </nav>
  );
}
