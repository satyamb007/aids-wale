import React from "react";
import { Download, Eye, FileText, Trash2, User as UserIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatBytes, formatDisplayDate } from "@/lib/format";
import type { AcademicResource } from "@/types";

interface ResourceCardProps {
  resource: AcademicResource;
  onPreview: (resource: AcademicResource) => void;
  onDownload: (resource: AcademicResource) => void;
  canDelete?: boolean;
  onDelete?: (resource: AcademicResource) => void;
}

export const ResourceCard: React.FC<ResourceCardProps> = ({
  resource,
  onPreview,
  onDownload,
  canDelete = false,
  onDelete,
}) => {
  return (
    <Card className="group flex flex-col justify-between transition-colors hover:border-[#B6FF00]/40">
      <CardContent className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge className="font-mono text-[10px]">
            Sem {resource.semester} · {resource.category}
          </Badge>
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#A1A1AA]">
            <span>{resource.fileType}</span>
            <span>·</span>
            <span>{formatBytes(resource.fileSizeBytes)}</span>
          </div>
        </div>

        <div className="mt-3.5 flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#262626] bg-[#101010] text-[#B6FF00]">
            <FileText className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-base font-semibold leading-snug text-white group-hover:text-[#B6FF00] transition-colors">
              {resource.title}
            </h3>
            <p className="mt-1 text-xs font-medium text-[#E4E4E7]">
              {resource.subject}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-[#A1A1AA]">
              {resource.unit} · {resource.academicYear}
            </p>
          </div>
        </div>

        {resource.description && (
          <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#A1A1AA]">
            {resource.description}
          </p>
        )}

        <div className="mt-4 rounded-xl border border-[#262626] bg-[#101010] p-3 text-xs">
          <div className="flex items-center gap-1.5 text-[#E4E4E7]">
            <UserIcon className="h-3.5 w-3.5 shrink-0 text-[#B6FF00]" />
            <span className="truncate">
              Uploaded by:{" "}
              <strong className="font-semibold text-white">
                {resource.uploadedByName}
              </strong>
            </span>
          </div>
          <p className="mt-1 font-mono text-[11px] text-[#A1A1AA]">
            Uploaded on: {formatDisplayDate(resource.uploadedAt)}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 pt-1">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="flex-1"
            onClick={() => onPreview(resource)}
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </Button>
          <Button
            type="button"
            size="sm"
            className="flex-1"
            onClick={() => onDownload(resource)}
          >
            <Download className="h-3.5 w-3.5" />
            Download
          </Button>
          {canDelete && onDelete && (
            <Button
              type="button"
              size="icon"
              variant="destructive"
              aria-label={`Delete ${resource.title}`}
              onClick={() => onDelete(resource)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

