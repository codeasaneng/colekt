import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Camera, Heart, MessageSquare, ShoppingCart, TrendingUp, Settings } from "lucide-react";
import { cn } from "@colekt/ui";

const navItems = [
  { href: "/dashboard", icon: Home, label: "Dashboard" },
  { href: "/collection", icon: LayoutGrid, label: "My Collection" },
  { href: "/scan", icon: Camera, label: "AI Scan" },
  { href: "/wants", icon: Heart, label: "Want List" },
  { href: "/matches", icon: MessageSquare, label: "Smart Matches" },
  { href: "/marketplace", icon: ShoppingCart, label: "Marketplace" },
  { href: "/prices", icon: TrendingUp, label: "Prices" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-border bg-surface transition-transform">
      <div className="flex h-full flex-col px-3 py-4">
        <div className="mb-8 px-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-display font-bold text-text-primary">
              Colekt
            </span>
          </Link>
        </div>
        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-text-secondary hover:bg-surfaceHover hover:text-text-primary"
                )}
              >
                <item.icon className={cn("mr-3 h-5 w-5", isActive ? "text-primary" : "text-text-tertiary")} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto">
          <Link
            href="/settings"
            className={cn(
              "flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              pathname.startsWith("/settings")
                ? "bg-primary/10 text-primary"
                : "text-text-secondary hover:bg-surfaceHover hover:text-text-primary"
            )}
          >
            <Settings className="mr-3 h-5 w-5 text-text-tertiary" />
            Settings
          </Link>
        </div>
      </div>
    </aside>
  );
}
