import React from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  BookOpen,
  ClipboardList,
  FolderUp,
  Layers,
  UploadCloud,
  User as UserIcon,
  Users,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PdfPreviewModal } from "@/components/notes/PdfPreviewModal";
import { ResourceCard } from "@/components/notes/ResourceCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePlatform } from "@/context/PlatformContext";
import { SEMESTERS, SUBJECTS_BY_SEMESTER } from "@/data/curriculum";
import { useResourceActions } from "@/hooks/useResourceActions";
import { formatDateTime, getInitials } from "@/lib/format";

export const StudentDashboardPage: React.FC = () => {
  const { currentUser, studentName, resources, approvedMembers, activities } =
    usePlatform();
  const { previewResource, setPreviewResource, handleDownload } =
    useResourceActions();

  const displayName = currentUser?.fullName ?? studentName ?? "Student";
  const firstName = displayName.trim().split(/\s+/)[0] || displayName;

  const myUploads = currentUser
    ? resources.filter((r) => r.uploadedById === currentUser.id)
    : [];
  const assignments = resources.filter((r) => r.category === "Assignments");
  const recentUploads = resources.slice(0, 3);
  const recentAssignments = assignments.slice(0, 3);
  const recentActivity = activities.slice(0, 5);

  return (
    <DashboardLayout
      title="Student Dashboard"
      subtitle={
        currentUser
          ? `${currentUser.branch} · ${currentUser.division} · ${currentUser.academicYear}`
          : "AI & Data Science · Semester 4 Notes & Resources"
      }
      actions={
        <Button size="sm" asChild>
          <Link to="/upload">
            <UploadCloud className="h-4 w-4" />
            <span className="hidden sm:inline">Upload Resource</span>
          </Link>
        </Button>
      }
    >
      {/* Welcome Banner */}
      <Card className="mb-6 border-[#262626] bg-gradient-to-br from-[#121212] via-[#101010] to-[#0B0F05]">
        <CardContent className="flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#B6FF00]/40 bg-[#B6FF00]/12 font-display text-lg font-bold text-[#B6FF00]">
              {getInitials(displayName)}
            </div>
            <div>
              <Badge className="mb-1.5 font-mono text-[10px] uppercase">
                {currentUser
                  ? `Verified Member · ${currentUser.studentId}`
                  : "AI & Data Science Student"}
              </Badge>
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Welcome back,{" "}
                <span className="text-[#B6FF00]">{firstName}!</span>
              </h2>
              <p className="mt-1 text-xs text-[#A1A1AA] sm:text-sm">
                {currentUser
                  ? `Signed in as ${currentUser.fullName} (${currentUser.division})`
                  : `Browsing as ${displayName}`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button variant="secondary" size="sm" asChild>
              <Link to="/notes">
                <BookOpen className="h-4 w-4" />
                Explore Notes
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link to="/profile">
                <UserIcon className="h-4 w-4" />
                My Profile
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
              <span>Available Resources</span>
              <BookOpen className="h-4 w-4 text-[#B6FF00]" />
            </div>
            <p className="mt-2 font-display text-3xl font-bold">
              {resources.length}
            </p>
            <p className="mt-1 text-[11px] text-[#71717A]">
              Notes, PYQs &amp; study files
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
              <span>Assignments</span>
              <ClipboardList className="h-4 w-4 text-[#B6FF00]" />
            </div>
            <p className="mt-2 font-display text-3xl font-bold">
              {assignments.length}
            </p>
            <p className="mt-1 text-[11px] text-[#71717A]">
              Subject-wise class assignments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
              <span>My Uploads</span>
              <FolderUp className="h-4 w-4 text-[#B6FF00]" />
            </div>
            <p className="mt-2 font-display text-3xl font-bold">
              {myUploads.length}
            </p>
            <p className="mt-1 text-[11px] text-[#71717A]">
              Attributed to {displayName}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
              <span>Approved Classmates</span>
              <Users className="h-4 w-4 text-[#B6FF00]" />
            </div>
            <p className="mt-2 font-display text-3xl font-bold">
              {approvedMembers.length}
            </p>
            <p className="mt-1 text-[11px] text-[#71717A]">
              Verified AI &amp; DS members
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Access & Subject Categories */}
      <div className="mb-8 grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Layers className="h-4 w-4 text-[#B6FF00]" />
              Semester &amp; Subject Shortcuts
            </CardTitle>
            <Link
              to="/subjects"
              className="text-xs font-medium text-[#B6FF00] hover:underline"
            >
              All Subjects
            </Link>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {SEMESTERS.map((sem) => {
                const count = resources.filter((r) => r.semester === sem).length;
                const subjectCount = (SUBJECTS_BY_SEMESTER[sem] ?? []).length;

                return (
                  <Link
                    key={sem}
                    to={`/notes?semester=${sem}`}
                    className="rounded-xl border border-[#262626] bg-[#101010] p-3 transition-all duration-200 hover:border-[#B6FF00]/45 hover:shadow-[0_0_20px_rgba(182,255,0,0.08)] active:scale-[0.98]"
                  >
                    <p className="font-mono text-xs font-semibold text-[#B6FF00]">
                      Semester {sem}
                    </p>
                    <p className="mt-1 text-xs text-white">
                      {count} {count === 1 ? "file" : "files"}
                    </p>
                    <p className="text-[11px] text-[#71717A]">
                      {subjectCount} subjects
                    </p>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="h-4 w-4 text-[#B6FF00]" />
              Community Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentActivity.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#A1A1AA]">
                No recent community activity recorded yet.
              </p>
            ) : (
              <ul className="space-y-3">
                {recentActivity.map((act) => (
                  <li
                    key={act.id}
                    className="rounded-xl border border-[#262626] bg-[#101010] p-3 text-xs"
                  >
                    <p className="text-[#E4E4E7]">{act.details}</p>
                    <p className="mt-1 font-mono text-[10px] text-[#71717A]">
                      {formatDateTime(act.timestamp)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Uploads */}
      <section className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold">Recent Uploads</h3>
          <Link
            to="/notes"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#B6FF00] hover:underline"
          >
            View Library <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentUploads.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No academic resources uploaded yet"
            description="Be the first verified classmate to contribute unit-wise lecture notes, PYQs, or practical files."
            action={
              <Button asChild>
                <Link to="/upload">Upload Notes</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {recentUploads.map((res) => (
              <ResourceCard
                key={res.id}
                resource={res}
                onPreview={setPreviewResource}
                onDownload={handleDownload}
              />
            ))}
          </div>
        )}
      </section>

      {/* Recent Assignments */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold">
            Recent Assignments
          </h3>
          <Link
            to="/assignments"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#B6FF00] hover:underline"
          >
            All Assignments <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentAssignments.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No assignments shared yet"
            description="Subject-wise class assignments uploaded by approved students will appear here."
            action={
              <Button variant="secondary" asChild>
                <Link to="/upload?category=Assignments">
                  Share an Assignment
                </Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {recentAssignments.map((res) => (
              <ResourceCard
                key={res.id}
                resource={res}
                onPreview={setPreviewResource}
                onDownload={handleDownload}
              />
            ))}
          </div>
        )}
      </section>

      <PdfPreviewModal
        resource={previewResource}
        open={Boolean(previewResource)}
        onOpenChange={(open) => !open && setPreviewResource(null)}
        onDownload={handleDownload}
      />
    </DashboardLayout>
  );
};

