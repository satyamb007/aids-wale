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
  StudentVisitor,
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

interface VisitorRow {
  id: string;
  student_code?: string | null;
  visitor_name: string;
  is_blocked?: boolean;
  first_visited_at?: string;
  last_visited_at?: string;
  visited_at?: string;
}

function mapVisitor(row: VisitorRow): StudentVisitor {
  const fallback = row.visited_at ?? new Date().toISOString();
  return {
    id: row.id,
    studentCode:
      row.student_code ?? `AIDS-${row.id.replace(/-/g, "").slice(0, 6).toUpperCase()}`,
    visitorName: row.visitor_name,
    isBlocked: Boolean(row.is_blocked),
    firstVisitedAt: row.first_visited_at ?? fallback,
    lastVisitedAt: row.last_visited_at ?? fallback,
  };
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

  async uploadStudentResource(
    visitorToken: string,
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

    const check = await this.touchStudentVisitor(visitorToken);
    if (!check.active) {
      return {
        ok: false,
        message: check.blocked
          ? "Your access has been blocked by the administrator."
          : "Your student session is no longer active. Please enter your name again.",
      };
    }

    const safeFileName = payload.file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const filePath = `visitors/${visitorToken}/${Date.now()}_${safeFileName}`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, payload.file, {
        contentType: "application/pdf",
        upsert: false,
      });

    if (uploadError) {
      return { ok: false, message: uploadError.message };
    }

    const { data, error: rpcError } = await supabase.rpc(
      "create_student_resource",
      {
        p_visitor_token: visitorToken,
        p_title: payload.title.trim(),
        p_description: payload.description.trim(),
        p_semester: payload.semester,
        p_subject: payload.subject,
        p_unit: payload.unit,
        p_category: payload.category,
        p_academic_year: payload.academicYear,
        p_file_name: payload.file.name,
        p_file_path: filePath,
        p_file_size_bytes: payload.file.size,
      }
    );

    if (rpcError || !data) {
      return {
        ok: false,
        message: rpcError?.message ?? "Failed to save uploaded PDF metadata.",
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

  async recordStudentVisitor(
    visitorToken: string,
    visitorName: string
  ): Promise<{ ok: boolean; studentCode?: string; error?: string }> {
    if (!supabase) return { ok: false, error: "Supabase not configured." };
    const clean = visitorName.trim();
    if (clean.length < 2) {
      return { ok: false, error: "Name must be at least 2 characters." };
    }
    const { data, error } = await supabase.rpc("register_student_visitor", {
      p_visitor_token: visitorToken,
      p_visitor_name: clean,
    });

    if (error) return { ok: false, error: error.message };
    const payload = data as { student_code?: string } | null;
    return { ok: true, studentCode: payload?.student_code };
  },

  async touchStudentVisitor(visitorToken: string): Promise<{
    active: boolean;
    blocked?: boolean;
    studentCode?: string;
    visitorName?: string;
    error?: string;
  }> {
    if (!supabase || !visitorToken) {
      return { active: true };
    }
    const { data, error } = await supabase.rpc("touch_student_visitor", {
      p_visitor_token: visitorToken,
    });

    if (error) {
      return { active: true, error: error.message };
    }
    const payload = data as {
      active?: boolean;
      blocked?: boolean;
      student_code?: string;
      visitor_name?: string;
    } | null;
    if (payload && payload.active === false) {
      return {
        active: false,
        blocked: Boolean(payload.blocked),
        visitorName: payload.visitor_name,
      };
    }
    return {
      active: true,
      blocked: false,
      studentCode: payload?.student_code,
      visitorName: payload?.visitor_name,
    };
  },

  async fetchStudentVisitors(): Promise<{
    data: StudentVisitor[];
    error?: string;
  }> {
    if (!supabase) return { data: [], error: "Supabase not configured." };
    const { data, error } = await supabase
      .from("student_visitors")
      .select("*")
      .order("last_visited_at", { ascending: false })
      .limit(200);

    if (error) return { data: [], error: error.message };
    return { data: ((data ?? []) as VisitorRow[]).map(mapVisitor) };
  },

  async setStudentVisitorBlocked(
    visitorId: string,
    blocked: boolean
  ): Promise<{ ok: boolean; error?: string }> {
    if (!supabase) return { ok: false, error: "Supabase not configured." };
    const { error } = await supabase
      .from("student_visitors")
      .update({ is_blocked: blocked })
      .eq("id", visitorId);

    if (error) return { ok: false, error: error.message };
    return { ok: true };
  },

  async removeStudentVisitor(
    visitorId: string
  ): Promise<{ ok: boolean; error?: string }> {
    if (!supabase) return { ok: false, error: "Supabase not configured." };
    const { error } = await supabase
      .from("student_visitors")
      .delete()
      .eq("id", visitorId);

    if (error) return { ok: false, error: error.message };
    return { ok: true };
  },
};
