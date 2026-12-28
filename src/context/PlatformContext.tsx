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
  MembershipStatus,
  PlatformSettings,
  ResourceCategory,
  StudentVisitor,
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

const STUDENT_NAME_STORAGE_KEY = "aidswale_student_name_v1";
const STUDENT_TOKEN_STORAGE_KEY = "aidswale_student_token_v1";
const STUDENT_CODE_STORAGE_KEY = "aidswale_student_code_v1";

function loadSavedStudentName(): string | null {
  try {
    const val = window.localStorage.getItem(STUDENT_NAME_STORAGE_KEY);
    return val && val.trim() ? val.trim() : null;
  } catch {
    return null;
  }
}

function loadSavedStudentToken(): string | null {
  try {
    const val = window.localStorage.getItem(STUDENT_TOKEN_STORAGE_KEY);
    return val && val.trim() ? val.trim() : null;
  } catch {
    return null;
  }
}

function loadSavedStudentCode(): string | null {
  try {
    const val = window.localStorage.getItem(STUDENT_CODE_STORAGE_KEY);
    return val && val.trim() ? val.trim() : null;
  } catch {
    return null;
  }
}

function createVisitorToken(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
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
  studentVisitors: StudentVisitor[];
  toggleBlockVisitor: (visitorId: string, blocked: boolean) => Promise<ActionResult>;
  removeStudentVisitor: (visitorId: string) => Promise<ActionResult>;
  settings: PlatformSettings;
  currentUser: User | null;
  studentName: string | null;
  studentCode: string | null;
  setStudentSessionName: (name: string, recordVisit?: boolean) => Promise<void>;
  clearStudentSession: () => void;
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
  const [studentVisitors, setStudentVisitors] = useState<StudentVisitor[]>([]);
  const [settings, setSettings] = useState<PlatformSettings>(DEFAULT_SETTINGS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [studentName, setStudentName] = useState<string | null>(() =>
    loadSavedStudentName()
  );
  const [studentCode, setStudentCode] = useState<string | null>(() =>
    loadSavedStudentCode()
  );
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

  const setStudentSessionName = useCallback(
    async (name: string, recordVisit = true) => {
      const clean = name.trim();
      if (!clean) return;
      const token = loadSavedStudentToken() ?? createVisitorToken();
      try {
        window.localStorage.setItem(STUDENT_NAME_STORAGE_KEY, clean);
        window.localStorage.setItem(STUDENT_TOKEN_STORAGE_KEY, token);
      } catch {
        // Ignore storage errors
      }
      setStudentName(clean);
      if (recordVisit) {
        const res = await supabaseDataService.recordStudentVisitor(token, clean);
        if (res.ok && res.studentCode) {
          try {
            window.localStorage.setItem(STUDENT_CODE_STORAGE_KEY, res.studentCode);
          } catch {
            // Ignore storage errors
          }
          setStudentCode(res.studentCode);
        } else if (!res.ok && res.error) {
          console.warn("Visitor log skipped:", res.error);
        }
      }
    },
    []
  );

  const clearStudentSession = useCallback(() => {
    try {
      window.localStorage.removeItem(STUDENT_NAME_STORAGE_KEY);
      window.localStorage.removeItem(STUDENT_TOKEN_STORAGE_KEY);
      window.localStorage.removeItem(STUDENT_CODE_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setStudentName(null);
    setStudentCode(null);
  }, []);

  const refreshWorkspaceData = useCallback(async () => {
    if (!supabase) return;
    const { data: sessionData } = await supabase.auth.getSession();
    const isSignedIn = Boolean(sessionData.session?.user);

    if (!isSignedIn) {
      const [nextSettings, resourcesRes] = await Promise.all([
        supabaseDataService.fetchSettings(),
        supabaseDataService.fetchResources(),
      ]);
      setSettings(nextSettings);
      setResources(resourcesRes.data);
      return;
    }

    const [
      nextSettings,
      profilesRes,
      resourcesRes,
      activitiesRes,
      visitorsRes,
    ] = await Promise.all([
      supabaseDataService.fetchSettings(),
      supabaseDataService.fetchProfiles(),
      supabaseDataService.fetchResources(),
      supabaseDataService.fetchActivities(),
      supabaseDataService.fetchStudentVisitors(),
    ]);

    setSettings(nextSettings);
    setUsers(profilesRes.data);
    setResources(resourcesRes.data);
    setActivities(activitiesRes.data);
    if (!visitorsRes.error) {
      setStudentVisitors(visitorsRes.data);
    }

    const firstError =
      profilesRes.error ?? resourcesRes.error ?? activitiesRes.error;
    if (firstError) {
      pushToast({
        title: "Database Access Error",
        description: firstError,
        variant: "error",
      });
    }
  }, [pushToast]);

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
      const [nextSettings, resourcesRes] = await Promise.all([
        supabaseDataService.fetchSettings(),
        supabaseDataService.fetchResources(),
      ]);
      if (mounted) {
        setSettings(nextSettings);
        setResources(resourcesRes.data);
      }

      const savedToken = loadSavedStudentToken();
      const savedName = loadSavedStudentName();
      if (mounted && savedName) {
        if (savedToken) {
          const visitorCheck =
            await supabaseDataService.touchStudentVisitor(savedToken);
          if (mounted && !visitorCheck.active) {
            clearStudentSession();
            if (visitorCheck.blocked) {
              pushToast({
                title: "Access Blocked",
                description:
                  "Your student access has been blocked by the administrator.",
                variant: "error",
              });
            }
          } else if (mounted && visitorCheck.studentCode) {
            try {
              window.localStorage.setItem(
                STUDENT_CODE_STORAGE_KEY,
                visitorCheck.studentCode
              );
            } catch {
              // Ignore storage errors
            }
            setStudentCode(visitorCheck.studentCode);
          }
        } else {
          const newToken = createVisitorToken();
          try {
            window.localStorage.setItem(STUDENT_TOKEN_STORAGE_KEY, newToken);
          } catch {
            // Ignore storage errors
          }
          await supabaseDataService.recordStudentVisitor(newToken, savedName);
        }
      }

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
  }, [clearStudentSession, loadAuthenticatedProfile]);

  // Re-verify visitor session on window focus so admin revocation takes effect immediately
  useEffect(() => {
    if (!supabase || !studentName || currentUser) return;
    const handleFocus = async () => {
      const token = loadSavedStudentToken();
      if (!token) return;
      const check = await supabaseDataService.touchStudentVisitor(token);
      if (!check.active) {
        clearStudentSession();
        pushToast({
          title: check.blocked ? "Access Blocked" : "Visitor Session Ended",
          description: check.blocked
            ? "Your student access has been blocked by the administrator."
            : "Please enter your name again to continue.",
          variant: check.blocked ? "error" : "default",
        });
      }
    };
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [clearStudentSession, currentUser, pushToast, studentName]);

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
    clearStudentSession();
    setCurrentUser(null);
    setUsers([]);
    setActivities([]);
    pushToast({
      title: "Signed out",
      description: "Your session has been cleared.",
    });
  }, [clearStudentSession, pushToast]);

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
      const canUploadAsProfile =
        Boolean(currentUser) &&
        (currentUser?.role === "admin" || currentUser?.status === "approved");
      const visitorToken = loadSavedStudentToken();

      if (!canUploadAsProfile && (!studentName || !visitorToken)) {
        return { ok: false, message: "Please enter your name first." };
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

      const res =
        canUploadAsProfile && currentUser
          ? await supabaseDataService.uploadResource(currentUser.id, payload)
          : await supabaseDataService.uploadStudentResource(
              visitorToken!,
              payload
            );

      if (!res.ok || !res.resource) {
        if (
          !canUploadAsProfile &&
          res.message &&
          res.message.toLowerCase().includes("blocked")
        ) {
          clearStudentSession();
        }
        return {
          ok: false,
          message: res.message ?? "Upload failed.",
        };
      }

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
    [
      clearStudentSession,
      currentUser,
      pushToast,
      refreshWorkspaceData,
      settings.maxUploadSizeMb,
      studentName,
    ]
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

      await refreshWorkspaceData();

      pushToast({
        title: "Resource Removed",
        description: `"${target.title}" was deleted from the library.`,
      });

      return { ok: true, message: "Resource removed." };
    },
    [currentUser, pushToast, refreshWorkspaceData, resources]
  );

  const toggleBlockVisitor = useCallback(
    async (visitorId: string, blocked: boolean): Promise<ActionResult> => {
      if (!currentUser || currentUser.role !== "admin") {
        return { ok: false, message: "Administrator authorization required." };
      }
      const target = studentVisitors.find((v) => v.id === visitorId);
      const res = await supabaseDataService.setStudentVisitorBlocked(
        visitorId,
        blocked
      );
      if (!res.ok) {
        pushToast({
          title: "Action Failed",
          description: res.error ?? "Could not update visitor status.",
          variant: "error",
        });
        return { ok: false, message: res.error ?? "Action failed." };
      }

      setStudentVisitors((prev) =>
        prev.map((v) =>
          v.id === visitorId ? { ...v, isBlocked: blocked } : v
        )
      );
      pushToast({
        title: blocked ? "Student Blocked" : "Student Unblocked",
        description: target
          ? `${target.visitorName} (${target.studentCode}) is now ${blocked ? "blocked from accessing or uploading" : "allowed to access and upload"}.`
          : `Visitor ${blocked ? "blocked" : "unblocked"}.`,
        variant: blocked ? "error" : "success",
      });

      return { ok: true, message: blocked ? "Visitor blocked." : "Visitor unblocked." };
    },
    [currentUser, pushToast, studentVisitors]
  );

  const removeStudentVisitor = useCallback(
    async (visitorId: string): Promise<ActionResult> => {
      if (!currentUser || currentUser.role !== "admin") {
        return { ok: false, message: "Administrator authorization required." };
      }
      const target = studentVisitors.find((v) => v.id === visitorId);
      const res = await supabaseDataService.removeStudentVisitor(visitorId);
      if (!res.ok) {
        pushToast({
          title: "Remove Failed",
          description: res.error ?? "Could not remove visitor.",
          variant: "error",
        });
        return { ok: false, message: res.error ?? "Remove failed." };
      }

      setStudentVisitors((prev) => prev.filter((v) => v.id !== visitorId));
      pushToast({
        title: "Visitor Removed",
        description: target
          ? `"${target.visitorName}" was removed and their visitor session has been revoked.`
          : "Visitor session has been revoked.",
        variant: "success",
      });

      return { ok: true, message: "Visitor removed." };
    },
    [currentUser, pushToast, studentVisitors]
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

  const value: PlatformContextValue = useMemo(
    () => ({
      users,
      students,
      approvedMembers,
      pendingRequests,
      rejectedUsers,
      suspendedUsers,
      resources,
      activities,
      studentVisitors,
      toggleBlockVisitor,
      removeStudentVisitor,
      settings,
      currentUser,
      studentName,
      studentCode,
      setStudentSessionName,
      clearStudentSession,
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
    }),
    [
      users,
      students,
      approvedMembers,
      pendingRequests,
      rejectedUsers,
      suspendedUsers,
      resources,
      activities,
      studentVisitors,
      toggleBlockVisitor,
      removeStudentVisitor,
      settings,
      currentUser,
      studentName,
      studentCode,
      setStudentSessionName,
      clearStudentSession,
      authLoading,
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
    ]
  );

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
