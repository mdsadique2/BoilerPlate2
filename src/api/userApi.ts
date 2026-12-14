import { apiRequest } from './apiClient.ts';
import type { AuthResponse, UserProfile } from './types.ts';

export const userApi = {
  listDemoAccounts(): Promise<{ accounts: UserProfile[] }> {
    return apiRequest('/api/users/demo-accounts', { auth: false });
  },

  demoLogin(userId: string): Promise<AuthResponse> {
    return apiRequest('/api/users/demo-login', {
      method: 'POST',
      body: { userId },
      auth: false,
    });
  },

  login(email: string, password: string): Promise<AuthResponse> {
    return apiRequest('/api/users/login', {
      method: 'POST',
      body: { email, password },
      auth: false,
    });
  },

  register(payload: { email: string; password: string; displayName: string; bio?: string }): Promise<AuthResponse> {
    return apiRequest('/api/users/register', {
      method: 'POST',
      body: payload,
      auth: false,
    });
  },

  me(): Promise<{ user: UserProfile }> {
    return apiRequest('/api/users/me');
  },

  updateLocale(locale: 'en' | 'ar'): Promise<{ user: UserProfile }> {
    return apiRequest('/api/users/me/locale', {
      method: 'PATCH',
      body: { locale },
    });
  },
};
