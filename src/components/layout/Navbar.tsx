import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogOut, Menu, ShieldCheck, X } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { usePlatform } from "@/context/PlatformContext";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  to: string;
  activeMatch?: (pathname: string, search: string) => boolean;
}

export const Navbar: React.FC = () => {
  const { currentUser, studentName, logout } = usePlatform();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isAdmin = currentUser?.role === "admin";
  const isApprovedStudent =
    (currentUser?.role === "student" && currentUser.status === "approved") ||
    Boolean(studentName);

  const publicLinks: NavItem[] = [
    { label: "Home", to: "/" },
    { label: "About", to: "/#about" },
    { label: "Explore", to: "/#resources-preview" },
  ];

  const studentLinks: NavItem[] = [
    { label: "Dashboard", to: "/dashboard" },
    { label: "Notes", to: "/notes" },
    { label: "Assignments", to: "/assignments" },
    { label: "Community", to: "/community" },
    { label: "Profile", to: "/profile" },
  ];

  const adminLinks: NavItem[] = [
    {
      label: "Admin Dashboard",
      to: "/admin",
      activeMatch: (p, s) => p === "/admin" && (!s || s === "?tab=overview"),
    },
    {
      label: "Student Visitors",
      to: "/admin?tab=visitors",
      activeMatch: (p, s) => p === "/admin" && s.includes("tab=visitors"),
    },
    {
      label: "Notes",
      to: "/admin?tab=notes",
      activeMatch: (p, s) => p === "/admin" && s.includes("tab=notes"),
    },
    {
      label: "Settings",
      to: "/admin?tab=settings",
      activeMatch: (p, s) => p === "/admin" && s.includes("tab=settings"),
    },
  ];

  const centerLinks: NavItem[] = isAdmin
    ? adminLinks
    : isApprovedStudent
      ? studentLinks
      : publicLinks;

  const handleLinkClick = (to: string) => {
    setMobileOpen(false);
    if (to.startsWith("/#")) {
      const id = to.slice(2);
      if (location.pathname !== "/") {
        navigate("/");
        window.setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        }, 120);
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#262626]/80 bg-[#050505]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {centerLinks.map((item) => {
            const isHash = item.to.startsWith("/#");
            const active = item.activeMatch
              ? item.activeMatch(location.pathname, location.search)
              : !isHash && location.pathname === item.to;

            if (isHash) {
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleLinkClick(item.to)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-[#A1A1AA] transition-colors hover:bg-white/5 hover:text-white cursor-pointer"
                >
                  {item.label}
                </button>
              );
            }

            return (
              <Link
                key={item.label}
                to={item.to}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#B6FF00]/10 text-[#B6FF00]"
                    : "text-[#A1A1AA] hover:bg-white/5 hover:text-white"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          {!currentUser && !studentName ? (
            <Button asChild>
              <Link to="/register">Explore Notes</Link>
            </Button>
          ) : (
            <>
              {isAdmin ? (
                <Badge className="font-mono text-[10px] uppercase tracking-wider">
                  <ShieldCheck className="h-3 w-3" />
                  Admin
                </Badge>
              ) : studentName && !currentUser ? (
                <Badge
                  variant="secondary"
                  className="font-mono text-[10px] text-[#B6FF00]"
                >
                  {studentName}
                </Badge>
              ) : null}
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-3.5 w-3.5" />
                {studentName && !currentUser ? "Change Name" : "Logout"}
              </Button>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#262626] bg-[#121212] text-white md:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#262626] bg-[#050505]/95 px-4 py-4 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-1">
            {centerLinks.map((item) => {
              const isHash = item.to.startsWith("/#");
              if (isHash) {
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleLinkClick(item.to)}
                    className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#A1A1AA] hover:bg-white/5 hover:text-white cursor-pointer"
                  >
                    {item.label}
                  </button>
                );
              }
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm font-medium",
                    location.pathname === item.to
                      ? "bg-[#B6FF00]/10 text-[#B6FF00]"
                      : "text-[#A1A1AA] hover:bg-white/5 hover:text-white"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-4 flex flex-col gap-2 border-t border-[#262626] pt-4">
            {!currentUser && !studentName ? (
              <Button asChild className="w-full">
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  Explore Notes
                </Link>
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={handleLogout}
                className="w-full"
              >
                <LogOut className="h-4 w-4" />
                {studentName && !currentUser ? "Change Name" : "Logout"}
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

