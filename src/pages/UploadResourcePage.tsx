import React, { useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  UploadCloud,
  X,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { usePlatform } from "@/context/PlatformContext";
import {
  DEFAULT_ACADEMIC_YEARS,
  RESOURCE_CATEGORIES,
  SEMESTERS,
  SUBJECTS_BY_SEMESTER,
  UNITS,
} from "@/data/curriculum";
import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ResourceCategory } from "@/types";

export const UploadResourcePage: React.FC = () => {
  const { currentUser, settings, uploadResource } = usePlatform();
  const [searchParams] = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const initialCategory = RESOURCE_CATEGORIES.includes(
    searchParams.get("category") as ResourceCategory
  )
    ? (searchParams.get("category") as ResourceCategory)
    : "PDF Notes";

  const [semester, setSemester] = useState<number>(2);
  const subjects = useMemo(
    () => SUBJECTS_BY_SEMESTER[semester] ?? [],
    [semester]
  );

  const [subject, setSubject] = useState<string>(
    () => SUBJECTS_BY_SEMESTER[2]?.[1]?.name ?? SUBJECTS_BY_SEMESTER[2]?.[0]?.name ?? ""
  );
  const [title, setTitle] = useState("");
  const [unit, setUnit] = useState<string>(UNITS[0]);
  const [category, setCategory] = useState<ResourceCategory>(initialCategory);
  const [academicYear, setAcademicYear] = useState<string>(
    DEFAULT_ACADEMIC_YEARS[0]
  );
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [uploadedTitle, setUploadedTitle] = useState("");

  if (!currentUser) return null;

  const handleSemesterChange = (nextSem: number) => {
    setSemester(nextSem);
    const nextList = SUBJECTS_BY_SEMESTER[nextSem] ?? [];
    setSubject(nextList[0]?.name ?? "");
  };

  const validateAndPickFile = (file: File | undefined) => {
    setError("");
    setUploadedTitle("");
    if (!file) return;

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setError("Invalid file format. Please select a PDF (.pdf) document.");
      return;
    }

    const maxBytes = settings.maxUploadSizeMb * 1024 * 1024;
    if (file.size > maxBytes) {
      setError(
        `File size (${formatBytes(file.size)}) exceeds the ${settings.maxUploadSizeMb} MB limit.`
      );
      return;
    }

    setSelectedFile(file);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.pdf$/i, ""));
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    validateAndPickFile(e.dataTransfer.files?.[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setUploadedTitle("");

    if (!selectedFile) {
      setError("Please select or drop a PDF file to upload.");
      return;
    }
    if (title.trim().length < 3) {
      setError("Document title must be at least 3 characters.");
      return;
    }
    if (!subject) {
      setError("Please select a subject.");
      return;
    }

    setUploading(true);
    setProgress(25);

    const timer = window.setInterval(() => {
      setProgress((prev) => (prev < 85 ? prev + 15 : prev));
    }, 120);

    const result = await uploadResource({
      title,
      description,
      semester,
      subject,
      unit,
      category,
      academicYear,
      file: selectedFile,
    });

    window.clearInterval(timer);

    if (!result.ok) {
      setUploading(false);
      setProgress(0);
      setError(result.message);
      return;
    }

    setProgress(100);
    window.setTimeout(() => {
      setUploading(false);
      setProgress(0);
      setUploadedTitle(result.resource?.title ?? title);
      setTitle("");
      setDescription("");
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }, 280);
  };

  return (
    <DashboardLayout
      title="Upload Academic Resource"
      subtitle="Publish PDF lecture notes, assignments, PYQs, and study materials under your verified name"
    >
      <div className="mx-auto max-w-3xl">
        <Card>
          <CardHeader className="border-b border-[#262626] pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <UploadCloud className="h-4.5 w-4.5 text-[#B6FF00]" />
                New PDF Submission
              </CardTitle>
              <Badge className="font-mono text-[10px]">
                Uploader: {currentUser.fullName}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="p-6">
            {error && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {uploadedTitle && (
              <div className="mb-5 flex flex-col justify-between gap-3 rounded-xl border border-[#B6FF00]/40 bg-[#B6FF00]/10 p-4 text-xs sm:flex-row sm:items-center">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B6FF00]" />
                  <div>
                    <p className="font-semibold text-white">
                      &ldquo;{uploadedTitle}&rdquo; published successfully
                    </p>
                    <p className="mt-0.5 text-[#A1A1AA]">
                      Now visible in the library attributed to{" "}
                      {currentUser.fullName}.
                    </p>
                  </div>
                </div>
                <Button size="sm" variant="secondary" asChild>
                  <Link to="/notes">View in Library</Link>
                </Button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Drag and Drop Area */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                className={cn(
                  "rounded-2xl border-2 border-dashed p-6 text-center transition-colors",
                  dragActive
                    ? "border-[#B6FF00] bg-[#B6FF00]/10"
                    : "border-[#262626] bg-[#101010] hover:border-[#B6FF00]/40"
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => validateAndPickFile(e.target.files?.[0])}
                />

                {!selectedFile ? (
                  <div className="flex flex-col items-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#262626] bg-[#121212] text-[#B6FF00]">
                      <UploadCloud className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-medium text-white">
                      Drag and drop your PDF file here
                    </p>
                    <p className="mt-1 text-xs text-[#A1A1AA]">
                      PDF only · Maximum size {settings.maxUploadSizeMb} MB
                    </p>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="mt-4"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Browse Files
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-[#B6FF00]/35 bg-[#121212] p-3.5 text-left">
                    <div className="flex min-w-0 items-center gap-3">
                      <FileText className="h-5 w-5 shrink-0 text-[#B6FF00]" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-white">
                          {selectedFile.name}
                        </p>
                        <p className="font-mono text-[11px] text-[#A1A1AA]">
                          PDF · {formatBytes(selectedFile.size)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label="Clear selected file"
                      onClick={() => {
                        setSelectedFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="rounded-lg p-1.5 text-[#A1A1AA] hover:bg-white/5 hover:text-white cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="up-title">Document Title</Label>
                  <Input
                    id="up-title"
                    placeholder="e.g. Java Unit 3 Notes"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="up-sem">Semester</Label>
                  <Select
                    id="up-sem"
                    value={String(semester)}
                    onChange={(e) =>
                      handleSemesterChange(Number(e.target.value))
                    }
                  >
                    {SEMESTERS.map((s) => (
                      <option key={s} value={String(s)} className="bg-[#121212]">
                        Semester {s}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="up-subject">Subject</Label>
                  <Select
                    id="up-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  >
                    {subjects.map((sub) => (
                      <option
                        key={sub.code}
                        value={sub.name}
                        className="bg-[#121212]"
                      >
                        {sub.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="up-unit">Unit</Label>
                  <Select
                    id="up-unit"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u} className="bg-[#121212]">
                        {u}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="up-category">Resource Category</Label>
                  <Select
                    id="up-category"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as ResourceCategory)
                    }
                  >
                    {RESOURCE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} className="bg-[#121212]">
                        {cat}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="up-year">Academic Year</Label>
                  <Select
                    id="up-year"
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                  >
                    {DEFAULT_ACADEMIC_YEARS.map((yr) => (
                      <option key={yr} value={yr} className="bg-[#121212]">
                        {yr}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="up-desc">Description</Label>
                  <Textarea
                    id="up-desc"
                    placeholder="Briefly summarize covered topics, exam relevance, or assignment instructions..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              </div>

              {uploading && (
                <div className="space-y-1.5">
                  <div className="flex justify-between font-mono text-xs text-[#A1A1AA]">
                    <span>Processing PDF upload...</span>
                    <span className="text-[#B6FF00]">{progress}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#262626]">
                    <div
                      className="h-full bg-[#B6FF00] transition-all duration-150"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-[#262626] bg-[#101010] p-3.5 text-xs text-[#A1A1AA]">
                Attribution &amp; Storage Note: Uploaded files are stored in
                local frontend session state (with inline preview for files up
                to 2.5 MB). Connect backend object storage for multi-user
                persistence across devices.
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={uploading}
              >
                <UploadCloud className="h-4 w-4" />
                {uploading ? "Uploading Resource..." : "Publish Resource"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

