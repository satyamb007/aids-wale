import React, { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BookOpen, SearchX, UploadCloud } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PdfPreviewModal } from "@/components/notes/PdfPreviewModal";
import { ResourceCard } from "@/components/notes/ResourceCard";
import {
  ResourceFilters,
  type ResourceFilterState,
} from "@/components/notes/ResourceFilters";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { usePlatform } from "@/context/PlatformContext";
import { useResourceActions } from "@/hooks/useResourceActions";

export const NotesLibraryPage: React.FC = () => {
  const { resources, currentUser } = usePlatform();
  const [searchParams] = useSearchParams();
  const {
    previewResource,
    setPreviewResource,
    deleteTarget,
    setDeleteTarget,
    handleDownload,
    confirmDelete,
  } = useResourceActions();

  const [filters, setFilters] = useState<ResourceFilterState>(() => ({
    search: "",
    semester: searchParams.get("semester") ?? "all",
    subject: searchParams.get("subject") ?? "all",
    unit: "all",
    category: searchParams.get("category") ?? "all",
    academicYear: "all",
    sort: "newest",
  }));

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
      title="Notes Library"
      subtitle="AI & Data Science academic repository · Organized by Semester, Subject, Unit & Uploader"
      actions={
        <Button size="sm" asChild>
          <Link to="/upload">
            <UploadCloud className="h-4 w-4" />
            Upload PDF
          </Link>
        </Button>
      }
    >
      <div className="space-y-6">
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

