'use server';

import { redirect } from 'next/navigation';
import { adminAuth, adminDb } from '@/lib/firebase/admin';
import { clearSessionCookie, createSessionCookie } from '@/lib/firebase/auth-session';

export async function signInWithEmail(email: string, password: string) {
  // Client-side Firebase Auth handles sign-in directly.
  // This server action is kept for non-client scenarios but primary flow
  // uses client SDK + session POST. Kept as no-op stub.
  return { error: null };
}

export async function signUpWithEmail(
  email: string,
  password: string,
  fullName: string,
  displayName?: string
) {
  try {
    const userRecord = await adminAuth.createUser({
      email,
      password,
      displayName: displayName || fullName,
    });

    // Create Firestore profile
    await adminDb.doc(`profiles/${userRecord.uid}`).set({
      id: userRecord.uid,
      email,
      full_name: fullName,
      display_name: displayName || fullName,
      avatar_url: null,
      phone: null,
      bio: null,
      preferred_locale: 'he',
      role: 'user',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    return { error: null };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Registration failed';
    return { error: msg };
  }
}

export async function signInWithGoogle(_locale: string) {
  // Google OAuth is handled entirely client-side with Firebase Auth popup/redirect.
  // The client calls signInWithPopup then POSTs the idToken to /api/auth/session.
  // Return null to indicate client should handle.
  return { error: null, url: null };
}

export async function signOut() {
  await clearSessionCookie();
  redirect('/');
}

export async function forgotPassword(email: string) {
  try {
    const link = await adminAuth.generatePasswordResetLink(email, {
      url: `${process.env.NEXT_PUBLIC_APP_URL}/reset-password`,
    });
    // In production, send this link via email service.
    // Firebase Auth can also handle this client-side with sendPasswordResetEmail.
    console.log('Password reset link:', link);
    return { error: null };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to send reset email';
    return { error: msg };
  }
}

export async function resetPassword(_password: string) {
  // Password reset is handled client-side with confirmPasswordReset.
  // This is a stub for the server action interface.
  return { error: null };
}

export async function createServerSession(idToken: string) {
  try {
    await createSessionCookie(idToken);
    return { error: null };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Session creation failed';
    return { error: msg };
  }
}
