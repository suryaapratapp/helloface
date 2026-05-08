import { create } from "zustand";

import { mockApi } from "@/services/mockApi";
import { NotificationPreferences, User, UserRole } from "@/types/domain";

interface SessionState {
  user: User | null;
  loading: boolean;
  hasSeenOnboarding: boolean;
  isOffline: boolean;
  syncPending: number;
  notificationPreferences: NotificationPreferences;
  loginAsRole: (role: UserRole) => Promise<void>;
  logout: () => void;
  completeOnboarding: () => void;
  toggleOffline: () => void;
  updateNotificationPreference: (
    key: keyof NotificationPreferences,
    value: boolean,
  ) => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  user: null,
  loading: false,
  hasSeenOnboarding: false,
  isOffline: false,
  syncPending: 3,
  notificationPreferences: {
    critical: true,
    warnings: true,
    reorder: true,
    emailDigest: false,
  },
  loginAsRole: async (role) => {
    set({ loading: true });
    const user = await mockApi.login(role);
    set({ user, loading: false });
  },
  logout: () => set({ user: null, hasSeenOnboarding: false }),
  completeOnboarding: () => set({ hasSeenOnboarding: true }),
  toggleOffline: () =>
    set((state) => ({
      isOffline: !state.isOffline,
      syncPending: state.isOffline ? 0 : 3,
    })),
  updateNotificationPreference: (key, value) =>
    set((state) => ({
      notificationPreferences: {
        ...state.notificationPreferences,
        [key]: value,
      },
    })),
}));
