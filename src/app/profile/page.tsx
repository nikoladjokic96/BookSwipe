'use client';

import AppLayout from '@/components/AppLayout';
import ProfileForm from '@/components/profile/ProfileForm';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';

export default function ProfilePage() {
  const auth = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/login');
  };

  return (
    <AppLayout>
      <div className="container mx-auto max-w-2xl px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="font-headline text-4xl font-bold">Your Profile</h1>
          <Button variant="ghost" onClick={handleSignOut}>
            <LogOut className="mr-2 h-5 w-5" />
            Sign Out
          </Button>
        </div>
        <p className="mb-8 text-muted-foreground">
          Customize your preferences to get book recommendations tailored just for
          you. Your changes will be used the next time you visit the Discover
          page.
        </p>
        <ProfileForm />
      </div>
    </AppLayout>
  );
}
