import {
  BRANCH_NAME,
  DEFAULT_ACADEMIC_YEARS,
  DEFAULT_DIVISIONS,
} from "@/data/curriculum";
import type {
  AcademicResource,
  ActivityEvent,
  PlatformSettings,
  User,
} from "@/types";

const STORAGE_KEYS = {
  USERS: "aidswale_users_v1",
  RESOURCES: "aidswale_resources_v1",
  ACTIVITIES: "aidswale_activities_v1",
  SETTINGS: "aidswale_settings_v1",
  SESSION_USER_ID: "aidswale_session_uid_v1",
} as const;

export const DEFAULT_SETTINGS: PlatformSettings = {
  communityName: "AIDS WALE",
  allowedBranch: BRANCH_NAME,
  registrationOpen: true,
  maxUploadSizeMb: 15,
  requireAdminApproval: true,
  allowedDivisions: DEFAULT_DIVISIONS,
  academicYears: DEFAULT_ACADEMIC_YEARS,
};

/**
 * Single root administrator profile used solely for frontend prototype admin workflow.
 * No invented student identities or fake student records are seeded.
 */
export const ROOT_ADMIN_ACCOUNT: User = {
  id: "admin-root",
  fullName: "AIDS WALE Administrator",
  email: "admin@aidswale.edu",
  studentId: "ADMIN-AIDS-01",
  branch: BRANCH_NAME,
  division: "Faculty / Class Admin",
  academicYear: "2026-27",
  role: "admin",
  status: "approved",
  bio: "Class & branch administrator responsible for membership verification and academic resource moderation.",
  createdAt: "2026-01-01T00:00:00.000Z",
  approvedAt: "2026-01-01T00:00:00.000Z",
  passwordHash: "prototype-admin",
};

/**
 * Lightweight deterministic hash for frontend-only local verification.
 * Production backend MUST replace this with Argon2id / bcrypt + server sessions.
 */
export function localHash(raw: string): string {
  let hash = 5381;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash * 33) ^ raw.charCodeAt(i);
  }
  return `local_${(hash >>> 0).toString(16)}`;
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const platformService = {
  loadUsers(): User[] {
    const stored = safeRead<User[]>(STORAGE_KEYS.USERS, []);
    const hasAdmin = stored.some((u) => u.id === ROOT_ADMIN_ACCOUNT.id);
    if (!hasAdmin) {
      const next = [ROOT_ADMIN_ACCOUNT, ...stored];
      safeWrite(STORAGE_KEYS.USERS, next);
      return next;
    }
    return stored;
  },

  saveUsers(users: User[]): void {
    safeWrite(STORAGE_KEYS.USERS, users);
  },

  loadResources(): AcademicResource[] {
    return safeRead<AcademicResource[]>(STORAGE_KEYS.RESOURCES, []);
  },

  saveResources(resources: AcademicResource[]): boolean {
    const persisted = safeWrite(STORAGE_KEYS.RESOURCES, resources);
    if (!persisted) {
      // Strip large inline base64 URLs if storage quota is exceeded while preserving metadata
      const trimmed = resources.map((r) =>
        r.fileUrl?.startsWith("data:") ? { ...r, fileUrl: undefined } : r
      );
      return safeWrite(STORAGE_KEYS.RESOURCES, trimmed);
    }
    return true;
  },

  loadActivities(): ActivityEvent[] {
    return safeRead<ActivityEvent[]>(STORAGE_KEYS.ACTIVITIES, []);
  },

  saveActivities(events: ActivityEvent[]): void {
    safeWrite(STORAGE_KEYS.ACTIVITIES, events.slice(0, 150));
  },

  loadSettings(): PlatformSettings {
    return safeRead<PlatformSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  },

  saveSettings(settings: PlatformSettings): void {
    safeWrite(STORAGE_KEYS.SETTINGS, settings);
  },

  loadSessionUserId(): string | null {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.SESSION_USER_ID);
    } catch {
      return null;
    }
  },

  saveSessionUserId(userId: string | null): void {
    try {
      if (userId) {
        window.localStorage.setItem(STORAGE_KEYS.SESSION_USER_ID, userId);
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.SESSION_USER_ID);
      }
    } catch {
      // Ignore storage failures
    }
  },

  resetAllLocalData(): void {
    try {
      Object.values(STORAGE_KEYS).forEach((key) => {
        window.localStorage.removeItem(key);
      });
    } catch {
      // Ignore storage failures
    }
  },
};

