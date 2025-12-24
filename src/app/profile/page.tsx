import AppLayout from '@/components/AppLayout';
import ProfileForm from '@/components/profile/ProfileForm';

export default function ProfilePage() {
  return (
    <AppLayout>
      <div className="container mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-8 font-headline text-4xl font-bold">Your Profile</h1>
        <p className="mb-8 text-muted-foreground">
          Customize your preferences to get book recommendations tailored just for you.
          Your changes will be used the next time you visit the Discover page.
        </p>
        <ProfileForm />
      </div>
    </AppLayout>
  );
}
