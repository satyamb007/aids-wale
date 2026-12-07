import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { authService } from "@/services/authService";
import { DEFAULT_SETTINGS } from "@/services/platformService";
import { supabaseDataService } from "@/services/supabaseDataService";
import type {
  AcademicResource,
  ActivityEvent,
  ActivityType,
  MembershipStatus,
  PlatformSettings,
  ResourceCategory,
  ToastItem,
  User,
} from "@/types";

export interface RegisterPayload {
  fullName: string;
  email: string;
  studentId: string;
  division: string;
  academicYear: string;
  password: string;
}

export interface UploadResourcePayload {
  title: string;
  description: string;
  semester: number;
  subject: string;
  unit: string;
  category: ResourceCategory;
  academicYear: string;
  file: File;
}

interface ActionResult {
  ok: boolean;
  message: string;
  user?: User;
}

interface PlatformContextValue {
  users: User[];
  students: User[];
  approvedMembers: User[];
  pendingRequests: User[];
  rejectedUsers: User[];
  suspendedUsers: User[];
  resources: AcademicResource[];
  activities: ActivityEvent[];
  settings: PlatformSettings;
  currentUser: User | null;
  authLoading: boolean;
  supabaseConfigured: boolean;
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;
  refreshWorkspaceData: () => Promise<void>;
  registerStudent: (payload: RegisterPayload) => Promise<ActionResult>;
  loginUser: (email: string, password: string) => Promise<ActionResult>;
  logout: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<ActionResult>;
  resetPasswordForEmail: (
    email: string,
    newPassword: string
  ) => Promise<ActionResult>;
  updateOwnProfile: (updates: {
    fullName: string;
    division: string;
    academicYear: string;
    bio: string;
  }) => Promise<ActionResult>;
  reviewMembership: (
    targetUserId: string,
    nextStatus: MembershipStatus
  ) => Promise<ActionResult>;
  uploadResource: (
    payload: UploadResourcePayload
  ) => Promise<{ ok: boolean; message: string; resource?: AcademicResource }>;
  deleteResource: (resourceId: string) => Promise<ActionResult>;
  updateSettings: (next: PlatformSettings) => Promise<ActionResult>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

export const PlatformProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [users, setUsers] = useState<User[]>([]);
  const [resources, setResources] = useState<AcademicResource[]>([]);
  const [activities, setActivities] = useState<ActivityEvent[]>([]);
  const [settings, setSettings] = useState<PlatformSettings>(DEFAULT_SETTINGS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastItem, "id">) => {
    const id = makeId("toast");
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const refreshWorkspaceData = useCallback(async () => {
    if (!supabase) return;
    const [nextSettings, nextProfiles, nextResources, nextActivities] =
      await Promise.all([
        supabaseDataService.fetchSettings(),
        supabaseDataService.fetchProfiles(),
        supabaseDataService.fetchResources(),
        supabaseDataService.fetchActivities(),
      ]);

    setSettings(nextSettings);
    setUsers(nextProfiles);
    setResources(nextResources);
    setActivities(nextActivities);
  }, []);

  const loadAuthenticatedProfile = useCallback(
    async (userId: string): Promise<User | null> => {
      const { profile, error } = await supabaseDataService.fetchProfileById(
        userId
      );
      if (error) {
        pushToast({
          title: "Database Schema Required",
          description: error,
          variant: "error",
        });
        return null;
      }
      setCurrentUser(profile);
      await refreshWorkspaceData();
      return profile;
    },
    [pushToast, refreshWorkspaceData]
  );

  // Sync Supabase Auth session & public.profiles (never trusts user_metadata for role/status)
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;

    const init = async () => {
      setAuthLoading(true);
      const nextSettings = await supabaseDataService.fetchSettings();
      if (mounted) setSettings(nextSettings);

      const { data } = await supabase!.auth.getSession();
      if (mounted && data.session?.user) {
        await loadAuthenticatedProfile(data.session.user.id);
      } else if (mounted) {
        setCurrentUser(null);
      }
      if (mounted) setAuthLoading(false);
    };

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        loadAuthenticatedProfile(session.user.id);
      } else {
        setCurrentUser(null);
        setUsers([]);
        setResources([]);
        setActivities([]);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadAuthenticatedProfile]);

  const students = useMemo(
    () => users.filter((u) => u.role === "student"),
    [users]
  );

  const approvedMembers = useMemo(
    () => students.filter((u) => u.status === "approved"),
    [students]
  );

  const pendingRequests = useMemo(
    () => students.filter((u) => u.status === "pending"),
    [students]
  );

  const rejectedUsers = useMemo(
    () => students.filter((u) => u.status === "rejected"),
    [students]
  );

  const suspendedUsers = useMemo(
    () => students.filter((u) => u.status === "suspended"),
    [students]
  );

  const registerStudent = useCallback(
    async (payload: RegisterPayload): Promise<ActionResult> => {
      if (!authService.isReady()) {
        return {
          ok: false,
          message:
            "Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.",
        };
      }

      if (!settings.registrationOpen) {
        return {
          ok: false,
          message:
            "New student registrations are currently paused by the administrator.",
        };
      }

      const sbRes = await authService.signUp(payload);
      if (!sbRes.ok) {
        return { ok: false, message: sbRes.message };
      }

      const requiresEmailConfirmation = !sbRes.data.session;
      if (sbRes.data.session?.user) {
        await loadAuthenticatedProfile(sbRes.data.session.user.id);
      }

      pushToast({
        title: "Application Submitted",
        description: requiresEmailConfirmation
          ? "Check your college email to verify your address while awaiting admin approval."
          : "Your account is waiting for administrator approval.",
        variant: "success",
      });

      return {
        ok: true,
        message:
          "Your application has been submitted successfully. Your account is waiting for administrator approval.",
      };
    },
    [loadAuthenticatedProfile, pushToast, settings.registrationOpen]
  );

  const loginUser = useCallback(
    async (email: string, password: string): Promise<ActionResult> => {
      if (!authService.isReady()) {
        return {
          ok: false,
          message:
            "Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.",
        };
      }

      const normalizedEmail = email.trim().toLowerCase();
      const sbRes = await authService.signIn(normalizedEmail, password);
      if (!sbRes.ok) {
        return { ok: false, message: sbRes.message };
      }

      const profile = await loadAuthenticatedProfile(sbRes.data.user.id);
      if (!profile) {
        return {
          ok: false,
          message:
            "Signed in to Auth, but no profile record was found in public.profiles. Ensure the database schema migration has been executed.",
        };
      }

      pushToast({
        title: `Signed in as ${profile.fullName}`,
        description:
          profile.role === "admin"
            ? "Administrator session active."
            : profile.status === "approved"
              ? "Welcome back to AIDS WALE."
              : `Account status: ${profile.status}.`,
        variant: "success",
      });

      return {
        ok: true,
        message: "Signed in successfully.",
        user: profile,
      };
    },
    [loadAuthenticatedProfile, pushToast]
  );

  const logout = useCallback(async () => {
    await authService.signOut();
    setCurrentUser(null);
    setUsers([]);
    setResources([]);
    setActivities([]);
    pushToast({
      title: "Logged out",
      description: "Your session has been cleared.",
    });
  }, [pushToast]);

  const sendPasswordReset = useCallback(
    async (email: string): Promise<ActionResult> => {
      if (!authService.isReady()) {
        return {
          ok: false,
          message: "Supabase is not configured.",
        };
      }

      const normalizedEmail = email.trim().toLowerCase();
      const sbRes = await authService.sendPasswordReset(normalizedEmail);
      if (!sbRes.ok) {
        return { ok: false, message: sbRes.message };
      }
      pushToast({
        title: "Recovery Email Sent",
        description: `Check ${normalizedEmail} for the password reset link.`,
        variant: "success",
      });
      return {
        ok: true,
        message: `Password reset email sent to ${normalizedEmail}.`,
      };
    },
    [pushToast]
  );

  const resetPasswordForEmail = useCallback(
    async (_email: string, newPassword: string): Promise<ActionResult> => {
      if (!authService.isReady()) {
        return { ok: false, message: "Supabase is not configured." };
      }
      const sbRes = await authService.updatePassword(newPassword);
      if (!sbRes.ok) {
        return { ok: false, message: sbRes.message };
      }
      pushToast({
        title: "Password Updated",
        description: "Your password has been updated securely.",
        variant: "success",
      });
      return { ok: true, message: "Password updated successfully." };
    },
    [pushToast]
  );

  const updateOwnProfile = useCallback(
    async (updates: {
      fullName: string;
      division: string;
      academicYear: string;
      bio: string;
    }): Promise<ActionResult> => {
      if (!currentUser) {
        return { ok: false, message: "Authentication required." };
      }
      if (!updates.fullName.trim()) {
        return { ok: false, message: "Full name cannot be empty." };
      }

      const res = await supabaseDataService.updateOwnProfile(
        currentUser.id,
        updates
      );
      if (!res.ok || !res.profile) {
        pushToast({
          title: "Update Failed",
          description: res.message ?? "Could not update profile.",
          variant: "error",
        });
        return { ok: false, message: res.message ?? "Update failed." };
      }

      setCurrentUser(res.profile);
      await supabaseDataService.logActivity({
        type: "profile_updated",
        actorId: res.profile.id,
        actorName: res.profile.fullName,
        details: `${res.profile.fullName} updated their profile details.`,
      });
      await refreshWorkspaceData();

      pushToast({
        title: "Profile Saved",
        description: "Your permitted account details were updated.",
        variant: "success",
      });
      return { ok: true, message: "Profile updated.", user: res.profile };
    },
    [currentUser, pushToast, refreshWorkspaceData]
  );

  const reviewMembership = useCallback(
    async (
      targetUserId: string,
      nextStatus: MembershipStatus
    ): Promise<ActionResult> => {
      if (!currentUser || currentUser.role !== "admin") {
        return {
          ok: false,
          message:
            "Unauthorized: only the administrator can modify membership status.",
        };
      }

      const target = users.find(
        (u) => u.id === targetUserId && u.role === "student"
      );
      if (!target) {
        return { ok: false, message: "Student record not found." };
      }

      const res = await supabaseDataService.reviewMembership(
        targetUserId,
        nextStatus,
        currentUser.fullName
      );
      if (!res.ok) {
        pushToast({
          title: "Action Failed",
          description: res.message ?? "Database rejected status change.",
          variant: "error",
        });
        return { ok: false, message: res.message ?? "Action failed." };
      }

      const typeMap: Record<MembershipStatus, ActivityType> = {
        approved:
          target.status === "suspended"
            ? "member_reactivated"
            : "member_approved",
        rejected: "member_rejected",
        suspended: "member_suspended",
        pending: "registration_submitted",
      };

      await supabaseDataService.logActivity({
        type: typeMap[nextStatus],
        actorId: currentUser.id,
        actorName: currentUser.fullName,
        targetId: target.id,
        targetName: target.fullName,
        details: `${currentUser.fullName} set ${target.fullName} (${target.studentId}) status to ${nextStatus}.`,
      });

      await refreshWorkspaceData();

      pushToast({
        title: `Member ${nextStatus}`,
        description: `${target.fullName} is now ${nextStatus}.`,
        variant:
          nextStatus === "rejected" || nextStatus === "suspended"
            ? "error"
            : "success",
      });

      return {
        ok: true,
        message: `${target.fullName} marked as ${nextStatus}.`,
      };
    },
    [currentUser, pushToast, refreshWorkspaceData, users]
  );

  const uploadResource = useCallback(
    async (
      payload: UploadResourcePayload
    ): Promise<{ ok: boolean; message: string; resource?: AcademicResource }> => {
      if (!currentUser) {
        return { ok: false, message: "Please sign in first." };
      }
      if (currentUser.role !== "admin" && currentUser.status !== "approved") {
        return {
          ok: false,
          message: "Only approved community members can upload resources.",
        };
      }

      const isPdf =
        payload.file.type === "application/pdf" ||
        payload.file.name.toLowerCase().endsWith(".pdf");
      if (!isPdf) {
        return { ok: false, message: "Only PDF documents (.pdf) are supported." };
      }

      const maxBytes = settings.maxUploadSizeMb * 1024 * 1024;
      if (payload.file.size > maxBytes) {
        return {
          ok: false,
          message: `File exceeds the ${settings.maxUploadSizeMb} MB limit.`,
        };
      }

      const res = await supabaseDataService.uploadResource(
        currentUser.id,
        payload
      );
      if (!res.ok || !res.resource) {
        return {
          ok: false,
          message: res.message ?? "Upload failed.",
        };
      }

      await supabaseDataService.logActivity({
        type: "resource_uploaded",
        actorId: currentUser.id,
        actorName: currentUser.fullName,
        targetId: res.resource.id,
        targetName: res.resource.title,
        details: `${currentUser.fullName} uploaded "${res.resource.title}" (${res.resource.subject}, Sem ${res.resource.semester}).`,
      });

      await refreshWorkspaceData();

      pushToast({
        title: "Resource Published",
        description: `"${res.resource.title}" is now visible in the library.`,
        variant: "success",
      });

      return {
        ok: true,
        message: "Resource uploaded successfully.",
        resource: res.resource,
      };
    },
    [currentUser, pushToast, refreshWorkspaceData, settings.maxUploadSizeMb]
  );

  const deleteResource = useCallback(
    async (resourceId: string): Promise<ActionResult> => {
      if (!currentUser) {
        return { ok: false, message: "Authentication required." };
      }
      const target = resources.find((r) => r.id === resourceId);
      if (!target) {
        return { ok: false, message: "Resource not found." };
      }

      const res = await supabaseDataService.deleteResource(target);
      if (!res.ok) {
        pushToast({
          title: "Delete Failed",
          description: res.message ?? "Could not delete resource.",
          variant: "error",
        });
        return { ok: false, message: res.message ?? "Delete failed." };
      }

      await supabaseDataService.logActivity({
        type: "resource_removed",
        actorId: currentUser.id,
        actorName: currentUser.fullName,
        targetId: target.id,
        targetName: target.title,
        details: `${currentUser.fullName} removed "${target.title}".`,
      });

      await refreshWorkspaceData();

      pushToast({
        title: "Resource Removed",
        description: `"${target.title}" was deleted from the library.`,
      });

      return { ok: true, message: "Resource removed." };
    },
    [currentUser, pushToast, refreshWorkspaceData, resources]
  );

  const updateSettings = useCallback(
    async (next: PlatformSettings): Promise<ActionResult> => {
      if (!currentUser || currentUser.role !== "admin") {
        return { ok: false, message: "Administrator authorization required." };
      }

      const res = await supabaseDataService.updateSettings(next);
      if (!res.ok) {
        pushToast({
          title: "Settings Update Failed",
          description: res.message ?? "Could not save settings.",
          variant: "error",
        });
        return { ok: false, message: res.message ?? "Update failed." };
      }

      setSettings(next);
      await supabaseDataService.logActivity({
        type: "settings_updated",
        actorId: currentUser.id,
        actorName: currentUser.fullName,
        details: `${currentUser.fullName} updated community configuration settings.`,
      });
      await refreshWorkspaceData();

      pushToast({
        title: "Settings Updated",
        description: "Platform rules saved to Supabase.",
        variant: "success",
      });
      return { ok: true, message: "Settings updated." };
    },
    [currentUser, pushToast, refreshWorkspaceData]
  );

  const value: PlatformContextValue = {
    users,
    students,
    approvedMembers,
    pendingRequests,
    rejectedUsers,
    suspendedUsers,
    resources,
    activities,
    settings,
    currentUser,
    authLoading,
    supabaseConfigured: isSupabaseConfigured,
    toasts,
    pushToast,
    dismissToast,
    refreshWorkspaceData,
    registerStudent,
    loginUser,
    logout,
    sendPasswordReset,
    resetPasswordForEmail,
    updateOwnProfile,
    reviewMembership,
    uploadResource,
    deleteResource,
    updateSettings,
  };

  return (
    <PlatformContext.Provider value={value}>
      {children}
    </PlatformContext.Provider>
  );
};

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error("usePlatform must be used within a PlatformProvider");
  }
  return ctx;
}
