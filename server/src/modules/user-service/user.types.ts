export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  bio: string;
  preferredLocale: 'en' | 'ar';
  createdAt: string;
}

export interface UserPublicProfile {
  id: string;
  email: string;
  displayName: string;
  bio: string;
  preferredLocale: 'en' | 'ar';
  createdAt: string;
}

export interface RegisterUserInput {
  email: string;
  password: string;
  displayName: string;
  bio?: string;
}

export interface LoginUserInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: UserPublicProfile;
}
