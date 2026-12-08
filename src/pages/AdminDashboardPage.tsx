import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Activity,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { PdfPreviewModal } from "@/components/notes/PdfPreviewModal";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { usePlatform } from "@/context/PlatformContext";
import { SEMESTERS } from "@/data/curriculum";
import { useResourceActions } from "@/hooks/useResourceActions";
import { formatBytes, formatDateTime, formatDisplayDate, getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { MembershipStatus, User } from "@/types";

type AdminTab =
  | "overview"
  | "pending"
  | "approved"
  | "rejected"
  | "notes"
  | "assignments"
  | "members"
  | "activity"
  | "settings";

const ADMIN_TABS: Array<{
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "pending", label: "Pending Requests", icon: Clock },
  { id: "approved", label: "Approved Members", icon: UserCheck },
  { id: "rejected", label: "Rejected Applications", icon: UserX },
  { id: "notes", label: "Notes Management", icon: BookOpen },
  { id: "assignments", label: "Assignments Management", icon: ClipboardList },
  { id: "members", label: "Member Management", icon: Users },
  { id: "activity", label: "Activity Monitoring", icon: Activity },
  { id: "settings", label: "Settings", icon: Settings },
];

function StatusBadge({ status }: { status: MembershipStatus }) {
  const styles: Record<MembershipStatus, string> = {
    approved: "border-[#B6FF00]/40 bg-[#B6FF00]/12 text-[#B6FF00]",
    pending: "border-amber-500/40 bg-amber-500/12 text-amber-300",
    rejected: "border-red-500/40 bg-red-500/12 text-red-300",
    suspended: "border-orange-500/40 bg-orange-500/12 text-orange-300",
  };
  return (
    <Badge
      variant="secondary"
      className={cn("font-mono text-[10px] uppercase", styles[status])}
    >
      {status}
    </Badge>
  );
}

export const AdminDashboardPage: React.FC = () => {
  const {
    currentUser,
    students,
    pendingRequests,
    approvedMembers,
    rejectedUsers,
    suspendedUsers,
    resources,
    activities,
    settings,
    reviewMembership,
    updateSettings,
    refreshWorkspaceData,
    logout,
  } = usePlatform();

  const {
    previewResource,
    setPreviewResource,
    deleteTarget,
    setDeleteTarget,
    handleDownload,
    confirmDelete,
  } = useResourceActions();

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const tabParam = searchParams.get("tab") as AdminTab | null;
  const activeTab: AdminTab = ADMIN_TABS.some((t) => t.id === tabParam)
    ? (tabParam as AdminTab)
    : "overview";

  const [mobileOpen, setMobileOpen] = useState(false);
  const [inspectStudent, setInspectStudent] = useState<User | null>(null);

  // Member filters
  const [memberSearch, setMemberSearch] = useState("");
  const [memberStatusFilter, setMemberStatusFilter] = useState<string>("all");

  // Resource filters
  const [resourceSearch, setResourceSearch] = useState("");
  const [resourceSemester, setResourceSemester] = useState("all");

  // Settings draft state (kept synced with live DB settings after async load/refresh)
  const [maxUploadMb, setMaxUploadMb] = useState(String(settings.maxUploadSizeMb));
  const [registrationOpen, setRegistrationOpen] = useState(
    settings.registrationOpen
  );

  useEffect(() => {
    setMaxUploadMb(String(settings.maxUploadSizeMb));
    setRegistrationOpen(settings.registrationOpen);
  }, [settings.maxUploadSizeMb, settings.registrationOpen]);

  const selectTab = (tab: AdminTab) => {
    setSearchParams({ tab });
    setMobileOpen(false);
  };

  const notesList = useMemo(
    () => resources.filter((r) => r.category !== "Assignments"),
    [resources]
  );
  const assignmentsList = useMemo(
    () => resources.filter((r) => r.category === "Assignments"),
    [resources]
  );

  const filteredStudents = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    return students.filter((s) => {
      if (memberStatusFilter !== "all" && s.status !== memberStatusFilter) {
        return false;
      }
      if (q) {
        const hay = `${s.fullName} ${s.email} ${s.studentId} ${s.division} ${s.academicYear}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [memberSearch, memberStatusFilter, students]);

  const filterResourcePool = (pool: typeof resources) => {
    const q = resourceSearch.trim().toLowerCase();
    return pool.filter((r) => {
      if (resourceSemester !== "all" && String(r.semester) !== resourceSemester) {
        return false;
      }
      if (q) {
        const hay = `${r.title} ${r.subject} ${r.uploadedByName} ${r.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedMb = Math.max(1, Math.min(50, Number(maxUploadMb) || 15));
    await updateSettings({
      ...settings,
      registrationOpen,
      maxUploadSizeMb: parsedMb,
    });
  };

  const renderStudentCards = (list: User[], emptyTitle: string, emptyDesc: string) => {
    if (list.length === 0) {
      return <EmptyState icon={Users} title={emptyTitle} description={emptyDesc} />;
    }

    return (
      <div className="space-y-3">
        {list.map((student) => (
          <Card key={student.id} className="bg-[#121212]">
            <CardContent className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center">
              <div className="flex min-w-0 items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#262626] bg-[#101010] font-mono text-xs font-semibold text-[#B6FF00]">
                  {getInitials(student.fullName)}
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-semibold text-white">
                      {student.fullName}
                    </h3>
                    <StatusBadge status={student.status} />
                  </div>
                  <p className="truncate text-xs text-[#A1A1AA]">
                    {student.email} ·{" "}
                    <span className="font-mono text-white">
                      {student.studentId}
                    </span>
                  </p>
                  <p className="font-mono text-[11px] text-[#71717A]">
                    {student.branch} · {student.division} ·{" "}
                    {student.academicYear} · Registered{" "}
                    {formatDisplayDate(student.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => setInspectStudent(student)}
                >
                  <Eye className="h-3.5 w-3.5" />
                  View Application
                </Button>

                {student.status === "pending" && (
                  <>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => reviewMembership(student.id, "approved")}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      onClick={() => reviewMembership(student.id, "rejected")}
                    >
                      <UserX className="h-3.5 w-3.5" />
                      Reject
                    </Button>
                  </>
                )}

                {student.status === "approved" && (
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => reviewMembership(student.id, "suspended")}
                  >
                    Suspend Member
                  </Button>
                )}

                {(student.status === "rejected" ||
                  student.status === "suspended") && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => reviewMembership(student.id, "approved")}
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    Reactivate / Approve
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  const renderResourceModeration = (
    pool: typeof resources,
    emptyTitle: string,
    emptyDesc: string
  ) => {
    const filtered = filterResourcePool(pool);
    return (
      <div className="space-y-4">
        <div className="grid gap-3 rounded-2xl border border-[#262626] bg-[#121212] p-4 sm:grid-cols-12">
          <div className="relative sm:col-span-8">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
            <Input
              value={resourceSearch}
              onChange={(e) => setResourceSearch(e.target.value)}
              placeholder="Search by document title, subject, or uploader..."
              className="pl-9"
            />
          </div>
          <div className="sm:col-span-4">
            <Select
              value={resourceSemester}
              onChange={(e) => setResourceSemester(e.target.value)}
            >
              <option value="all" className="bg-[#121212]">
                All Semesters
              </option>
              {SEMESTERS.map((s) => (
                <option key={s} value={String(s)} className="bg-[#121212]">
                  Semester {s}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={FileText} title={emptyTitle} description={emptyDesc} />
        ) : (
          <div className="space-y-3">
            {filtered.map((res) => (
              <Card key={res.id}>
                <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className="font-mono text-[10px]">
                        Sem {res.semester} · {res.category}
                      </Badge>
                      <span className="font-mono text-[11px] text-[#A1A1AA]">
                        {formatBytes(res.fileSizeBytes)}
                      </span>
                    </div>
                    <h4 className="font-display text-base font-semibold text-white">
                      {res.title}
                    </h4>
                    <p className="text-xs text-[#A1A1AA]">
                      {res.subject} · {res.unit} · Uploaded by{" "}
                      <strong className="text-white">{res.uploadedByName}</strong>{" "}
                      on {formatDisplayDate(res.uploadedAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setPreviewResource(res)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setDeleteTarget(res)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  };

  const sidebarContent = (
    <>
      <div className="flex h-16 items-center justify-between border-b border-[#262626] px-4">
        <BrandLogo to="/admin" />
        <Badge className="font-mono text-[10px] uppercase">Admin</Badge>
      </div>
      <nav aria-label="Admin navigation" className="flex-1 space-y-1 p-3">
        {ADMIN_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          const countBadge =
            tab.id === "pending" && pendingRequests.length > 0
              ? pendingRequests.length
              : null;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => selectTab(tab.id)}
              className={cn(
                "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer",
                active
                  ? "border border-[#B6FF00]/25 bg-[#B6FF00]/12 text-[#B6FF00]"
                  : "border border-transparent text-[#A1A1AA] hover:bg-white/5 hover:text-white"
              )}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </span>
              {countBadge !== null && (
                <span className="rounded-full bg-[#B6FF00] px-2 py-0.5 font-mono text-[10px] font-bold text-[#050505]">
                  {countBadge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
      <div className="border-t border-[#262626] p-3">
        <button
          type="button"
          onClick={() => {
            logout();
            navigate("/");
          }}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[#A1A1AA] hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-68 shrink-0 flex-col border-r border-[#262626] bg-[#101010] lg:flex">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-[#262626] bg-[#101010]">
              <button
                type="button"
                aria-label="Close admin sidebar"
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-4 rounded-lg p-1.5 text-[#A1A1AA] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Main Panel */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#262626] bg-[#050505]/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open admin menu"
                onClick={() => setMobileOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#262626] bg-[#121212] text-white lg:hidden cursor-pointer"
              >
                <Menu className="h-4.5 w-4.5" />
              </button>
              <div>
                <h1 className="font-display text-lg font-semibold sm:text-xl">
                  {ADMIN_TABS.find((t) => t.id === activeTab)?.label}
                </h1>
                <p className="hidden text-xs text-[#A1A1AA] sm:block">
                  AIDS WALE Administrator Control Center · Signed in as{" "}
                  {currentUser?.fullName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => void refreshWorkspaceData()}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Refresh</span>
              </Button>
              <Badge className="font-mono text-[10px] uppercase">
                <ShieldCheck className="h-3 w-3" />
                Admin Authority
              </Badge>
            </div>
          </header>

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <Card>
                    <CardContent className="p-5">
                      <p className="text-xs text-[#A1A1AA]">
                        Pending Requests
                      </p>
                      <p className="mt-2 font-display text-3xl font-bold text-[#B6FF00]">
                        {pendingRequests.length}
                      </p>
                      <p className="mt-1 text-[11px] text-[#71717A]">
                        Awaiting admin review
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-5">
                      <p className="text-xs text-[#A1A1AA]">
                        Approved Members
                      </p>
                      <p className="mt-2 font-display text-3xl font-bold">
                        {approvedMembers.length}
                      </p>
                      <p className="mt-1 text-[11px] text-[#71717A]">
                        Active verified classmates
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-5">
                      <p className="text-xs text-[#A1A1AA]">
                        Rejected / Suspended
                      </p>
                      <p className="mt-2 font-display text-3xl font-bold">
                        {rejectedUsers.length + suspendedUsers.length}
                      </p>
                      <p className="mt-1 text-[11px] text-[#71717A]">
                        Restricted accounts
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-5">
                      <p className="text-xs text-[#A1A1AA]">
                        Total Academic Files
                      </p>
                      <p className="mt-2 font-display text-3xl font-bold">
                        {resources.length}
                      </p>
                      <p className="mt-1 text-[11px] text-[#71717A]">
                        {notesList.length} notes · {assignmentsList.length}{" "}
                        assignments
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-semibold">
                      Latest Pending Membership Requests
                    </h2>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => selectTab("pending")}
                    >
                      Review All
                    </Button>
                  </div>
                  {renderStudentCards(
                    pendingRequests.slice(0, 3),
                    "No pending membership requests",
                    "New student applications submitted through the registration page will appear here for your approval."
                  )}
                </div>
              </div>
            )}

            {activeTab === "pending" &&
              renderStudentCards(
                pendingRequests,
                "No pending requests",
                "All submitted student membership applications have been reviewed."
              )}

            {activeTab === "approved" &&
              renderStudentCards(
                approvedMembers,
                "No approved members yet",
                "Approve pending student applications to grant access to the private community."
              )}

            {activeTab === "rejected" &&
              renderStudentCards(
                rejectedUsers,
                "No rejected applications",
                "Rejected applications appear here and remain blocked from private resources."
              )}

            {activeTab === "notes" &&
              renderResourceModeration(
                notesList,
                "No notes uploaded yet",
                "Uploaded lecture notes, PDF notes, question banks, practicals, and PYQs will appear here."
              )}

            {activeTab === "assignments" &&
              renderResourceModeration(
                assignmentsList,
                "No assignments uploaded yet",
                "Assignments shared by approved classmates will appear here for review."
              )}

            {activeTab === "members" && (
              <div className="space-y-4">
                <div className="grid gap-3 rounded-2xl border border-[#262626] bg-[#121212] p-4 sm:grid-cols-12">
                  <div className="relative sm:col-span-8">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
                    <Input
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                      placeholder="Search students by name, email, PRN, or division..."
                      className="pl-9"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <Select
                      value={memberStatusFilter}
                      onChange={(e) => setMemberStatusFilter(e.target.value)}
                    >
                      <option value="all" className="bg-[#121212]">
                        All Statuses ({students.length})
                      </option>
                      <option value="pending" className="bg-[#121212]">
                        Pending ({pendingRequests.length})
                      </option>
                      <option value="approved" className="bg-[#121212]">
                        Approved ({approvedMembers.length})
                      </option>
                      <option value="rejected" className="bg-[#121212]">
                        Rejected ({rejectedUsers.length})
                      </option>
                      <option value="suspended" className="bg-[#121212]">
                        Suspended ({suspendedUsers.length})
                      </option>
                    </Select>
                  </div>
                </div>

                {renderStudentCards(
                  filteredStudents,
                  "No student records found",
                  "No registered students match the current search or status filter."
                )}
              </div>
            )}

            {activeTab === "activity" && (
              <div className="space-y-3">
                {activities.length === 0 ? (
                  <EmptyState
                    icon={Activity}
                    title="No activity logged yet"
                    description="Registrations, approvals, rejections, uploads, and moderation events will be tracked here."
                  />
                ) : (
                  activities.map((event) => (
                    <Card key={event.id}>
                      <CardContent className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-center">
                        <div>
                          <Badge
                            variant="secondary"
                            className="mb-1.5 font-mono text-[10px] uppercase"
                          >
                            {event.type.replace(/_/g, " ")}
                          </Badge>
                          <p className="text-sm text-white">{event.details}</p>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] text-[#71717A]">
                          {formatDateTime(event.timestamp)}
                        </span>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            )}

            {activeTab === "settings" && (
              <div className="grid gap-6 lg:grid-cols-12">
                <Card className="lg:col-span-7">
                  <CardHeader className="border-b border-[#262626] pb-4">
                    <CardTitle className="text-base">
                      Community Rules &amp; Upload Controls
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <form onSubmit={handleSaveSettings} className="space-y-4">
                      <label className="flex items-center justify-between gap-4 rounded-xl border border-[#262626] bg-[#101010] p-4 cursor-pointer">
                        <div>
                          <p className="text-sm font-medium text-white">
                            Accept New Student Applications
                          </p>
                          <p className="text-xs text-[#A1A1AA]">
                            Allow classmates to submit applications via /register
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={registrationOpen}
                          onChange={(e) => setRegistrationOpen(e.target.checked)}
                          className="h-4 w-4 accent-[#B6FF00]"
                        />
                      </label>

                      <div className="space-y-1.5">
                        <Label htmlFor="set-max-mb">
                          Maximum PDF Upload Size (MB) — Active: {settings.maxUploadSizeMb} MB
                        </Label>
                        <Input
                          id="set-max-mb"
                          type="number"
                          min={1}
                          max={50}
                          value={maxUploadMb}
                          onChange={(e) => setMaxUploadMb(e.target.value)}
                        />
                        <p className="text-[11px] text-[#71717A]">
                          Syncs with the private <code className="text-[#A1A1AA]">academic-resources</code> bucket limit (up to 50 MB on Supabase Free tier; check Dashboard → Storage → Settings if capped lower).
                        </p>
                      </div>

                      <Button type="submit">Save Configuration</Button>
                    </form>
                  </CardContent>
                </Card>

                <Card className="lg:col-span-5">
                  <CardHeader className="border-b border-[#262626] pb-4">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <ShieldAlert className="h-4.5 w-4.5 text-[#B6FF00]" />
                      Supabase Security Status
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 p-6 text-xs leading-relaxed text-[#A1A1AA]">
                    <p>
                      Authentication, membership status, and role permissions are
                      enforced server-side via Supabase Auth, PostgreSQL Row
                      Level Security (RLS), and private Storage bucket policies.
                    </p>
                    <p className="font-mono text-[11px] text-[#B6FF00]">
                      RLS &amp; Privilege Escalation Guards Active
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Inspect Full Application Modal */}
      <Dialog
        open={Boolean(inspectStudent)}
        onOpenChange={(open) => !open && setInspectStudent(null)}
      >
        <DialogContent className="max-w-lg">
          {inspectStudent && (
            <>
              <DialogHeader>
                <div className="mb-2">
                  <StatusBadge status={inspectStudent.status} />
                </div>
                <DialogTitle>{inspectStudent.fullName}</DialogTitle>
                <DialogDescription>{inspectStudent.email}</DialogDescription>
              </DialogHeader>

              <div className="mt-4 grid gap-3 rounded-xl border border-[#262626] bg-[#101010] p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-[#71717A]">Student ID / PRN</span>
                  <p className="mt-0.5 font-mono text-white">
                    {inspectStudent.studentId}
                  </p>
                </div>
                <div>
                  <span className="text-[#71717A]">Branch</span>
                  <p className="mt-0.5 text-white">{inspectStudent.branch}</p>
                </div>
                <div>
                  <span className="text-[#71717A]">Class / Division</span>
                  <p className="mt-0.5 text-white">{inspectStudent.division}</p>
                </div>
                <div>
                  <span className="text-[#71717A]">Academic Year</span>
                  <p className="mt-0.5 text-white">
                    {inspectStudent.academicYear}
                  </p>
                </div>
                <div>
                  <span className="text-[#71717A]">Registration Date</span>
                  <p className="mt-0.5 text-white">
                    {formatDateTime(inspectStudent.createdAt)}
                  </p>
                </div>
                <div>
                  <span className="text-[#71717A]">Approval Status</span>
                  <p className="mt-0.5 capitalize text-white">
                    {inspectStudent.status}
                  </p>
                </div>
              </div>

              <DialogFooter>
                {inspectStudent.status === "pending" && (
                  <>
                    <Button
                      variant="destructive"
                      onClick={() => {
                        reviewMembership(inspectStudent.id, "rejected");
                        setInspectStudent(null);
                      }}
                    >
                      Reject
                    </Button>
                    <Button
                      onClick={() => {
                        reviewMembership(inspectStudent.id, "approved");
                        setInspectStudent(null);
                      }}
                    >
                      Approve Membership
                    </Button>
                  </>
                )}
                {inspectStudent.status !== "pending" && (
                  <Button
                    variant="secondary"
                    onClick={() => setInspectStudent(null)}
                  >
                    Close
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <PdfPreviewModal
        resource={previewResource}
        open={Boolean(previewResource)}
        onOpenChange={(open) => !open && setPreviewResource(null)}
        onDownload={handleDownload}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Remove Resource"
        description={`Remove "${deleteTarget?.title ?? ""}" uploaded by ${deleteTarget?.uploadedByName ?? ""}?`}
        confirmLabel="Remove Resource"
        destructive
        onConfirm={confirmDelete}
      />
    </div>
  );
};

