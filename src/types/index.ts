export type UserRole = "student" | "admin";

export type MembershipStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

export interface User {
  id: string;
  fullName: string;
  email: string;
  studentId: string; // PRN / Student ID
  branch: "AI & Data Science";
  division: string; // Class / Division (e.g., SE-AIDS-A)
  academicYear: string; // e.g., 2026-27
  role: UserRole;
  status: MembershipStatus;
  bio?: string;
  avatarUrl?: string;
  createdAt: string;
  approvedAt?: string;
  reviewedBy?: string;
  passwordHash?: string;
}

export type ResourceCategory =
  | "Lecture Notes"
  | "PDF Notes"
  | "Assignments"
  | "Question Banks"
  | "Previous Year Papers"
  | "Practical Files"
  | "Study Materials";

export interface AcademicResource {
  id: string;
  title: string;
  description: string;
  semester: number; // 1 - 8
  subject: string;
  unit: string; // e.g., "Unit 1" .. "Unit 6" or "All Units"
  category: ResourceCategory;
  academicYear: string;
  fileName: string;
  fileType: "PDF";
  fileSizeBytes: number;
  filePath?: string; // Private Supabase Storage path
  fileUrl?: string; // Signed URL or local preview URL
  uploadedById: string;
  uploadedByName: string; // Always resolved from authenticated uploader profile
  uploadedByDivision?: string;
  uploadedAt: string;
}

export type ActivityType =
  | "registration_submitted"
  | "member_approved"
  | "member_rejected"
  | "member_suspended"
  | "member_reactivated"
  | "resource_uploaded"
  | "resource_removed"
  | "profile_updated"
  | "settings_updated";

export interface ActivityEvent {
  id: string;
  type: ActivityType;
  actorId: string;
  actorName: string;
  targetId?: string;
  targetName?: string;
  details: string;
  timestamp: string;
}

export interface PlatformSettings {
  communityName: string;
  allowedBranch: "AI & Data Science";
  registrationOpen: boolean;
  maxUploadSizeMb: number;
  requireAdminApproval: boolean;
  allowedDivisions: string[];
  academicYears: string[];
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "success" | "error";
}

export interface StudentVisitor {
  id: string;
  studentCode: string;
  visitorName: string;
  isBlocked: boolean;
  firstVisitedAt: string;
  lastVisitedAt: string;
}

