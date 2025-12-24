'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Logo from '@/components/Logo';
import { useUser } from '@/firebase';
import { LoaderCircle } from 'lucide-react';

export default function WelcomePage() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'welcome-hero');
  const { user, isUserLoading } = useUser();

  const getStartedLink = user ? '/discover' : '/login';

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden p-8 text-center">
      {heroImage && (
        <Image
          src={heroImage.imageUrl}
          alt={heroImage.description}
          fill
          className="object-cover"
          data-ai-hint={heroImage.imageHint}
          priority
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
      <div className="relative z-10 flex flex-col items-center justify-center space-y-6">
        <div className="rounded-full bg-primary/10 p-4 backdrop-blur-sm">
          <Logo className="h-16 w-16 text-primary" />
        </div>
        <h1 className="font-headline text-5xl font-bold tracking-tight text-primary-foreground drop-shadow-lg md:text-7xl">
          BookSwipe
        </h1>
        <p className="max-w-2xl text-lg text-primary-foreground/90 drop-shadow-md md:text-xl">
          Swipe Right for Your Next Great Read! Discover books perfectly tailored
          to your taste.
        </p>
        {isUserLoading ? (
          <Button size="lg" className="rounded-full shadow-lg" disabled>
            <LoaderCircle className="animate-spin" />
            Loading...
          </Button>
        ) : (
          <Button asChild size="lg" className="rounded-full shadow-lg">
            <Link href={getStartedLink}>Get Started</Link>
          </Button>
        )}
      </div>
    </main>
  );
}
