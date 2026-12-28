import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  FileText,
  FolderGit2,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  UserCheck,
  Users,
} from "lucide-react";
import { ConstellationGrid } from "@/components/constellation-grid";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { usePlatform } from "@/context/PlatformContext";
import { RESOURCE_CATEGORIES, SEMESTERS, SUBJECTS_BY_SEMESTER } from "@/data/curriculum";
import { formatBytes, formatDisplayDate } from "@/lib/format";

export const LandingPage: React.FC = () => {
  const { currentUser, approvedMembers, resources } = usePlatform();

  const isApprovedOrAdmin =
    currentUser?.role === "admin" ||
    (currentUser?.role === "student" && currentUser.status === "approved");

  const hasLiveStats = approvedMembers.length > 0 || resources.length > 0;
  const recentResources = resources.slice(0, 3);

  const exploreTarget = isApprovedOrAdmin ? "/notes" : "/register";
  const joinTarget =
    currentUser?.role === "admin"
      ? "/admin"
      : currentUser?.status === "approved"
        ? "/dashboard"
        : currentUser?.status === "pending"
          ? "/pending-approval"
          : "/register";

  const features = [
    {
      icon: BookOpen,
      title: "Structured Notes Library",
      desc: "Organized cleanly across Semesters 1–8, AI & DS subjects, syllabus units, and academic years.",
    },
    {
      icon: ClipboardList,
      title: "Assignments & Practicals",
      desc: "Centralized subject-wise assignments, practical files, and question banks shared by verified classmates.",
    },
    {
      icon: UserCheck,
      title: "Verified Uploader Attribution",
      desc: "Every document carries the actual uploader's name and upload date—zero anonymous or untraceable files.",
    },
    {
      icon: ShieldCheck,
      title: "Administrator-Gated Access",
      desc: "Private to our college AI & Data Science cohort. Every student registration requires admin approval.",
    },
    {
      icon: UploadCloud,
      title: "Seamless PDF Publishing",
      desc: "Drag-and-drop PDF uploads with instant preview, category tagging, and direct student attribution.",
    },
    {
      icon: FolderGit2,
      title: "Built for Real Class Collaboration",
      desc: "Connect with verified batchmates in the members directory and discover subject-wise study materials.",
    },
  ];

  const membershipSteps = [
    {
      step: "01",
      title: "Submit Class Application",
      desc: "Register with your full name, college email, PRN / Student ID, AI & DS branch, and division.",
    },
    {
      step: "02",
      title: "Administrator Verification",
      desc: "Your application enters the Admin Dashboard review queue. Only verified classmates are approved.",
    },
    {
      step: "03",
      title: "Explore & Contribute",
      desc: "Access private semester notes, preview and download PDFs, submit assignments, and upload your own notes.",
    },
  ];

  return (
    <div className="relative min-h-screen bg-[#050505] text-white">
      <ConstellationGrid intensity={0.95} spacing={55} connectionDistance={75} />

      <Navbar />

      {/* PRESERVED HERO SECTION */}
      <section className="relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl flex-col items-center justify-center px-6 py-20 text-center">
        <Badge className="mb-6 font-mono text-[11px] uppercase tracking-[0.18em]">
          BUILT FOR AI &amp; DATA SCIENCE STUDENTS.
        </Badge>

        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-6xl">
          YOUR BRANCH.{" "}
          <span className="text-[#B6FF00]">YOUR COMMUNITY.</span>{" "}
          YOUR FUTURE.
        </h1>

        <p className="mt-5 max-w-2xl text-base text-[#A1A1AA] sm:text-lg">
          One digital space for AI &amp; Data Science students to share
          knowledge, explore resources, collaborate and grow together.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Button size="lg" asChild>
            <Link to={exploreTarget}>EXPLORE NOTES</Link>
          </Button>
          <Button size="lg" variant="secondary" asChild>
            <Link to={joinTarget}>
              {isApprovedOrAdmin ? "OPEN WORKSPACE" : "JOIN COMMUNITY"}
            </Link>
          </Button>
        </div>

        <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.16em] text-[#71717A]">
          Private Branch Portal · Administrator Approval Required
        </p>
      </section>

      {/* 1. ABOUT AIDS WALE */}
      <section
        id="about"
        className="relative z-10 border-t border-[#262626]/80 bg-[#050505]/85 backdrop-blur-sm"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Badge className="mb-4 font-mono text-[11px] uppercase tracking-widest">
                About AIDS WALE
              </Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                A controlled academic space built exclusively for our{" "}
                <span className="text-[#B6FF00]">AI &amp; Data Science</span>{" "}
                cohort.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#A1A1AA]">
                Class notes scattered across chat threads expire, get buried, or
                lose context before exams. AIDS WALE brings lecture notes,
                assignments, previous year papers, and practical files into one
                private, verified repository—accessible strictly to approved
                students from our branch.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
              <Card className="bg-[#101010]/90">
                <CardContent className="p-6">
                  <Lock className="h-5 w-5 text-[#B6FF00]" />
                  <h3 className="mt-4 font-display text-base font-semibold">
                    Zero Public Exposure
                  </h3>
                  <p className="mt-1.5 text-sm text-[#A1A1AA]">
                    Private notes and classmate directories stay locked behind
                    administrator-approved membership.
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-[#101010]/90">
                <CardContent className="p-6">
                  <Sparkles className="h-5 w-5 text-[#B6FF00]" />
                  <h3 className="mt-4 font-display text-base font-semibold">
                    Accountable Sharing
                  </h3>
                  <p className="mt-1.5 text-sm text-[#A1A1AA]">
                    Every PDF clearly credits the verified classmate who
                    uploaded it along with subject, unit, and date.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PLATFORM FEATURES */}
      <section className="relative z-10 border-t border-[#262626]/80 bg-[#050505]/90">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <Badge className="mb-3 font-mono text-[11px] uppercase tracking-widest">
              Platform Capabilities
            </Badge>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Engineered like a developer platform.{" "}
              <span className="text-[#A1A1AA]">Built for class workflows.</span>
            </h2>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <Card
                  key={feat.title}
                  className="group bg-[#121212]/90 transition-colors hover:border-[#B6FF00]/45"
                >
                  <CardContent className="p-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#262626] bg-[#101010] text-[#B6FF00] transition-colors group-hover:border-[#B6FF00]/40">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-white">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                      {feat.desc}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. HOW MEMBERSHIP WORKS */}
      <section className="relative z-10 border-t border-[#262626]/80 bg-[#101010]/70 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge className="mb-3 font-mono text-[11px] uppercase tracking-widest">
                Membership Workflow
              </Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Verified access in three steps.
              </h2>
            </div>
            <Button variant="outline" asChild>
              <Link to="/register">
                Apply for Membership
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {membershipSteps.map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl border border-[#262626] bg-[#121212] p-6"
              >
                <span className="font-mono text-xs font-semibold text-[#B6FF00]">
                  STEP {item.step}
                </span>
                <h3 className="mt-3 font-display text-xl font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. ACADEMIC RESOURCES PREVIEW */}
      <section
        id="resources-preview"
        className="relative z-10 border-t border-[#262626]/80 bg-[#050505]/90"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <Badge className="mb-3 font-mono text-[11px] uppercase tracking-widest">
              Academic Architecture
            </Badge>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Semesters 4–8. Seven resource categories.
            </h2>
            <p className="mt-3 text-sm text-[#A1A1AA] sm:text-base">
              Public visitors can inspect our curriculum organization below.
              Actual PDFs and downloads unlock strictly after administrator
              approval.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {RESOURCE_CATEGORIES.map((category) => (
              <Badge
                key={category}
                variant="secondary"
                className="px-3 py-1 font-mono text-xs text-white"
              >
                {category}
              </Badge>
            ))}
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {SEMESTERS.map((sem) => {
              const subjects = SUBJECTS_BY_SEMESTER[sem] ?? [];
              const semCount = resources.filter((r) => r.semester === sem).length;
              return (
                <Link
                  key={sem}
                  to={isApprovedOrAdmin ? `/subjects?semester=${sem}` : "/register"}
                  className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6FF00]/60"
                >
                  <Card className="h-full bg-[#121212]/90 transition-all duration-200 group-hover:border-[#B6FF00]/45 group-hover:shadow-[0_0_24px_rgba(182,255,0,0.08)]">
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold text-[#B6FF00]">
                          SEMESTER {sem}
                        </span>
                        <span className="font-mono text-[11px] text-[#A1A1AA]">
                          {semCount} {semCount === 1 ? "file" : "files"}
                        </span>
                      </div>
                      <ul className="mt-3 space-y-1.5 text-xs text-[#A1A1AA]">
                        {subjects.map((sub) => (
                          <li key={sub.code} className="truncate text-[#E4E4E7]">
                            · {sub.name}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. COMMUNITY STATISTICS (ONLY WHEN ACTUAL DATA IS AVAILABLE) */}
      <section className="relative z-10 border-t border-[#262626]/80 bg-[#101010]/70">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <Badge className="mb-2 font-mono text-[11px] uppercase tracking-widest">
                Live Community Metrics
              </Badge>
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Real participation, zero inflated numbers.
              </h2>
            </div>
          </div>

          {hasLiveStats ? (
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between text-[#A1A1AA]">
                    <span className="text-sm">Approved Classmates</span>
                    <Users className="h-4 w-4 text-[#B6FF00]" />
                  </div>
                  <p className="mt-3 font-display text-3xl font-bold text-white">
                    {approvedMembers.length}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between text-[#A1A1AA]">
                    <span className="text-sm">Uploaded Resources</span>
                    <FileText className="h-4 w-4 text-[#B6FF00]" />
                  </div>
                  <p className="mt-3 font-display text-3xl font-bold text-white">
                    {resources.length}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between text-[#A1A1AA]">
                    <span className="text-sm">Active Semesters</span>
                    <Layers className="h-4 w-4 text-[#B6FF00]" />
                  </div>
                  <p className="mt-3 font-display text-3xl font-bold text-white">
                    {new Set(resources.map((r) => r.semester)).size}
                  </p>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-[#262626] bg-[#121212] p-6 text-sm text-[#A1A1AA]">
              Community statistics will populate automatically as real students
              are approved by the administrator and upload verified academic
              resources.
            </div>
          )}
        </div>
      </section>

      {/* 6. RECENT UPLOADED NOTES PREVIEW */}
      <section className="relative z-10 border-t border-[#262626]/80 bg-[#050505]/90">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge className="mb-3 font-mono text-[11px] uppercase tracking-widest">
                Recent Uploads
              </Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight">
                Latest verified class contributions.
              </h2>
            </div>
            <Button variant="secondary" asChild>
              <Link to={exploreTarget}>
                {isApprovedOrAdmin ? "Open Full Library" : "Sign In to View"}
              </Link>
            </Button>
          </div>

          <div className="mt-8">
            {recentResources.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No notes uploaded yet"
                description="Once approved AI & Data Science students publish PDF notes or assignments, recent metadata previews will appear here."
                action={
                  <Button asChild>
                    <Link to={isApprovedOrAdmin ? "/upload" : "/register"}>
                      {isApprovedOrAdmin
                        ? "Upload First Resource"
                        : "Join to Contribute"}
                    </Link>
                  </Button>
                }
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-3">
                {recentResources.map((item) => (
                  <Card key={item.id} className="bg-[#121212]">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between gap-2">
                        <Badge className="font-mono text-[10px]">
                          Sem {item.semester} · {item.category}
                        </Badge>
                        <span className="font-mono text-[11px] text-[#A1A1AA]">
                          {formatBytes(item.fileSizeBytes)}
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-lg font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#A1A1AA]">
                        {item.subject} · {item.unit}
                      </p>
                      <div className="mt-4 border-t border-[#262626] pt-3 text-xs text-[#A1A1AA]">
                        <p>
                          Uploaded by:{" "}
                          <span className="font-medium text-white">
                            {item.uploadedByName}
                          </span>
                        </p>
                        <p className="mt-0.5">
                          Uploaded on: {formatDisplayDate(item.uploadedAt)}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 7. HOW STUDENTS CAN CONTRIBUTE */}
      <section className="relative z-10 border-t border-[#262626]/80 bg-[#101010]/80">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[#262626] bg-[#121212] p-8 sm:p-12">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <Badge className="mb-3 font-mono text-[11px] uppercase tracking-widest">
                  Contribute Knowledge
                </Badge>
                <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  Built by classmates, maintained by{" "}
                  <span className="text-[#B6FF00]">shared effort</span>.
                </h2>
                <ul className="mt-5 space-y-2.5 text-sm text-[#A1A1AA]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B6FF00]" />
                    <span>
                      Upload clean, unit-tagged PDF lecture notes, lab files, and
                      solved assignments.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B6FF00]" />
                    <span>
                      Receive permanent attribution under your verified student
                      name across every shared file.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B6FF00]" />
                    <span>
                      Help juniors and batchmates prepare faster with organized
                      previous year papers.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
                <Button size="lg" asChild>
                  <Link to={joinTarget}>
                    {isApprovedOrAdmin
                      ? "Go to Upload Portal"
                      : "Apply for Membership"}
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CREATOR CREDIT */}
      <section className="relative z-10 border-t border-[#262626]/80 bg-[#050505]/95 py-10">
        <div className="mx-auto flex max-w-7xl justify-center px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-4 rounded-full border border-[#262626] bg-[#121212]/90 px-4 py-2.5 pr-6 shadow-[0_0_24px_rgba(182,255,0,0.08)]">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[#B6FF00]/60 bg-[#101010] sm:h-14 sm:w-14">
              <img
                src="/satyam-birari.png"
                alt="Satyam Birari"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="text-left">
              <p className="font-mono text-xs tracking-wide text-[#A1A1AA] sm:text-sm">
                Created by{" "}
                <span className="font-semibold text-[#B6FF00]">
                  Satyam Birari
                </span>
              </p>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#71717A]">
                AI &amp; Data Science · AIDS WALE
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

