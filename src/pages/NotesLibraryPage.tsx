import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, SearchX, UploadCloud } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PdfPreviewModal } from "@/components/notes/PdfPreviewModal";
import { ResourceCard } from "@/components/notes/ResourceCard";
import {
  ResourceFilters,
  type ResourceFilterState,
} from "@/components/notes/ResourceFilters";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePlatform } from "@/context/PlatformContext";
import { SEMESTERS, SUBJECTS_BY_SEMESTER } from "@/data/curriculum";
import { useResourceActions } from "@/hooks/useResourceActions";
import { cn } from "@/lib/utils";

export const NotesLibraryPage: React.FC = () => {
  const { resources, currentUser } = usePlatform();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    previewResource,
    setPreviewResource,
    deleteTarget,
    setDeleteTarget,
    handleDownload,
    confirmDelete,
  } = useResourceActions();

  const initialSemParam = searchParams.get("semester");
  const defaultSem =
    initialSemParam &&
    SEMESTERS.includes(Number(initialSemParam) as (typeof SEMESTERS)[number])
      ? initialSemParam
      : "4";

  const [filters, setFilters] = useState<ResourceFilterState>(() => ({
    search: "",
    semester: defaultSem,
    subject: searchParams.get("subject") ?? "all",
    unit: "all",
    category: searchParams.get("category") ?? "all",
    academicYear: "all",
    sort: "newest",
  }));

  useEffect(() => {
    const semParam = searchParams.get("semester");
    const validSem =
      semParam &&
      SEMESTERS.includes(Number(semParam) as (typeof SEMESTERS)[number])
        ? semParam
        : "4";
    const subParam = searchParams.get("subject") ?? "all";
    const catParam = searchParams.get("category") ?? "all";
    setFilters((prev) => ({
      ...prev,
      semester: validSem,
      subject: subParam,
      category: catParam,
    }));
  }, [searchParams]);

  const selectedSemesterNum = Number(filters.semester) || 4;
  const currentSemesterSubjects =
    SUBJECTS_BY_SEMESTER[selectedSemesterNum] ?? [];
  const activeSubject = filters.subject !== "all" ? filters.subject : null;

  const filtered = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const list = resources.filter((item) => {
      if (
        filters.semester !== "all" &&
        String(item.semester) !== filters.semester
      ) {
        return false;
      }
      if (filters.subject !== "all" && item.subject !== filters.subject) {
        return false;
      }
      if (filters.unit !== "all" && item.unit !== filters.unit) {
        return false;
      }
      if (filters.category !== "all" && item.category !== filters.category) {
        return false;
      }
      if (
        filters.academicYear !== "all" &&
        item.academicYear !== filters.academicYear
      ) {
        return false;
      }
      if (q) {
        const hay = `${item.title} ${item.subject} ${item.unit} ${item.category} ${item.uploadedByName} ${item.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (filters.sort === "alpha") {
        return a.title.localeCompare(b.title);
      }
      if (filters.sort === "oldest") {
        return (
          new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime()
        );
      }
      return (
        new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      );
    });
  }, [filters, resources]);

  return (
    <DashboardLayout
      title={activeSubject ? `${activeSubject} — Notes` : "Explore Notes"}
      subtitle={`AI & Data Science · Semester ${selectedSemesterNum} Academic Repository`}
      actions={
        <Button size="sm" asChild>
          <Link to="/upload">
            <UploadCloud className="h-4 w-4" />
            Upload PDF
          </Link>
        </Button>
      }
    >
      <div className="animate-page-enter space-y-6">
        {/* Semesters 4–8 Tabs (Semester 4 selected by default) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {SEMESTERS.map((sem) => {
              const active = selectedSemesterNum === sem;
              const semCount = resources.filter((r) => r.semester === sem).length;
              return (
                <button
                  key={sem}
                  type="button"
                  onClick={() =>
                    setSearchParams({ semester: String(sem) })
                  }
                  className={cn(
                    "rounded-xl border px-4 py-2 text-xs font-medium transition-all duration-200 active:scale-[0.98] cursor-pointer",
                    active
                      ? "border-[#B6FF00] bg-[#B6FF00] text-[#050505] font-semibold shadow-[0_0_20px_rgba(182,255,0,0.2)]"
                      : "border-[#262626] bg-[#121212] text-[#A1A1AA] hover:border-[#B6FF00]/45 hover:text-white"
                  )}
                >
                  Semester {sem}{" "}
                  <span className="ml-1 opacity-75">({semCount})</span>
                </button>
              );
            })}
          </div>

          {activeSubject && (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() =>
                setSearchParams({ semester: String(selectedSemesterNum) })
              }
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Semester {selectedSemesterNum} Subjects
            </Button>
          )}
        </div>

        {/* Semester Overview Card (links to Subjects Directory) + Subject Cards */}
        {!activeSubject && (
          <div className="space-y-4">
            <Card
              role="button"
              tabIndex={0}
              onClick={() =>
                navigate(`/subjects?semester=${selectedSemesterNum}`)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  navigate(`/subjects?semester=${selectedSemesterNum}`);
                }
              }}
              className="group cursor-pointer bg-[#121212]/95 transition-all duration-200 hover:border-[#B6FF00]/50 hover:shadow-[0_0_28px_rgba(182,255,0,0.1)] active:scale-[0.995]"
            >
              <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2.5">
                    <Badge className="font-mono text-[10px]">
                      SEMESTER {selectedSemesterNum}
                    </Badge>
                    <span className="font-mono text-[11px] text-[#A1A1AA]">
                      {currentSemesterSubjects.length} subjects
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm text-[#E4E4E7]">
                    {currentSemesterSubjects.map((s) => s.name).join(" · ")}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#B6FF00] transition-transform group-hover:translate-x-0.5">
                  Open Subjects Directory <ArrowRight className="h-4 w-4" />
                </span>
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {currentSemesterSubjects.map((sub) => {
                const subjectCount = resources.filter(
                  (r) =>
                    r.semester === selectedSemesterNum &&
                    r.subject === sub.name
                ).length;
                return (
                  <Card
                    key={sub.code}
                    className="group transition-all duration-200 hover:border-[#B6FF00]/45 hover:shadow-[0_0_24px_rgba(182,255,0,0.08)] active:scale-[0.99]"
                  >
                    <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
                      <div>
                        <Badge
                          variant="secondary"
                          className="mb-2 font-mono text-[10px]"
                        >
                          {sub.code} · Semester {selectedSemesterNum}
                        </Badge>
                        <CardTitle className="text-lg transition-colors group-hover:text-[#B6FF00]">
                          {sub.name}
                        </CardTitle>
                      </div>
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#262626] bg-[#101010] text-[#B6FF00] transition-colors group-hover:border-[#B6FF00]/40">
                        <BookOpen className="h-4.5 w-4.5" />
                      </div>
                    </CardHeader>
                    <CardContent className="flex items-center justify-between border-t border-[#262626] pt-4 text-xs">
                      <span className="text-[#A1A1AA]">
                        <strong className="text-white">{subjectCount}</strong>{" "}
                        uploaded {subjectCount === 1 ? "resource" : "resources"}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSearchParams({
                            semester: String(selectedSemesterNum),
                            subject: sub.name,
                          })
                        }
                        className="inline-flex items-center gap-1 font-medium text-[#B6FF00] hover:underline cursor-pointer"
                      >
                        Open Notes <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        <ResourceFilters filters={filters} onChange={setFilters} />

        {resources.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="The Notes Library is empty"
            description="No academic documents have been uploaded yet. Approved students can publish PDF notes, question banks, practical files, and previous year papers."
            action={
              <Button asChild>
                <Link to="/upload">Upload First Document</Link>
              </Button>
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No matching resources found"
            description="Try clearing your search query or adjusting the semester, subject, unit, or category filters."
          />
        ) : (
          <>
            <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
              <span>
                Showing <strong className="text-white">{filtered.length}</strong>{" "}
                of {resources.length} resources
              </span>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((item) => (
                <ResourceCard
                  key={item.id}
                  resource={item}
                  onPreview={setPreviewResource}
                  onDownload={handleDownload}
                  canDelete={
                    currentUser?.role === "admin" ||
                    currentUser?.id === item.uploadedById
                  }
                  onDelete={setDeleteTarget}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <PdfPreviewModal
        resource={previewResource}
        open={Boolean(previewResource)}
        onOpenChange={(open) => !open && setPreviewResource(null)}
        onDownload={handleDownload}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Uploaded Resource"
        description={`Are you sure you want to remove "${deleteTarget?.title ?? ""}" from the library? This action cannot be undone.`}
        confirmLabel="Remove Resource"
        destructive
        onConfirm={confirmDelete}
      />
    </DashboardLayout>
  );
};
