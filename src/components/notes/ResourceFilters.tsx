import React from "react";
import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  ALL_SUBJECTS,
  DEFAULT_ACADEMIC_YEARS,
  RESOURCE_CATEGORIES,
  SEMESTERS,
  SUBJECTS_BY_SEMESTER,
  UNITS,
} from "@/data/curriculum";

export interface ResourceFilterState {
  search: string;
  semester: string;
  subject: string;
  unit: string;
  category: string;
  academicYear: string;
  sort: "newest" | "oldest" | "alpha";
}

interface ResourceFiltersProps {
  filters: ResourceFilterState;
  onChange: (next: ResourceFilterState) => void;
  hideCategory?: boolean;
}

export const ResourceFilters: React.FC<ResourceFiltersProps> = ({
  filters,
  onChange,
  hideCategory = false,
}) => {
  const availableSubjects =
    filters.semester === "all"
      ? ALL_SUBJECTS
      : SUBJECTS_BY_SEMESTER[Number(filters.semester)] ?? [];

  const update = (patch: Partial<ResourceFilterState>) => {
    onChange({ ...filters, ...patch });
  };

  const reset = () => {
    onChange({
      search: "",
      semester: "all",
      subject: "all",
      unit: "all",
      category: hideCategory ? filters.category : "all",
      academicYear: "all",
      sort: "newest",
    });
  };

  return (
    <div className="rounded-2xl border border-[#262626] bg-[#121212] p-4 sm:p-5">
      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
          <Input
            value={filters.search}
            onChange={(e) => update({ search: e.target.value })}
            placeholder="Search by title, subject, unit, or uploader name..."
            className="pl-9"
          />
        </div>

        <div className="md:col-span-2">
          <Select
            aria-label="Filter by semester"
            value={filters.semester}
            onChange={(e) =>
              update({ semester: e.target.value, subject: "all" })
            }
          >
            <option value="all" className="bg-[#121212]">
              All Semesters
            </option>
            {SEMESTERS.map((s) => (
              <option key={s} value={String(s)} className="bg-[#121212]">
                Semester {s}
              </option>
            ))}
          </Select>
        </div>

        <div className="md:col-span-3">
          <Select
            aria-label="Filter by subject"
            value={filters.subject}
            onChange={(e) => update({ subject: e.target.value })}
          >
            <option value="all" className="bg-[#121212]">
              All Subjects
            </option>
            {availableSubjects.map((sub) => (
              <option key={sub.code} value={sub.name} className="bg-[#121212]">
                {sub.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="md:col-span-2">
          <Select
            aria-label="Sort resources"
            value={filters.sort}
            onChange={(e) =>
              update({
                sort: e.target.value as ResourceFilterState["sort"],
              })
            }
          >
            <option value="newest" className="bg-[#121212]">
              Newest First
            </option>
            <option value="oldest" className="bg-[#121212]">
              Oldest First
            </option>
            <option value="alpha" className="bg-[#121212]">
              Title A–Z
            </option>
          </Select>
        </div>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Select
          aria-label="Filter by unit"
          value={filters.unit}
          onChange={(e) => update({ unit: e.target.value })}
        >
          <option value="all" className="bg-[#121212]">
            All Units
          </option>
          {UNITS.map((u) => (
            <option key={u} value={u} className="bg-[#121212]">
              {u}
            </option>
          ))}
        </Select>

        {!hideCategory && (
          <Select
            aria-label="Filter by category"
            value={filters.category}
            onChange={(e) => update({ category: e.target.value })}
          >
            <option value="all" className="bg-[#121212]">
              All Resource Types
            </option>
            {RESOURCE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat} className="bg-[#121212]">
                {cat}
              </option>
            ))}
          </Select>
        )}

        <Select
          aria-label="Filter by academic year"
          value={filters.academicYear}
          onChange={(e) => update({ academicYear: e.target.value })}
        >
          <option value="all" className="bg-[#121212]">
            All Academic Years
          </option>
          {DEFAULT_ACADEMIC_YEARS.map((yr) => (
            <option key={yr} value={yr} className="bg-[#121212]">
              {yr}
            </option>
          ))}
        </Select>

        <Button
          type="button"
          variant="ghost"
          className="justify-center border border-[#262626]"
          onClick={reset}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Filters
        </Button>
      </div>
    </div>
  );
};

