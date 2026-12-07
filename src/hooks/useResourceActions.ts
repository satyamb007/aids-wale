import { useState } from "react";
import { usePlatform } from "@/context/PlatformContext";
import type { AcademicResource } from "@/types";

export function useResourceActions() {
  const { deleteResource, pushToast } = usePlatform();
  const [previewResource, setPreviewResource] =
    useState<AcademicResource | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AcademicResource | null>(
    null
  );

  const handleDownload = (resource: AcademicResource) => {
    if (!resource.fileUrl) {
      pushToast({
        title: "Download Unavailable in Local Preview",
        description:
          "File binary exceeds browser storage retention; re-upload or connect backend storage.",
        variant: "error",
      });
      return;
    }

    const link = document.createElement("a");
    link.href = resource.fileUrl;
    link.download = resource.fileName || `${resource.title}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    pushToast({
      title: "Download Started",
      description: resource.fileName,
      variant: "success",
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteResource(deleteTarget.id);
    if (previewResource?.id === deleteTarget.id) {
      setPreviewResource(null);
    }
    setDeleteTarget(null);
  };

  return {
    previewResource,
    setPreviewResource,
    deleteTarget,
    setDeleteTarget,
    handleDownload,
    confirmDelete,
  };
}

