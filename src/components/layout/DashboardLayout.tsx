import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FolderUp,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  UploadCloud,
  User as UserIcon,
  Users,
  X,
} from "lucide-react";
import { ConstellationGrid } from "@/components/constellation-grid";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Badge } from "@/components/ui/badge";
import { usePlatform } from "@/context/PlatformContext";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";

interface SidebarItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
}

const STUDENT_NAV: SidebarItem[] = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "Explore Notes", to: "/notes", icon: BookOpen },
  { label: "Subjects", to: "/subjects", icon: Layers },
  { label: "Assignments", to: "/assignments", icon: ClipboardList },
  { label: "Upload Resources", to: "/upload", icon: UploadCloud },
  { label: "My Uploads", to: "/my-uploads", icon: FolderUp },
  { label: "Community Members", to: "/community", icon: Users },
  { label: "My Profile", to: "/profile", icon: UserIcon },
];

interface DashboardLayoutProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  title,
  subtitle,
  actions,
  children,
}) => {
  const { currentUser, studentName, studentCode, logout } = usePlatform();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const displayName = currentUser?.fullName ?? studentName ?? "Student";
  const displaySub = currentUser
    ? `${currentUser.division} · ${currentUser.studentId}`
    : studentCode
      ? `AI & Data Science · ${studentCode}`
      : "AI & Data Science";

  const handleLogout = async () => {
    await logout();
    navigate(currentUser?.role === "admin" ? "/" : "/register");
  };

  const renderNavItems = (isMobile = false) => (
    <nav aria-label="Student sidebar" className="flex-1 space-y-1 px-2.5 py-4">
      {STUDENT_NAV.map((item) => {
        const Icon = item.icon;
        const active = location.pathname === item.to;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={() => isMobile && setMobileDrawerOpen(false)}
            title={collapsed && !isMobile ? item.label : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-[#B6FF00]/12 text-[#B6FF00] border border-[#B6FF00]/25"
                : "text-[#A1A1AA] border border-transparent hover:bg-white/5 hover:text-white",
              collapsed && !isMobile && "justify-center px-2"
            )}
          >
            <Icon className="h-4.5 w-4.5 shrink-0" />
            {(!collapsed || isMobile) && (
              <span className="truncate">{item.label}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="relative min-h-screen bg-[#050505] text-white">
      {/* Subtle low-intensity ambient ConstellationGrid behind dashboard */}
      <ConstellationGrid intensity={0.28} spacing={65} connectionDistance={75} />

      <div className="relative z-10 flex min-h-screen">
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={cn(
            "hidden shrink-0 flex-col border-r border-[#262626] bg-[#101010]/95 backdrop-blur-xl transition-all duration-200 lg:flex",
            collapsed ? "w-[74px]" : "w-64"
          )}
        >
          <div className="flex h-16 items-center justify-between border-b border-[#262626] px-4">
            <BrandLogo compact={collapsed} />
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="rounded-lg border border-[#262626] bg-[#121212] p-1.5 text-[#A1A1AA] hover:text-white cursor-pointer"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          </div>

          {renderNavItems(false)}

          {/* User Footer */}
          <div className="border-t border-[#262626] p-3">
            {!collapsed && (
              <div className="mb-3 flex items-center gap-2.5 rounded-xl border border-[#262626] bg-[#121212] p-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#B6FF00]/15 font-mono text-xs font-semibold text-[#B6FF00]">
                  {getInitials(displayName)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-white">
                    {displayName}
                  </p>
                  <p className="truncate font-mono text-[10px] text-[#A1A1AA]">
                    {displaySub}
                  </p>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[#A1A1AA] transition-colors hover:bg-red-500/10 hover:text-red-400 cursor-pointer",
                collapsed && "justify-center px-2"
              )}
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!collapsed && (
                <span>
                  {studentName && !currentUser ? "Change Name / Sign Out" : "Logout"}
                </span>
              )}
            </button>
          </div>
        </aside>

        {/* Mobile Drawer Overlay */}
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
              onClick={() => setMobileDrawerOpen(false)}
            />
            <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-[#262626] bg-[#101010]">
              <div className="flex h-16 items-center justify-between border-b border-[#262626] px-4">
                <BrandLogo />
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close sidebar"
                  className="rounded-lg p-1.5 text-[#A1A1AA] hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {renderNavItems(true)}
              <div className="border-t border-[#262626] p-3">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#A1A1AA] hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#262626] bg-[#050505]/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#262626] bg-[#121212] text-white lg:hidden cursor-pointer"
              >
                <Menu className="h-4.5 w-4.5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-lg font-semibold text-white sm:text-xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="hidden truncate text-xs text-[#A1A1AA] sm:block">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              {currentUser && (
                <Badge
                  variant="secondary"
                  className="hidden font-mono text-[10px] uppercase sm:inline-flex"
                >
                  {currentUser.branch}
                </Badge>
              )}
              {actions}
            </div>
          </header>

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};

