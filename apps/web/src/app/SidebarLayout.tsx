"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useAuth, supabase } from "@colekt/shared";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard, Layers, ShoppingBag, LogOut, Loader2,
  HeartHandshake, Sparkles, Heart, Sun, Moon, Menu, X,
} from "lucide-react";

/* ─── Theme Toggle ─────────────────────────────────────────── */
function ThemeToggle() {
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    // Read from DOM — this is already set by the inline script in layout.tsx
    const isDark = document.documentElement.classList.contains("dark");
    setDark(isDark);
  }, []);

  const toggle = useCallback(() => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }, [dark]);

  if (dark === null) return null; // Avoid flicker before hydration

  return (
    <button
      onClick={toggle}
      title={dark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      style={{
        width: 36, height: 36,
        display: "flex", alignItems: "center", justifyContent: "center",
        borderRadius: 10,
        border: "1px solid var(--border)",
        background: "var(--surfaceHover)",
        color: "var(--textSecondary)",
        cursor: "pointer",
        transition: "all 0.15s",
      }}
    >
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}

/* ─── Nav items ─────────────────────────────────────────────── */
const navItems = [
  { name: "Dashboard",     href: "/dashboard",   icon: LayoutDashboard },
  { name: "My Collection", href: "/collection",  icon: Layers },
  { name: "Marketplace",   href: "/marketplace", icon: ShoppingBag },
  { name: "Trades",        href: "/trades",      icon: HeartHandshake },
  { name: "Matches",       href: "/matches",     icon: Sparkles },
  { name: "Want List",     href: "/wants",       icon: Heart },
];

/* ─── Sidebar Nav ───────────────────────────────────────────── */
function SidebarNav({ pathname }: { pathname: string }) {
  return (
    <nav style={{ flex: 1, padding: "12px 8px", display: "flex", flexDirection: "column", gap: 2 }}>
      {navItems.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.name}
            href={item.href}
            style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "9px 12px", borderRadius: 10,
              fontSize: 14, fontWeight: isActive ? 600 : 500,
              textDecoration: "none",
              color: isActive ? "var(--primary)" : "var(--textSecondary)",
              background: isActive ? "color-mix(in srgb, var(--primary) 10%, transparent)" : "transparent",
              transition: "all 0.12s",
            }}
            onMouseEnter={(e) => {
              if (!isActive) {
                (e.currentTarget as HTMLElement).style.background = "var(--surfaceHover)";
                (e.currentTarget as HTMLElement).style.color = "var(--textPrimary)";
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive) {
                (e.currentTarget as HTMLElement).style.background = "transparent";
                (e.currentTarget as HTMLElement).style.color = "var(--textSecondary)";
              }
            }}
          >
            <item.icon size={16} />
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}

/* ─── Main Layout ───────────────────────────────────────────── */
export default function SidebarLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isClient, setIsClient] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => { setIsClient(true); }, []);
  useEffect(() => {
    if (!isLoading && !user && pathname !== "/login") router.replace("/login");
  }, [user, isLoading, pathname, router]);
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  if (!isClient || isLoading) {
    return (
      <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center", background: "var(--background)" }}>
        <Loader2 style={{ color: "var(--primary)" }} className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (pathname === "/login") return <main>{children}</main>;
  if (!user) return null;

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/login");
  };

  const avatarSeed = user.email ?? user.id;

  const sidebarContent = (
    <>
      {/* Logo */}
      <div style={{ padding: "20px 16px 16px", borderBottom: "1px solid var(--border)" }}>
        <Link href="/dashboard" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
          <div style={{
            width: 32, height: 32, borderRadius: 9,
            background: "var(--primary)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 2px 8px color-mix(in srgb, var(--primary) 40%, transparent)",
          }}>
            <span style={{ color: "white", fontWeight: 700, fontSize: 16 }}>C</span>
          </div>
          <span style={{
            fontFamily: "'Outfit', sans-serif",
            fontWeight: 700, fontSize: 20,
            color: "var(--primary)",
            letterSpacing: "-0.5px",
          }}>Colekt</span>
        </Link>
      </div>

      <SidebarNav pathname={pathname} />

      {/* User footer */}
      <div style={{ padding: 12, borderTop: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", marginBottom: 4 }}>
          <img
            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}`}
            alt="Avatar"
            style={{ width: 28, height: 28, borderRadius: "50%", background: "var(--surfaceHover)" }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: 12, fontWeight: 500, color: "var(--textPrimary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", margin: 0 }}>
              {user.email}
            </p>
          </div>
          <ThemeToggle />
        </div>
        <button
          onClick={handleSignOut}
          style={{
            width: "100%", display: "flex", alignItems: "center", gap: 8,
            padding: "8px 10px", borderRadius: 8, border: "none",
            background: "transparent", cursor: "pointer",
            color: "var(--statusError)", fontSize: 13, fontWeight: 500,
            transition: "background 0.12s",
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "color-mix(in srgb, var(--statusError) 10%, transparent)"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
        >
          <LogOut size={15} /> Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: "var(--background)" }}>
      {/* ── Desktop Sidebar ── */}
      <aside className="hidden md:flex" style={{
        width: 220, flexShrink: 0,
        borderRight: "1px solid var(--border)",
        background: "var(--surface)",
        flexDirection: "column",
      }}>
        {sidebarContent}
      </aside>

      {/* ── Mobile overlay ── */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{ position: "fixed", inset: 0, zIndex: 40, background: "rgba(0,0,0,0.4)" }}
          className="md:hidden"
        />
      )}

      {/* ── Mobile drawer ── */}
      <aside
        className="md:hidden"
        style={{
          position: "fixed", top: 0, left: 0, bottom: 0, zIndex: 50,
          width: 240,
          borderRight: "1px solid var(--border)",
          background: "var(--surface)",
          flexDirection: "column",
          display: "flex",
          transform: mobileOpen ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.2s ease",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px", borderBottom: "1px solid var(--border)" }}>
          <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 18, color: "var(--primary)" }}>Colekt</span>
          <button onClick={() => setMobileOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--textSecondary)" }}>
            <X size={20} />
          </button>
        </div>
        <SidebarNav pathname={pathname} />
      </aside>

      {/* ── Main content ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Mobile header */}
        <header className="md:hidden" style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "12px 16px",
          borderBottom: "1px solid var(--border)",
          background: "var(--surface)",
        }}>
          <button onClick={() => setMobileOpen(true)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--textSecondary)" }}>
            <Menu size={20} />
          </button>
          <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 18, color: "var(--primary)" }}>Colekt</span>
          <ThemeToggle />
        </header>

        <main style={{ flex: 1, overflowY: "auto" }}>
          <div style={{ maxWidth: 1200, margin: "0 auto", padding: "28px 24px" }}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
