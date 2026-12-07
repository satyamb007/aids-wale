import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList, SearchX, UploadCloud } from "lucide-react";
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

export const AssignmentsPage: React.FC = () => {
  const { resources, currentUser } = usePlatform();
  const {
    previewResource,
    setPreviewResource,
    deleteTarget,
    setDeleteTarget,
    handleDownload,
    confirmDelete,
  } = useResourceActions();

  const [filters, setFilters] = useState<ResourceFilterState>({
    search: "",
    semester: "all",
    subject: "all",
    unit: "all",
    category: "Assignments",
    academicYear: "all",
    sort: "newest",
  });

  const allAssignments = useMemo(
    () => resources.filter((r) => r.category === "Assignments"),
    [resources]
  );

  const filtered = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const list = allAssignments.filter((item) => {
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
      if (
        filters.academicYear !== "all" &&
        item.academicYear !== filters.academicYear
      ) {
        return false;
      }
      if (q) {
        const hay = `${item.title} ${item.subject} ${item.unit} ${item.uploadedByName} ${item.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (filters.sort === "alpha") return a.title.localeCompare(b.title);
      if (filters.sort === "oldest") {
        return (
          new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime()
        );
      }
      return (
        new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      );
    });
  }, [allAssignments, filters]);

  return (
    <DashboardLayout
      title="Assignments"
      subtitle="Subject-wise class assignments shared by verified AI & Data Science students"
      actions={
        <Button size="sm" asChild>
          <Link to="/upload?category=Assignments">
            <UploadCloud className="h-4 w-4" />
            Contribute Assignment
          </Link>
        </Button>
      }
    >
      <div className="space-y-6">
        <ResourceFilters
          filters={filters}
          onChange={setFilters}
          hideCategory
        />

        {allAssignments.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No assignments uploaded yet"
            description="Approved students can upload subject-wise assignment PDFs with full title, description, and verified attribution."
            action={
              <Button asChild>
                <Link to="/upload?category=Assignments">
                  Upload Assignment PDF
                </Link>
              </Button>
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No matching assignments"
            description="No assignments matched your current filters."
          />
        ) : (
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
        title="Delete Assignment"
        description={`Remove "${deleteTarget?.title ?? ""}" from Assignments?`}
        confirmLabel="Remove"
        destructive
        onConfirm={confirmDelete}
      />
    </DashboardLayout>
  );
};

