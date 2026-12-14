import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiClientError } from '../../api/apiClient.ts';
import type { UserProfile } from '../../api/types.ts';
import { userApi } from '../../api/userApi.ts';
import { useAuth } from '../../state/AuthContext.tsx';

export function useAuthPage() {
  const { applyAuthSession } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [demoAccounts, setDemoAccounts] = useState<UserProfile[]>([]);
  const [loadingDemos, setLoadingDemos] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busyDemoId, setBusyDemoId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    userApi
      .listDemoAccounts()
      .then((res) => setDemoAccounts(res.accounts))
      .catch(() => setDemoAccounts([]))
      .finally(() => setLoadingDemos(false));
  }, []);

  const redirectAfterLogin = (profileMode: 'creator' | 'buyer') => {
    navigate(profileMode === 'creator' ? '/creator/studio' : '/dashboard');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res =
        mode === 'login'
          ? await userApi.login(email, password)
          : await userApi.register({ email, password, displayName, bio });
      const restoredMode = applyAuthSession(res);
      redirectAfterLogin(restoredMode);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (userId: string) => {
    setSubmitting(true);
    setBusyDemoId(userId);
    setError(null);
    try {
      const res = await userApi.demoLogin(userId);
      const restoredMode = applyAuthSession(res);
      redirectAfterLogin(restoredMode);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Demo login failed');
    } finally {
      setSubmitting(false);
      setBusyDemoId(null);
    }
  };

  return {
    mode,
    setMode,
    email,
    setEmail,
    password,
    setPassword,
    displayName,
    setDisplayName,
    bio,
    setBio,
    demoAccounts,
    loadingDemos,
    submitting,
    busyDemoId,
    error,
    handleSubmit,
    handleDemoLogin,
  };
}
