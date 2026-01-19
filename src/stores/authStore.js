import { create } from 'zustand';
import { api, setTokenGetter } from '../api/client';
import { signIn, signUp, logOut, getIdToken, subscribeToAuthChanges } from '../utils/firebase';
import { registerForPushNotifications, savePushToken } from '../utils/notifications';

// Helper to register for push notifications after login
const setupPushNotifications = async () => {
  try {
    const pushToken = await registerForPushNotifications();
    if (pushToken) {
      await savePushToken(pushToken);
    }
  } catch (error) {
    console.log('[Auth] Push notification setup error:', error);
    // Non-blocking - don't fail login if push setup fails
  }
};

const useAuthStore = create((set, get) => ({
  user: null,
  firebaseUser: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  initialize: () => {
    setTokenGetter(() => get().token);

    const unsubscribe = subscribeToAuthChanges(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const token = await firebaseUser.getIdToken();
          set({ firebaseUser, token, isLoading: true });

          const response = await api.auth.login(token);
          set({
            user: response.user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });

          // Setup push notifications (non-blocking)
          setupPushNotifications();
        } catch (error) {
          set({
            firebaseUser,
            isAuthenticated: false,
            isLoading: false,
            error: error.message,
          });
        }
      } else {
        set({
          user: null,
          firebaseUser: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
      }
    });

    return unsubscribe;
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const firebaseUser = await signIn(email, password);
      const token = await firebaseUser.getIdToken();
      const response = await api.auth.login(token);

      set({
        user: response.user,
        firebaseUser,
        token,
        isAuthenticated: true,
        isLoading: false,
      });

      return response.user;
    } catch (error) {
      set({ isLoading: false, error: error.message });
      throw error;
    }
  },

  register: async (email, password, role = 'patron') => {
    set({ isLoading: true, error: null });
    try {
      const firebaseUser = await signUp(email, password);
      const token = await firebaseUser.getIdToken();
      const response = await api.auth.register(token, role);

      set({
        user: response.user,
        firebaseUser,
        token,
        isAuthenticated: true,
        isLoading: false,
      });

      return response.user;
    } catch (error) {
      set({ isLoading: false, error: error.message });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await logOut();
      set({
        user: null,
        firebaseUser: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      set({ isLoading: false, error: error.message });
      throw error;
    }
  },

  refreshToken: async () => {
    try {
      const token = await getIdToken();
      set({ token });
      return token;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;
