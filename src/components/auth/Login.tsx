'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { useUser, useFirebase } from '@/firebase';
import { Button } from '@/components/ui/button';
import Logo from '@/components/Logo';
import { LoaderCircle } from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';

const provider = new GoogleAuthProvider();

export default function Login() {
  const { auth, firestore } = useFirebase();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    // Only redirect if we are NOT in the middle of a sign-in attempt.
    if (!isUserLoading && user && !isSigningIn) {
      router.push('/discover');
    }
  }, [user, isUserLoading, router, isSigningIn]);

  const signIn = async () => {
    if (!auth || !firestore) return;
    setIsSigningIn(true);
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      // Create user document in Firestore
      const userRef = doc(firestore, 'users', user.uid);
      await setDoc(
        userRef,
        {
          id: user.uid,
          email: user.email,
          name: user.displayName,
          age: null,
        },
        { merge: true }
      );
      // The useEffect will handle the redirect after isSigningIn is set to false.
    } catch (error: any) {
      if (error.code !== 'auth/popup-closed-by-user') {
        console.error('Error during sign-in:', error);
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  if (isUserLoading || (user && !isSigningIn)) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <LoaderCircle className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-8">
      <div className="flex flex-col items-center space-y-6 rounded-2xl border bg-card p-12 shadow-lg">
        <Logo className="h-16 w-16 text-primary" />
        <h1 className="font-headline text-4xl font-bold text-primary">
          Welcome to BookSwipe
        </h1>
        <p className="max-w-sm text-center text-muted-foreground">
          Sign in with your Google account to start your literary adventure.
        </p>
        <Button onClick={signIn} size="lg" disabled={isSigningIn}>
          {isSigningIn ? (
            <>
              <LoaderCircle className="mr-2 h-5 w-5 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              <svg
                className="mr-2 h-5 w-5"
                aria-hidden="true"
                focusable="false"
                data-prefix="fab"
                data-icon="google"
                role="img"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 488 512"
              >
                <path
                  fill="currentColor"
                  d="M488 261.8C488 403.3 381.5 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 23.4 172.9 61.9l-76.8 64.4C303.4 105.1 276.3 90.9 248 90.9c-83.3 0-151.7 65.5-151.7 148.9s68.4 148.9 151.7 148.9c97.1 0 134-60.7 138.3-90.9H248v-74.6h236.4c2.5 13.3 3.6 27.5 3.6 42.9z"
                ></path>
              </svg>
              Sign in with Google
            </>
          )}
        </Button>
      </div>
    </main>
  );
}
