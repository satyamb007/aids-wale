import { useState } from "react";
import { usePlatform } from "@/context/PlatformContext";
import { supabaseDataService } from "@/services/supabaseDataService";
import type { AcademicResource } from "@/types";

export function useResourceActions() {
  const { deleteResource, pushToast } = usePlatform();
  const [previewResource, setPreviewResource] =
    useState<AcademicResource | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AcademicResource | null>(
    null
  );

  const resolveSignedUrl = async (
    resource: AcademicResource
  ): Promise<string | null> => {
    if (resource.fileUrl) return resource.fileUrl;
    if (resource.filePath) {
      return supabaseDataService.getSignedResourceUrl(resource.filePath);
    }
    return null;
  };

  const openPreview = async (resource: AcademicResource) => {
    const signedUrl = await resolveSignedUrl(resource);
    if (!signedUrl) {
      pushToast({
        title: "Preview Unavailable",
        description: "Unable to generate a secure signed preview URL.",
        variant: "error",
      });
      return;
    }
    setPreviewResource({ ...resource, fileUrl: signedUrl });
  };

  const handleDownload = async (resource: AcademicResource) => {
    const filename = resource.fileName || `${resource.title}.pdf`;

    if (resource.filePath) {
      const { blob, error } = await supabaseDataService.downloadResourceBlob(
        resource.filePath
      );
      if (!blob) {
        pushToast({
          title: "Download Failed",
          description:
            error ?? "Unable to download this PDF from private storage.",
          variant: "error",
        });
        return;
      }

      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);

      pushToast({
        title: "Download Started",
        description: filename,
        variant: "success",
      });
      return;
    }

    if (resource.fileUrl) {
      try {
        const response = await fetch(resource.fileUrl);
        if (!response.ok) throw new Error("Failed to fetch PDF file.");
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);

        pushToast({
          title: "Download Started",
          description: filename,
          variant: "success",
        });
      } catch (err) {
        pushToast({
          title: "Download Failed",
          description:
            err instanceof Error ? err.message : "Unable to download PDF.",
          variant: "error",
        });
      }
      return;
    }

    pushToast({
      title: "Download Unavailable",
      description: "No file path found for this resource.",
      variant: "error",
    });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteResource(deleteTarget.id);
    if (previewResource?.id === deleteTarget.id) {
      setPreviewResource(null);
    }
    setDeleteTarget(null);
  };

  return {
    previewResource,
    setPreviewResource: (res: AcademicResource | null) => {
      if (res === null) {
        setPreviewResource(null);
      } else {
        void openPreview(res);
      }
    },
    deleteTarget,
    setDeleteTarget,
    handleDownload,
    confirmDelete,
  };
}
