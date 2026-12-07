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
    const signedUrl = await resolveSignedUrl(resource);
    if (!signedUrl) {
      pushToast({
        title: "Download Unavailable",
        description: "Unable to generate a secure download link.",
        variant: "error",
      });
      return;
    }

    const link = document.createElement("a");
    link.href = signedUrl;
    link.download = resource.fileName || `${resource.title}.pdf`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    pushToast({
      title: "Download Started",
      description: resource.fileName,
      variant: "success",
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
