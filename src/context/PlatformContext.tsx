import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { BRANCH_NAME } from "@/data/curriculum";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { authService } from "@/services/authService";
import {
  DEFAULT_SETTINGS,
  localHash,
  platformService,
  ROOT_ADMIN_ACCOUNT,
} from "@/services/platformService";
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
  supabaseConfigured: boolean;
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;
  registerStudent: (payload: RegisterPayload) => Promise<ActionResult>;
  loginUser: (
    email: string,
    password: string,
    remember?: boolean
  ) => Promise<ActionResult>;
  loginAsAdminPreview: () => ActionResult;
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
  }) => ActionResult;
  reviewMembership: (
    targetUserId: string,
    nextStatus: MembershipStatus
  ) => ActionResult;
  uploadResource: (
    payload: UploadResourcePayload
  ) => Promise<{ ok: boolean; message: string; resource?: AcademicResource }>;
  deleteResource: (resourceId: string) => ActionResult;
  updateSettings: (next: PlatformSettings) => void;
  resetPrototypeWorkspace: () => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

function readFileAsDataUrl(file: File): Promise<string | undefined> {
  return new Promise((resolve) => {
    // Inline data URL up to 2.5 MB for refresh-safe frontend preview; larger files use ObjectURL
    if (file.size > 2.5 * 1024 * 1024) {
      resolve(URL.createObjectURL(file));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      resolve(typeof reader.result === "string" ? reader.result : undefined);
    };
    reader.onerror = () => resolve(URL.createObjectURL(file));
    reader.readAsDataURL(file);
  });
}

export const PlatformProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [users, setUsers] = useState<User[]>(() => platformService.loadUsers());
  const [resources, setResources] = useState<AcademicResource[]>(() =>
    platformService.loadResources()
  );
  const [activities, setActivities] = useState<ActivityEvent[]>(() =>
    platformService.loadActivities()
  );
  const [settings, setSettings] = useState<PlatformSettings>(() =>
    platformService.loadSettings()
  );
  const [sessionUserId, setSessionUserId] = useState<string | null>(() =>
    platformService.loadSessionUserId()
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    platformService.saveUsers(users);
  }, [users]);

  useEffect(() => {
    platformService.saveResources(resources);
  }, [resources]);

  useEffect(() => {
    platformService.saveActivities(activities);
  }, [activities]);

  useEffect(() => {
    platformService.saveSettings(settings);
  }, [settings]);

  // Sync active Supabase Auth session when configured
  useEffect(() => {
    if (!supabase) return;

    const syncSupabaseUser = (sbUser: {
      id: string;
      email?: string;
      created_at?: string;
      user_metadata?: Record<string, unknown>;
    } | null) => {
      if (!sbUser) return;
      const meta = sbUser.user_metadata ?? {};
      const email = (sbUser.email ?? "").toLowerCase();

      setUsers((prev) => {
        const existing = prev.find(
          (u) => u.id === sbUser.id || u.email.toLowerCase() === email
        );
        if (existing) {
          return prev;
        }
        const hydrated: User = {
          id: sbUser.id,
          fullName:
            typeof meta.full_name === "string" && meta.full_name
              ? meta.full_name
              : email.split("@")[0] || "Student",
          email,
          studentId:
            typeof meta.student_id === "string" && meta.student_id
              ? meta.student_id
              : "PENDING-ID",
          branch: BRANCH_NAME,
          division:
            typeof meta.division === "string" ? meta.division : "SE-AIDS-A",
          academicYear:
            typeof meta.academic_year === "string"
              ? meta.academic_year
              : "2026-27",
          role: meta.role === "admin" ? "admin" : "student",
          status:
            meta.status === "approved" ||
            meta.status === "rejected" ||
            meta.status === "suspended"
              ? meta.status
              : "pending",
          bio: "",
          createdAt: sbUser.created_at ?? new Date().toISOString(),
          passwordHash: "supabase-auth",
        };
        return [hydrated, ...prev];
      });

      setSessionUserId((prevUid) => {
        if (prevUid === ROOT_ADMIN_ACCOUNT.id) return prevUid;
        platformService.saveSessionUserId(sbUser.id);
        return sbUser.id;
      });
    };

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        syncSupabaseUser(data.session.user);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        syncSupabaseUser(session.user);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, "id">) => {
      const id = makeId("toast");
      setToasts((prev) => [...prev, { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const appendActivity = useCallback(
    (
      type: ActivityType,
      actor: { id: string; name: string },
      details: string,
      target?: { id: string; name: string }
    ) => {
      const event: ActivityEvent = {
        id: makeId("act"),
        type,
        actorId: actor.id,
        actorName: actor.name,
        targetId: target?.id,
        targetName: target?.name,
        details,
        timestamp: new Date().toISOString(),
      };
      setActivities((prev) => [event, ...prev]);
    },
    []
  );

  const currentUser = useMemo(() => {
    if (!sessionUserId) return null;
    return users.find((u) => u.id === sessionUserId) ?? null;
  }, [users, sessionUserId]);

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
      if (!settings.registrationOpen) {
        return {
          ok: false,
          message:
            "New student registrations are currently paused by the administrator.",
        };
      }

      const normalizedEmail = payload.email.trim().toLowerCase();
      const normalizedPrn = payload.studentId.trim().toUpperCase();

      if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        return {
          ok: false,
          message: "An account with this college email is already registered.",
        };
      }

      if (users.some((u) => u.studentId.toUpperCase() === normalizedPrn)) {
        return {
          ok: false,
          message:
            "This Student ID / PRN is already associated with an application.",
        };
      }

      let resolvedUserId = makeId("stu");
      let requiresEmailConfirmation = false;

      if (authService.isReady()) {
        const sbRes = await authService.signUp(payload);
        if (!sbRes.ok) {
          return { ok: false, message: sbRes.message };
        }
        if (sbRes.data.user?.id) {
          resolvedUserId = sbRes.data.user.id;
        }
        requiresEmailConfirmation = !sbRes.data.session;
      }

      const newUser: User = {
        id: resolvedUserId,
        fullName: payload.fullName.trim(),
        email: normalizedEmail,
        studentId: normalizedPrn,
        branch: BRANCH_NAME,
        division: payload.division,
        academicYear: payload.academicYear,
        role: "student",
        status: "pending",
        bio: "",
        createdAt: new Date().toISOString(),
        passwordHash: authService.isReady()
          ? "supabase-auth"
          : localHash(payload.password),
      };

      setUsers((prev) => [newUser, ...prev]);
      setSessionUserId(newUser.id);
      platformService.saveSessionUserId(newUser.id);

      appendActivity(
        "registration_submitted",
        { id: newUser.id, name: newUser.fullName },
        `${newUser.fullName} (${newUser.studentId}, ${newUser.division}) submitted membership application.`
      );

      pushToast({
        title: "Application Submitted",
        description: requiresEmailConfirmation
          ? "Check your email to confirm your address while awaiting admin approval."
          : "Waiting for administrator approval.",
        variant: "success",
      });

      return {
        ok: true,
        message:
          "Your application has been submitted successfully. Your account is waiting for administrator approval.",
        user: newUser,
      };
    },
    [appendActivity, pushToast, settings.registrationOpen, users]
  );

  const loginUser = useCallback(
    async (email: string, password: string): Promise<ActionResult> => {
      const normalizedEmail = email.trim().toLowerCase();

      if (authService.isReady()) {
        const sbRes = await authService.signIn(normalizedEmail, password);
        if (!sbRes.ok) {
          return { ok: false, message: sbRes.message };
        }

        const sbUser = sbRes.data.user;
        const meta = sbUser.user_metadata ?? {};
        const existing = users.find(
          (u) =>
            u.id === sbUser.id || u.email.toLowerCase() === normalizedEmail
        );

        const resolvedUser: User = existing ?? {
          id: sbUser.id,
          fullName:
            typeof meta.full_name === "string" && meta.full_name
              ? meta.full_name
              : normalizedEmail.split("@")[0] || "Student",
          email: normalizedEmail,
          studentId:
            typeof meta.student_id === "string" && meta.student_id
              ? meta.student_id
              : "PENDING-ID",
          branch: BRANCH_NAME,
          division:
            typeof meta.division === "string" ? meta.division : "SE-AIDS-A",
          academicYear:
            typeof meta.academic_year === "string"
              ? meta.academic_year
              : "2026-27",
          role: meta.role === "admin" ? "admin" : "student",
          status:
            meta.status === "approved" ||
            meta.status === "rejected" ||
            meta.status === "suspended"
              ? meta.status
              : "pending",
          bio: "",
          createdAt: sbUser.created_at ?? new Date().toISOString(),
          passwordHash: "supabase-auth",
        };

        if (!existing) {
          setUsers((prev) => [resolvedUser, ...prev]);
        }

        setSessionUserId(resolvedUser.id);
        platformService.saveSessionUserId(resolvedUser.id);

        pushToast({
          title: `Signed in as ${resolvedUser.fullName}`,
          description:
            resolvedUser.role === "admin"
              ? "Administrator session active."
              : resolvedUser.status === "approved"
                ? "Welcome back to AIDS WALE."
                : `Account status: ${resolvedUser.status}.`,
          variant: "success",
        });

        return {
          ok: true,
          message: "Signed in successfully.",
          user: resolvedUser,
        };
      }

      const found = users.find((u) => u.email.toLowerCase() === normalizedEmail);

      if (!found) {
        return {
          ok: false,
          message:
            "No registered account found for that college email. Please register first.",
        };
      }

      if (found.role === "admin") {
        if (password !== "admin123" && found.passwordHash !== localHash(password)) {
          return { ok: false, message: "Invalid administrator password." };
        }
      } else if (found.passwordHash !== localHash(password)) {
        return { ok: false, message: "Incorrect password. Please try again." };
      }

      setSessionUserId(found.id);
      platformService.saveSessionUserId(found.id);

      pushToast({
        title: `Signed in as ${found.fullName}`,
        description:
          found.role === "admin"
            ? "Administrator session active."
            : found.status === "approved"
              ? "Welcome back to AIDS WALE."
              : `Account status: ${found.status}.`,
        variant: "success",
      });

      return { ok: true, message: "Signed in successfully.", user: found };
    },
    [pushToast, users]
  );

  const loginAsAdminPreview = useCallback((): ActionResult => {
    const admin =
      users.find((u) => u.id === ROOT_ADMIN_ACCOUNT.id) ?? ROOT_ADMIN_ACCOUNT;
    setSessionUserId(admin.id);
    platformService.saveSessionUserId(admin.id);

    pushToast({
      title: "Administrator Session Active",
      description: "Frontend preview admin mode enabled.",
      variant: "success",
    });

    return { ok: true, message: "Administrator signed in.", user: admin };
  }, [pushToast, users]);

  const logout = useCallback(async () => {
    await authService.signOut();
    setSessionUserId(null);
    platformService.saveSessionUserId(null);
    pushToast({
      title: "Logged out",
      description: "Your session has been cleared.",
    });
  }, [pushToast]);

  const sendPasswordReset = useCallback(
    async (email: string): Promise<ActionResult> => {
      const normalizedEmail = email.trim().toLowerCase();
      if (authService.isReady()) {
        const sbRes = await authService.sendPasswordReset(normalizedEmail);
        if (!sbRes.ok) {
          return { ok: false, message: sbRes.message };
        }
        pushToast({
          title: "Recovery Email Sent",
          description: `Check ${normalizedEmail} for the Supabase password reset link.`,
          variant: "success",
        });
        return {
          ok: true,
          message: `Password reset email sent to ${normalizedEmail}.`,
        };
      }

      return {
        ok: true,
        message: `Local preview recovery ready for ${normalizedEmail}.`,
      };
    },
    [pushToast]
  );

  const resetPasswordForEmail = useCallback(
    async (email: string, newPassword: string): Promise<ActionResult> => {
      if (authService.isReady()) {
        const sbRes = await authService.updatePassword(newPassword);
        if (!sbRes.ok) {
          return { ok: false, message: sbRes.message };
        }
        pushToast({
          title: "Password Updated",
          description: "Your Supabase password has been updated.",
          variant: "success",
        });
        return { ok: true, message: "Password updated successfully." };
      }

      const normalizedEmail = email.trim().toLowerCase();
      const target = users.find(
        (u) => u.email.toLowerCase() === normalizedEmail && u.role === "student"
      );
      if (!target) {
        return {
          ok: false,
          message: "No student account matches that college email address.",
        };
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.id === target.id
            ? { ...u, passwordHash: localHash(newPassword) }
            : u
        )
      );

      pushToast({
        title: "Password Updated",
        description: "You can now log in with your new password.",
        variant: "success",
      });

      return { ok: true, message: "Password updated successfully." };
    },
    [pushToast, users]
  );

  const updateOwnProfile = useCallback(
    (updates: {
      fullName: string;
      division: string;
      academicYear: string;
      bio: string;
    }): ActionResult => {
      if (!currentUser) {
        return { ok: false, message: "Authentication required." };
      }

      const cleanName = updates.fullName.trim();
      if (!cleanName) {
        return { ok: false, message: "Full name cannot be empty." };
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                fullName: cleanName,
                division: updates.division,
                academicYear: updates.academicYear,
                bio: updates.bio.trim(),
              }
            : u
        )
      );

      // Keep uploader attribution synchronized across resources uploaded by this user
      setResources((prev) =>
        prev.map((r) =>
          r.uploadedById === currentUser.id
            ? {
                ...r,
                uploadedByName: cleanName,
                uploadedByDivision: updates.division,
              }
            : r
        )
      );

      appendActivity(
        "profile_updated",
        { id: currentUser.id, name: cleanName },
        `${cleanName} updated their profile details.`
      );

      pushToast({
        title: "Profile Saved",
        description: "Your permitted account details were updated.",
        variant: "success",
      });

      return { ok: true, message: "Profile updated." };
    },
    [appendActivity, currentUser, pushToast]
  );

  const reviewMembership = useCallback(
    (targetUserId: string, nextStatus: MembershipStatus): ActionResult => {
      if (!currentUser || currentUser.role !== "admin") {
        return {
          ok: false,
          message: "Unauthorized: only the administrator can modify membership status.",
        };
      }

      const target = users.find(
        (u) => u.id === targetUserId && u.role === "student"
      );
      if (!target) {
        return { ok: false, message: "Student record not found." };
      }

      const now = new Date().toISOString();
      setUsers((prev) =>
        prev.map((u) =>
          u.id === targetUserId
            ? {
                ...u,
                status: nextStatus,
                approvedAt: nextStatus === "approved" ? now : u.approvedAt,
                reviewedBy: currentUser.fullName,
              }
            : u
        )
      );

      const typeMap: Record<MembershipStatus, ActivityType> = {
        approved:
          target.status === "suspended"
            ? "member_reactivated"
            : "member_approved",
        rejected: "member_rejected",
        suspended: "member_suspended",
        pending: "registration_submitted",
      };

      appendActivity(
        typeMap[nextStatus],
        { id: currentUser.id, name: currentUser.fullName },
        `${currentUser.fullName} set ${target.fullName} (${target.studentId}) status to ${nextStatus}.`,
        { id: target.id, name: target.fullName }
      );

      pushToast({
        title: `Member ${nextStatus}`,
        description: `${target.fullName} is now ${nextStatus}.`,
        variant: nextStatus === "rejected" || nextStatus === "suspended" ? "error" : "success",
      });

      return {
        ok: true,
        message: `${target.fullName} marked as ${nextStatus}.`,
      };
    },
    [appendActivity, currentUser, pushToast, users]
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

      const fileUrl = await readFileAsDataUrl(payload.file);

      const newResource: AcademicResource = {
        id: makeId("res"),
        title: payload.title.trim(),
        description: payload.description.trim(),
        semester: payload.semester,
        subject: payload.subject,
        unit: payload.unit,
        category: payload.category,
        academicYear: payload.academicYear,
        fileName: payload.file.name,
        fileType: "PDF",
        fileSizeBytes: payload.file.size,
        fileUrl,
        uploadedById: currentUser.id,
        uploadedByName: currentUser.fullName,
        uploadedByDivision: currentUser.division,
        uploadedAt: new Date().toISOString(),
      };

      setResources((prev) => [newResource, ...prev]);

      appendActivity(
        "resource_uploaded",
        { id: currentUser.id, name: currentUser.fullName },
        `${currentUser.fullName} uploaded "${newResource.title}" (${newResource.subject}, Sem ${newResource.semester}).`,
        { id: newResource.id, name: newResource.title }
      );

      pushToast({
        title: "Resource Published",
        description: `"${newResource.title}" is now visible in the library.`,
        variant: "success",
      });

      return {
        ok: true,
        message: "Resource uploaded successfully.",
        resource: newResource,
      };
    },
    [appendActivity, currentUser, pushToast, settings.maxUploadSizeMb]
  );

  const deleteResource = useCallback(
    (resourceId: string): ActionResult => {
      if (!currentUser) {
        return { ok: false, message: "Authentication required." };
      }
      const target = resources.find((r) => r.id === resourceId);
      if (!target) {
        return { ok: false, message: "Resource not found." };
      }

      const canDelete =
        currentUser.role === "admin" || target.uploadedById === currentUser.id;
      if (!canDelete) {
        return {
          ok: false,
          message: "You can only remove resources you uploaded.",
        };
      }

      if (target.fileUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(target.fileUrl);
      }

      setResources((prev) => prev.filter((r) => r.id !== resourceId));

      appendActivity(
        "resource_removed",
        { id: currentUser.id, name: currentUser.fullName },
        `${currentUser.fullName} removed "${target.title}".`,
        { id: target.id, name: target.title }
      );

      pushToast({
        title: "Resource Removed",
        description: `"${target.title}" was deleted from the library.`,
      });

      return { ok: true, message: "Resource removed." };
    },
    [appendActivity, currentUser, pushToast, resources]
  );

  const updateSettings = useCallback(
    (next: PlatformSettings) => {
      if (!currentUser || currentUser.role !== "admin") return;
      setSettings(next);
      appendActivity(
        "settings_updated",
        { id: currentUser.id, name: currentUser.fullName },
        `${currentUser.fullName} updated community configuration settings.`
      );
      pushToast({
        title: "Settings Updated",
        description: "Platform rules saved locally.",
        variant: "success",
      });
    },
    [appendActivity, currentUser, pushToast]
  );

  const resetPrototypeWorkspace = useCallback(() => {
    platformService.resetAllLocalData();
    const freshUsers = platformService.loadUsers();
    setUsers(freshUsers);
    setResources([]);
    setActivities([]);
    setSettings(DEFAULT_SETTINGS);
    setSessionUserId(null);
    pushToast({
      title: "Prototype Data Cleared",
      description: "All local registrations, uploads, and logs were reset.",
    });
  }, [pushToast]);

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
    supabaseConfigured: isSupabaseConfigured,
    toasts,
    pushToast,
    dismissToast,
    registerStudent,
    loginUser,
    loginAsAdminPreview,
    logout,
    sendPasswordReset,
    resetPasswordForEmail,
    updateOwnProfile,
    reviewMembership,
    uploadResource,
    deleteResource,
    updateSettings,
    resetPrototypeWorkspace,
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

