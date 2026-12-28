import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePlatform } from "@/context/PlatformContext";
import { SEMESTERS, SUBJECTS_BY_SEMESTER } from "@/data/curriculum";
import { cn } from "@/lib/utils";

export const SubjectsPage: React.FC = () => {
  const { resources } = usePlatform();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSemParam = Number(searchParams.get("semester"));
  const defaultSem = SEMESTERS.includes(
    initialSemParam as (typeof SEMESTERS)[number]
  )
    ? initialSemParam
    : 4;

  const [selectedSem, setSelectedSem] = useState<number>(defaultSem);

  useEffect(() => {
    const semParam = Number(searchParams.get("semester"));
    if (SEMESTERS.includes(semParam as (typeof SEMESTERS)[number])) {
      setSelectedSem(semParam);
    }
  }, [searchParams]);

  const subjects = SUBJECTS_BY_SEMESTER[selectedSem] ?? [];

  const handleSelectSemester = (sem: number) => {
    setSelectedSem(sem);
    setSearchParams({ semester: String(sem) });
  };

  return (
    <DashboardLayout
      title="Subjects Directory"
      subtitle="Browse AI & Data Science syllabus subjects across Semesters 4–8"
    >
      <div className="animate-page-enter">
        {/* Semester Tabs (4–8 only, Semester 4 default) */}
        <div className="mb-6 flex flex-wrap gap-2">
          {SEMESTERS.map((sem) => {
            const semCount = resources.filter((r) => r.semester === sem).length;
            const active = selectedSem === sem;
            return (
              <button
                key={sem}
                type="button"
                onClick={() => handleSelectSemester(sem)}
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

        <div className="grid gap-4 md:grid-cols-2">
          {subjects.map((sub) => {
            const subjectResources = resources.filter(
              (r) => r.semester === selectedSem && r.subject === sub.name
            );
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
                      {sub.code} · Semester {sub.semester}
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
                    <strong className="text-white">
                      {subjectResources.length}
                    </strong>{" "}
                    uploaded{" "}
                    {subjectResources.length === 1 ? "resource" : "resources"}
                  </span>
                  <Link
                    to={`/notes?semester=${selectedSem}&subject=${encodeURIComponent(sub.name)}`}
                    className="inline-flex items-center gap-1 font-medium text-[#B6FF00] hover:underline"
                  >
                    View Materials <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
};
