import React, { useState } from "react";
import { Lock, Save, ShieldCheck, User as UserIcon } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PdfPreviewModal } from "@/components/notes/PdfPreviewModal";
import { ResourceCard } from "@/components/notes/ResourceCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { usePlatform } from "@/context/PlatformContext";
import { useResourceActions } from "@/hooks/useResourceActions";
import { formatDisplayDate, getInitials } from "@/lib/format";

export const ProfilePage: React.FC = () => {
  const {
    currentUser,
    studentName,
    setStudentSessionName,
    clearStudentSession,
    pushToast,
    settings,
    resources,
    updateOwnProfile,
  } = usePlatform();
  const { previewResource, setPreviewResource, handleDownload } =
    useResourceActions();

  const [fullName, setFullName] = useState(
    currentUser?.fullName ?? studentName ?? ""
  );
  const [division, setDivision] = useState(currentUser?.division ?? "");
  const [academicYear, setAcademicYear] = useState(
    currentUser?.academicYear ?? ""
  );
  const [bio, setBio] = useState(currentUser?.bio ?? "");

  if (!currentUser) {
    return (
      <DashboardLayout
        title="Student Profile"
        subtitle="Manage your saved display name on this device"
      >
        <Card className="mx-auto max-w-lg">
          <CardHeader className="border-b border-[#262626] pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <UserIcon className="h-4.5 w-4.5 text-[#B6FF00]" />
              Saved Student Name
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (fullName.trim().length < 2) return;
                setStudentSessionName(fullName.trim());
                pushToast({
                  title: "Name Updated",
                  description: `Saved as ${fullName.trim()} on this device.`,
                  variant: "success",
                });
              }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <Label htmlFor="guest-name">Name</Label>
                <Input
                  id="guest-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Button type="submit">
                  <Save className="h-4 w-4" />
                  Save Name
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => clearStudentSession()}
                >
                  Sign Out / Clear Name
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  const uploadedResources = resources.filter(
    (r) => r.uploadedById === currentUser.id
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateOwnProfile({
      fullName,
      division,
      academicYear,
      bio,
    });
  };

  return (
    <DashboardLayout
      title="Account Profile"
      subtitle="View your verified academic identity and update permitted profile fields"
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Identity Summary */}
        <Card className="lg:col-span-5">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#B6FF00]/40 bg-[#B6FF00]/12 font-display text-xl font-bold text-[#B6FF00]">
                {getInitials(currentUser.fullName)}
              </div>
              <div className="min-w-0">
                <h2 className="truncate font-display text-xl font-bold text-white">
                  {currentUser.fullName}
                </h2>
                <p className="truncate text-xs text-[#A1A1AA]">
                  {currentUser.email}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge className="font-mono text-[10px] uppercase">
                    <ShieldCheck className="h-3 w-3" />
                    Status: {currentUser.status}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-[#262626] pt-5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[#A1A1AA]">Student ID / PRN</span>
                <span className="font-mono font-medium text-white">
                  {currentUser.studentId}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#A1A1AA]">Branch</span>
                <span className="text-white">{currentUser.branch}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#A1A1AA]">Class / Division</span>
                <span className="text-white">{currentUser.division}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#A1A1AA]">Academic Year</span>
                <span className="text-white">{currentUser.academicYear}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#A1A1AA]">Account Created</span>
                <span className="text-white">
                  {formatDisplayDate(currentUser.createdAt)}
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-start gap-2 rounded-xl border border-[#262626] bg-[#101010] p-3 text-[11px] text-[#A1A1AA]">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B6FF00]" />
              <span>
                Membership approval status and Student ID / PRN are controlled
                exclusively by the administrator.
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Permitted Profile Editor */}
        <Card className="lg:col-span-7">
          <CardHeader className="border-b border-[#262626] pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <UserIcon className="h-4.5 w-4.5 text-[#B6FF00]" />
              Edit Permitted Profile Details
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="prof-name">Full Name</Label>
                <Input
                  id="prof-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="prof-div">Class / Division</Label>
                  {currentUser.role === "admin" ? (
                    <Input
                      id="prof-div"
                      value={division}
                      onChange={(e) => setDivision(e.target.value)}
                    />
                  ) : (
                    <Select
                      id="prof-div"
                      value={division}
                      onChange={(e) => setDivision(e.target.value)}
                    >
                      {settings.allowedDivisions.map((div) => (
                        <option key={div} value={div} className="bg-[#121212]">
                          {div}
                        </option>
                      ))}
                    </Select>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="prof-yr">Academic Year</Label>
                  <Select
                    id="prof-yr"
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                  >
                    {settings.academicYears.map((yr) => (
                      <option key={yr} value={yr} className="bg-[#121212]">
                        {yr}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prof-bio">Academic Bio / Focus Areas</Label>
                <Textarea
                  id="prof-bio"
                  placeholder="e.g. Machine Learning, NLP, Python..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>

              <Button type="submit">
                <Save className="h-4 w-4" />
                Save Profile Changes
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Uploaded Resources */}
      <section className="mt-8">
        <h3 className="mb-4 font-display text-lg font-semibold">
          Uploaded Resources ({uploadedResources.length})
        </h3>
        {uploadedResources.length === 0 ? (
          <EmptyState
            icon={UserIcon}
            title="No uploaded resources yet"
            description="Resources you publish to AIDS WALE will be listed on your profile."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {uploadedResources.map((item) => (
              <ResourceCard
                key={item.id}
                resource={item}
                onPreview={setPreviewResource}
                onDownload={handleDownload}
              />
            ))}
          </div>
        )}
      </section>

      <PdfPreviewModal
        resource={previewResource}
        open={Boolean(previewResource)}
        onOpenChange={(open) => !open && setPreviewResource(null)}
        onDownload={handleDownload}
      />
    </DashboardLayout>
  );
};

