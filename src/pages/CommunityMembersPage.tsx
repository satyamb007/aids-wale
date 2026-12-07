import React, { useMemo, useState } from "react";
import { Search, Users } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { usePlatform } from "@/context/PlatformContext";
import { formatDisplayDate, getInitials } from "@/lib/format";

export const CommunityMembersPage: React.FC = () => {
  const { approvedMembers, settings, resources } = usePlatform();
  const [search, setSearch] = useState("");
  const [division, setDivision] = useState("all");
  const [academicYear, setAcademicYear] = useState("all");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return approvedMembers.filter((member) => {
      if (division !== "all" && member.division !== division) return false;
      if (academicYear !== "all" && member.academicYear !== academicYear) {
        return false;
      }
      if (q) {
        const hay = `${member.fullName} ${member.division} ${member.studentId} ${member.academicYear}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [academicYear, approvedMembers, division, search]);

  return (
    <DashboardLayout
      title="Community Members"
      subtitle="Verified AI & Data Science classmates approved by the administrator"
    >
      <div className="mb-6 rounded-2xl border border-[#262626] bg-[#121212] p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search approved classmates by name or division..."
              className="pl-9"
            />
          </div>
          <div className="md:col-span-3">
            <Select
              aria-label="Filter by division"
              value={division}
              onChange={(e) => setDivision(e.target.value)}
            >
              <option value="all" className="bg-[#121212]">
                All Classes / Divisions
              </option>
              {settings.allowedDivisions.map((div) => (
                <option key={div} value={div} className="bg-[#121212]">
                  {div}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-3">
            <Select
              aria-label="Filter by academic year"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
            >
              <option value="all" className="bg-[#121212]">
                All Academic Years
              </option>
              {settings.academicYears.map((yr) => (
                <option key={yr} value={yr} className="bg-[#121212]">
                  {yr}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      {approvedMembers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No approved classmates listed yet"
          description="Only students approved by the administrator appear in this verified class directory."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching classmates found"
          description="Try clearing your search or changing the division and academic year filters."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((member) => {
            const uploadsCount = resources.filter(
              (r) => r.uploadedById === member.id
            ).length;
            return (
              <Card key={member.id} className="hover:border-[#B6FF00]/40 transition-colors">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#B6FF00]/35 bg-[#B6FF00]/10 font-display text-sm font-bold text-[#B6FF00]">
                      {getInitials(member.fullName)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-display text-base font-semibold text-white">
                        {member.fullName}
                      </h3>
                      <p className="truncate text-xs text-[#A1A1AA]">
                        {member.branch}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <Badge variant="secondary" className="font-mono text-[10px]">
                          {member.division}
                        </Badge>
                        <Badge variant="secondary" className="font-mono text-[10px]">
                          {member.academicYear}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#262626] pt-3 text-xs text-[#A1A1AA]">
                    <span>
                      Member since{" "}
                      {formatDisplayDate(member.approvedAt ?? member.createdAt)}
                    </span>
                    <span className="font-mono text-[#B6FF00]">
                      {uploadsCount} {uploadsCount === 1 ? "upload" : "uploads"}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
};

