import { BRANCH_NAME } from "@/data/curriculum";
import { supabase } from "@/lib/supabase";
import { DEFAULT_SETTINGS } from "@/services/platformService";
import type {
  AcademicResource,
  ActivityEvent,
  ActivityType,
  MembershipStatus,
  PlatformSettings,
  ResourceCategory,
  User,
} from "@/types";

const STORAGE_BUCKET = "academic-resources";

interface ProfileRow {
  id: string;
  full_name: string;
  email: string;
  student_id: string;
  branch: string;
  division: string;
  academic_year: string;
  bio: string | null;
  role: "student" | "admin";
  status: MembershipStatus;
  created_at: string;
  approved_at: string | null;
  reviewed_by: string | null;
}

interface ResourceRow {
  id: string;
  title: string;
  description: string | null;
  semester: number;
  subject: string;
  unit: string;
  category: ResourceCategory;
  academic_year: string;
  file_name: string;
  file_path: string;
  file_type: "PDF";
  file_size_bytes: number;
  uploaded_by: string;
  uploaded_by_name: string;
  uploaded_by_division: string | null;
  uploaded_at: string;
}

interface ActivityRow {
  id: string;
  type: ActivityType;
  actor_id: string | null;
  actor_name: string;
  target_id: string | null;
  target_name: string | null;
  details: string;
  timestamp: string;
}

interface SettingsRow {
  community_name: string;
  allowed_branch: string;
  registration_open: boolean;
  max_upload_size_mb: number;
  require_admin_approval: boolean;
  allowed_divisions: string[];
  academic_years: string[];
}

function mapProfile(row: ProfileRow): User {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    studentId: row.student_id,
    branch: BRANCH_NAME,
    division: row.division,
    academicYear: row.academic_year,
    bio: row.bio ?? "",
    role: row.role,
    status: row.status,
    createdAt: row.created_at,
    approvedAt: row.approved_at ?? undefined,
    reviewedBy: row.reviewed_by ?? undefined,
  };
}

function mapResource(row: ResourceRow): AcademicResource {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    semester: row.semester,
    subject: row.subject,
    unit: row.unit,
    category: row.category,
    academicYear: row.academic_year,
    fileName: row.file_name,
    fileType: row.file_type,
    fileSizeBytes: Number(row.file_size_bytes),
    filePath: row.file_path,
    uploadedById: row.uploaded_by,
    uploadedByName: row.uploaded_by_name,
    uploadedByDivision: row.uploaded_by_division ?? undefined,
    uploadedAt: row.uploaded_at,
  };
}

function mapActivity(row: ActivityRow): ActivityEvent {
  return {
    id: row.id,
    type: row.type,
    actorId: row.actor_id ?? "system",
    actorName: row.actor_name,
    targetId: row.target_id ?? undefined,
    targetName: row.target_name ?? undefined,
    details: row.details,
    timestamp: row.timestamp,
  };
}

function mapSettings(row: SettingsRow): PlatformSettings {
  return {
    communityName: row.community_name,
    allowedBranch: BRANCH_NAME,
    registrationOpen: row.registration_open,
    maxUploadSizeMb: row.max_upload_size_mb,
    requireAdminApproval: row.require_admin_approval,
    allowedDivisions: row.allowed_divisions,
    academicYears: row.academic_years,
  };
}

export const supabaseDataService = {
  async fetchSettings(): Promise<PlatformSettings> {
    if (!supabase) return DEFAULT_SETTINGS;
    const { data, error } = await supabase
      .from("platform_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) return DEFAULT_SETTINGS;
    return mapSettings(data as SettingsRow);
  },

  async updateSettings(next: PlatformSettings): Promise<{ ok: boolean; message?: string }> {
    if (!supabase) return { ok: false, message: "Supabase not configured." };
    const { error } = await supabase
      .from("platform_settings")
      .update({
        community_name: next.communityName,
        registration_open: next.registrationOpen,
        max_upload_size_mb: next.maxUploadSizeMb,
        require_admin_approval: next.requireAdminApproval,
        allowed_divisions: next.allowedDivisions,
        academic_years: next.academicYears,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);

    if (error) return { ok: false, message: error.message };
    return { ok: true };
  },

  async fetchProfileById(userId: string): Promise<{
    profile: User | null;
    error?: string;
  }> {
    if (!supabase) return { profile: null, error: "Supabase not configured." };
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (error) return { profile: null, error: error.message };
    if (!data) return { profile: null };
    return { profile: mapProfile(data as ProfileRow) };
  },

  async fetchProfiles(): Promise<{ data: User[]; error?: string }> {
    if (!supabase) return { data: [], error: "Supabase not configured." };
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) return { data: [], error: error.message };
    return { data: ((data ?? []) as ProfileRow[]).map(mapProfile) };
  },

  async fetchResources(): Promise<{
    data: AcademicResource[];
    error?: string;
  }> {
    if (!supabase) return { data: [], error: "Supabase not configured." };
    const { data, error } = await supabase
      .from("resources")
      .select("*")
      .order("uploaded_at", { ascending: false });

    if (error) return { data: [], error: error.message };
    return { data: ((data ?? []) as ResourceRow[]).map(mapResource) };
  },

  async fetchActivities(): Promise<{
    data: ActivityEvent[];
    error?: string;
  }> {
    if (!supabase) return { data: [], error: "Supabase not configured." };
    const { data, error } = await supabase
      .from("activity_logs")
      .select("*")
      .order("timestamp", { ascending: false })
      .limit(150);

    if (error) return { data: [], error: error.message };
    return { data: ((data ?? []) as ActivityRow[]).map(mapActivity) };
  },

  async updateOwnProfile(
    userId: string,
    updates: {
      fullName: string;
      division: string;
      academicYear: string;
      bio: string;
    }
  ): Promise<{ ok: boolean; profile?: User; message?: string }> {
    if (!supabase) return { ok: false, message: "Supabase not configured." };
    const { data, error } = await supabase
      .from("profiles")
      .update({
        full_name: updates.fullName.trim(),
        division: updates.division,
        academic_year: updates.academicYear,
        bio: updates.bio.trim(),
      })
      .eq("id", userId)
      .select("*")
      .single();

    if (error || !data) {
      return { ok: false, message: error?.message ?? "Failed to update profile." };
    }
    return { ok: true, profile: mapProfile(data as ProfileRow) };
  },

  async reviewMembership(
    targetUserId: string,
    nextStatus: MembershipStatus,
    reviewerName: string
  ): Promise<{ ok: boolean; profile?: User; message?: string }> {
    if (!supabase) return { ok: false, message: "Supabase not configured." };

    const updatePayload: Record<string, unknown> = {
      status: nextStatus,
      reviewed_by: reviewerName,
    };
    if (nextStatus === "approved") {
      updatePayload.approved_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from("profiles")
      .update(updatePayload)
      .eq("id", targetUserId)
      .select("*")
      .single();

    if (error || !data) {
      return {
        ok: false,
        message: error?.message ?? "Failed to update membership status.",
      };
    }
    return { ok: true, profile: mapProfile(data as ProfileRow) };
  },

  async uploadResource(
    userId: string,
    payload: {
      title: string;
      description: string;
      semester: number;
      subject: string;
      unit: string;
      category: ResourceCategory;
      academicYear: string;
      file: File;
    }
  ): Promise<{ ok: boolean; resource?: AcademicResource; message?: string }> {
    if (!supabase) return { ok: false, message: "Supabase not configured." };

    const safeFileName = payload.file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const filePath = `${userId}/${Date.now()}_${safeFileName}`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, payload.file, {
        contentType: "application/pdf",
        upsert: false,
      });

    if (uploadError) {
      return { ok: false, message: uploadError.message };
    }

    const { data, error: insertError } = await supabase
      .from("resources")
      .insert({
        title: payload.title.trim(),
        description: payload.description.trim(),
        semester: payload.semester,
        subject: payload.subject,
        unit: payload.unit,
        category: payload.category,
        academic_year: payload.academicYear,
        file_name: payload.file.name,
        file_path: filePath,
        file_type: "PDF",
        file_size_bytes: payload.file.size,
      })
      .select("*")
      .single();

    if (insertError || !data) {
      // Roll back uploaded file if DB insert failed
      await supabase.storage.from(STORAGE_BUCKET).remove([filePath]);
      return {
        ok: false,
        message: insertError?.message ?? "Failed to save resource metadata.",
      };
    }

    return { ok: true, resource: mapResource(data as ResourceRow) };
  },

  async deleteResource(
    resource: AcademicResource
  ): Promise<{ ok: boolean; message?: string }> {
    if (!supabase) return { ok: false, message: "Supabase not configured." };

    const { error: dbError } = await supabase
      .from("resources")
      .delete()
      .eq("id", resource.id);

    if (dbError) {
      return { ok: false, message: dbError.message };
    }

    if (resource.filePath) {
      await supabase.storage.from(STORAGE_BUCKET).remove([resource.filePath]);
    }

    return { ok: true };
  },

  async getSignedResourceUrl(filePath: string): Promise<string | null> {
    if (!supabase || !filePath) return null;
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .createSignedUrl(filePath, 3600);

    if (error || !data?.signedUrl) return null;
    return data.signedUrl;
  },

  async downloadResourceBlob(
    filePath: string
  ): Promise<{ blob: Blob | null; error?: string }> {
    if (!supabase || !filePath) {
      return { blob: null, error: "Supabase Storage is not configured." };
    }
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .download(filePath);

    if (error || !data) {
      return {
        blob: null,
        error: error?.message ?? "Failed to download file from private storage.",
      };
    }
    return { blob: data };
  },
};
