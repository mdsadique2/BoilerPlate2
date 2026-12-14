import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { getStoredToken, setStoredToken } from '../api/apiClient.ts';
import { buyerApi } from '../api/buyerApi.ts';
import type { AuthResponse, CartItemDto, ProfileMode, UserProfile } from '../api/types.ts';
import { userApi } from '../api/userApi.ts';

function modeStorageKey(userId: string): string {
  return `contentsim:profile-mode:${userId}`;
}

function readStoredMode(userId: string): ProfileMode {
  const saved = localStorage.getItem(modeStorageKey(userId));
  return saved === 'creator' ? 'creator' : 'buyer';
}

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  profileMode: ProfileMode;
  cartItems: CartItemDto[];
  setProfileMode: (mode: ProfileMode) => void;
  applyAuthSession: (response: AuthResponse) => ProfileMode;
  logout: () => void;
  refreshCart: (silent?: boolean) => Promise<void>;
  setCartItems: (items: CartItemDto[]) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileMode, setProfileModeState] = useState<ProfileMode>('buyer');
  const [cartItems, setCartItems] = useState<CartItemDto[]>([]);

  const refreshCart = useCallback(async (silent = false) => {
    if (!getStoredToken()) {
      setCartItems([]);
      return;
    }
    try {
      const res = await buyerApi.getCart(silent ? 0 : undefined);
      setCartItems(res.items);
    } catch {
      setCartItems([]);
    }
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }

    userApi
      .me()
      .then(async (res) => {
        setUser(res.user);
        setProfileModeState(readStoredMode(res.user.id));
        await refreshCart();
      })
      .catch(() => {
        setStoredToken(null);
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [refreshCart]);

  const setProfileMode = useCallback(
    (mode: ProfileMode) => {
      setProfileModeState(mode);
      if (user) {
        localStorage.setItem(modeStorageKey(user.id), mode);
      }
    },
    [user],
  );

  const applyAuthSession = useCallback(
    (response: AuthResponse): ProfileMode => {
      setStoredToken(response.token);
      setUser(response.user);
      const restoredMode = readStoredMode(response.user.id);
      setProfileModeState(restoredMode);
      void refreshCart();
      return restoredMode;
    },
    [refreshCart],
  );

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
    setCartItems([]);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      profileMode,
      cartItems,
      setProfileMode,
      applyAuthSession,
      logout,
      refreshCart,
      setCartItems,
    }),
    [user, loading, profileMode, cartItems, setProfileMode, applyAuthSession, logout, refreshCart],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
