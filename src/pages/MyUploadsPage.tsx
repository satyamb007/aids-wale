import React from "react";
import { Link } from "react-router-dom";
import { FolderUp, UploadCloud } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PdfPreviewModal } from "@/components/notes/PdfPreviewModal";
import { ResourceCard } from "@/components/notes/ResourceCard";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { usePlatform } from "@/context/PlatformContext";
import { useResourceActions } from "@/hooks/useResourceActions";

export const MyUploadsPage: React.FC = () => {
  const { currentUser, resources } = usePlatform();
  const {
    previewResource,
    setPreviewResource,
    deleteTarget,
    setDeleteTarget,
    handleDownload,
    confirmDelete,
  } = useResourceActions();

  if (!currentUser) return null;

  const myUploads = resources.filter(
    (r) => r.uploadedById === currentUser.id
  );

  return (
    <DashboardLayout
      title="My Uploads"
      subtitle={`Academic resources contributed by ${currentUser.fullName}`}
      actions={
        <Button size="sm" asChild>
          <Link to="/upload">
            <UploadCloud className="h-4 w-4" />
            Upload New
          </Link>
        </Button>
      }
    >
      {myUploads.length === 0 ? (
        <EmptyState
          icon={FolderUp}
          title="You have not uploaded any resources yet"
          description="Every PDF note, practical file, or assignment you upload will appear here with your verified student attribution."
          action={
            <Button asChild>
              <Link to="/upload">Upload Your First PDF</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {myUploads.map((item) => (
            <ResourceCard
              key={item.id}
              resource={item}
              onPreview={setPreviewResource}
              onDownload={handleDownload}
              canDelete
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <PdfPreviewModal
        resource={previewResource}
        open={Boolean(previewResource)}
        onOpenChange={(open) => !open && setPreviewResource(null)}
        onDownload={handleDownload}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Your Upload"
        description={`Remove "${deleteTarget?.title ?? ""}" from AIDS WALE?`}
        confirmLabel="Delete"
        destructive
        onConfirm={confirmDelete}
      />
    </DashboardLayout>
  );
};

