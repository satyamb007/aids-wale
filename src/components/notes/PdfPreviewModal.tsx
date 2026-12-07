import React from "react";
import { Download, ExternalLink, FileWarning } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatBytes, formatDisplayDate } from "@/lib/format";
import type { AcademicResource } from "@/types";

interface PdfPreviewModalProps {
  resource: AcademicResource | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDownload: (resource: AcademicResource) => void;
}

export const PdfPreviewModal: React.FC<PdfPreviewModalProps> = ({
  resource,
  open,
  onOpenChange,
  onDownload,
}) => {
  if (!resource) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] max-w-4xl flex-col overflow-hidden p-0">
        <DialogHeader className="border-b border-[#262626] p-5 pr-12">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="font-mono text-[10px]">
              Semester {resource.semester} · {resource.category}
            </Badge>
            <Badge variant="secondary" className="font-mono text-[10px]">
              {resource.unit}
            </Badge>
            <Badge variant="secondary" className="font-mono text-[10px]">
              {formatBytes(resource.fileSizeBytes)}
            </Badge>
          </div>
          <DialogTitle className="mt-2 text-lg sm:text-xl">
            {resource.title}
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
            {resource.subject} · Uploaded by{" "}
            <span className="font-medium text-white">
              {resource.uploadedByName}
            </span>{" "}
            on {formatDisplayDate(resource.uploadedAt)}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-auto bg-[#050505] p-4 sm:p-5">
          {resource.fileUrl ? (
            <div className="h-[58vh] min-h-[340px] w-full overflow-hidden rounded-xl border border-[#262626] bg-[#101010]">
              <iframe
                title={resource.title}
                src={resource.fileUrl}
                className="h-full w-full"
              />
            </div>
          ) : (
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-[#262626] bg-[#101010] p-6 text-center">
              <FileWarning className="mb-3 h-8 w-8 text-[#B6FF00]" />
              <p className="font-display text-sm font-semibold text-white">
                PDF Binary Not Retained in Browser Storage
              </p>
              <p className="mt-1.5 max-w-md text-xs text-[#A1A1AA]">
                Large PDF files cannot persist in browser localStorage after a
                page reload. Connect cloud object storage (S3/Supabase/R2) for
                permanent cross-session PDF previews.
              </p>
            </div>
          )}

          {resource.description && (
            <div className="mt-4 rounded-xl border border-[#262626] bg-[#121212] p-4 text-xs leading-relaxed text-[#A1A1AA]">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#B6FF00]">
                Description
              </span>
              <p className="mt-1 text-white/90">{resource.description}</p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#262626] bg-[#101010] px-5 py-3.5">
          <span className="truncate font-mono text-xs text-[#A1A1AA]">
            {resource.fileName}
          </span>
          <div className="flex items-center gap-2">
            {resource.fileUrl && (
              <Button variant="outline" size="sm" asChild>
                <a
                  href={resource.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open Tab
                </a>
              </Button>
            )}
            <Button size="sm" onClick={() => onDownload(resource)}>
              <Download className="h-3.5 w-3.5" />
              Download PDF
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

