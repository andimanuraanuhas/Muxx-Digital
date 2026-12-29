import { createContext, useContext, useEffect, useState } from 'react';
import { getUserProfile, updateUserProfile } from '../services/profileService';
import { getSupabase, supabase } from '../supabase';

const AuthContext = createContext(null);

function normalizeUser(authUser) {
  return {
    ...authUser,
    uid: authUser.id,
    displayName: authUser.user_metadata?.name
      || authUser.user_metadata?.full_name
      || authUser.email
      || 'Customer',
    emailVerified: Boolean(authUser.email_confirmed_at),
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    const demoAdmin = import.meta.env.DEV
      && localStorage.getItem('muxx_demo_admin') === 'true';
    if (demoAdmin) {
      setUser({
        id: 'demo-admin-id',
        uid: 'demo-admin-id',
        email: 'admin@muxxdigital.com',
        displayName: 'Manura (Admin)',
        emailVerified: true,
        isDemo: true,
      });
      setUserProfile({
        name: 'Manura Anuhas',
        email: 'admin@muxxdigital.com',
        role: 'admin',
      });
      setLoading(false);
      return undefined;
    }

    if (!supabase) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    const loadSession = async (session) => {
      const authUser = session?.user;
      if (!authUser) {
        if (active) {
          setUser(null);
          setUserProfile(null);
          setLoading(false);
        }
        return;
      }

      const normalizedUser = normalizeUser(authUser);
      if (active) setUser(normalizedUser);

      try {
        const profile = await getUserProfile(authUser.id);
        const adminOAuthPending = sessionStorage.getItem('muxx_admin_oauth_pending') === 'true';
        if (adminOAuthPending) {
          sessionStorage.removeItem('muxx_admin_oauth_pending');
          if (profile.role !== 'admin') {
            setAuthError('This Google account does not have administrator access.');
            await supabase.auth.signOut();
            return;
          }
        }
        if (active) {
          setAuthError('');
          setUserProfile(profile);
        }
      } catch (error) {
        console.error('Failed to load user profile:', error);
        if (active) {
          setUserProfile({
            name: normalizedUser.displayName,
            email: normalizedUser.email,
            role: 'customer',
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => {
        if (active) void loadSession(session);
      }, 0);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email, password) => {
    try {
      const { data, error } = await getSupabase().auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      return { success: true, user: normalizeUser(data.user) };
    } catch (error) {
      return { success: false, error: error.message, code: error.code };
    }
  };

  const authorizeAdmin = async (authUser) => {
    const normalizedUser = normalizeUser(authUser);
    if (!normalizedUser.emailVerified) {
      await getSupabase().auth.signOut();
      return {
        success: false,
        error: 'Verify your email before signing in to the admin portal.',
        code: 'auth/email-not-verified',
      };
    }

    try {
      const profile = await getUserProfile(authUser.id);
      if (profile.role !== 'admin') {
        await getSupabase().auth.signOut();
        setUser(null);
        setUserProfile(null);
        return {
          success: false,
          error: 'This account does not have administrator access.',
          code: 'auth/admin-access-denied',
        };
      }

      setUser(normalizedUser);
      setUserProfile(profile);
      setLoading(false);
      return { success: true, user: normalizedUser };
    } catch (error) {
      await getSupabase().auth.signOut();
      setUser(null);
      setUserProfile(null);
      return {
        success: false,
        error: `Could not verify administrator access: ${error.message}`,
        code: error.code,
      };
    }
  };

  const loginAsAdmin = async (email, password) => {
    try {
      const { data, error } = await getSupabase().auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      return await authorizeAdmin(data.user);
    } catch (error) {
      return { success: false, error: error.message, code: error.code };
    }
  };

  const createAccount = async ({ firstName, lastName, email, password }) => {
    try {
      const name = `${firstName.trim()} ${lastName.trim()}`;
      const { data, error } = await getSupabase().auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            name,
          },
          emailRedirectTo: `${window.location.origin}/account?mode=login`,
        },
      });
      if (error) throw error;
      return {
        success: true,
        user: data.user ? normalizeUser(data.user) : null,
        requiresEmailConfirmation: !data.session,
      };
    } catch (error) {
      return { success: false, error: error.message, code: error.code };
    }
  };

  const resendSignupConfirmation = async (email) => {
    try {
      const { error } = await getSupabase().auth.resend({
        type: 'signup',
        email: email.trim(),
        options: { emailRedirectTo: `${window.location.origin}/account?mode=login` },
      });
      if (error) throw error;
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message, code: error.code };
    }
  };

  const updateCustomerProfile = async (profileUpdates) => {
    if (!user || userProfile?.role !== 'customer') {
      return { success: false, error: 'Sign in to update your customer profile.' };
    }

    const editableFields = new Set([
      'firstName',
      'lastName',
      'name',
      'phone',
      'address',
      'addressLine1',
      'addressLine2',
      'city',
      'region',
      'postalCode',
      'country',
      'businessName',
      'website',
      'socialLinks',
      'profilePhotoUrl',
      'onboardingCompleted',
    ]);
    const updates = Object.fromEntries(
      Object.entries(profileUpdates).filter(([field]) => editableFields.has(field)),
    );

    try {
      const profile = await updateUserProfile(user.uid, updates);
      setUserProfile(profile);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message, code: error.code };
    }
  };

  const updateAdminProfile = async (profileUpdates) => {
    if (!user || userProfile?.role !== 'admin') {
      return { success: false, error: 'Sign in with an administrator account to update this profile.' };
    }

    const editableFields = new Set(['firstName', 'lastName', 'name', 'phone']);
    const updates = Object.fromEntries(
      Object.entries(profileUpdates).filter(([field]) => editableFields.has(field)),
    );

    if (user.isDemo) {
      setUserProfile((current) => ({ ...current, ...updates }));
      setUser((current) => current ? { ...current, displayName: updates.name || current.displayName } : current);
      return { success: true, persisted: false };
    }

    try {
      const profile = await updateUserProfile(user.uid, updates);
      setUserProfile(profile);
      setUser((current) => current ? { ...current, displayName: profile.name || current.displayName } : current);
      return { success: true, persisted: true };
    } catch (error) {
      return { success: false, error: error.message, code: error.code };
    }
  };

  const loginWithGoogle = async () => {
    try {
      const { data, error } = await getSupabase().auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/account` },
      });
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      return { success: false, error: error.message, code: error.code };
    }
  };

  const loginWithGoogleAsAdmin = async () => {
    try {
      sessionStorage.setItem('muxx_admin_oauth_pending', 'true');
      const { data, error } = await getSupabase().auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/dashboard/login` },
      });
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      sessionStorage.removeItem('muxx_admin_oauth_pending');
      return { success: false, error: error.message, code: error.code };
    }
  };

  const logout = async () => {
    localStorage.removeItem('muxx_demo_admin');
    sessionStorage.removeItem('muxx_admin_oauth_pending');
    if (user?.isDemo) {
      setUser(null);
      setUserProfile(null);
      return { success: true };
    }

    try {
      const { error } = await getSupabase().auth.signOut();
      if (error) throw error;
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message, code: error.code };
    }
  };

  const isAdminUser = user?.isDemo === true
    || (user?.emailVerified === true && userProfile?.role === 'admin');
  const isAuthenticated = !!user && (user.emailVerified === true || user.isDemo === true);
  const value = {
    user,
    userProfile,
    loading,
    authError,
    login,
    loginAsAdmin,
    createAccount,
    resendSignupConfirmation,
    updateCustomerProfile,
    updateAdminProfile,
    loginWithGoogle,
    loginWithGoogleAsAdmin,
    logout,
    isAuthenticated,
    isAdmin: isAdminUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
