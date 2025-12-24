'use client';

import type { Book, UserProfile } from '@/lib/types';
import React, { createContext, useContext, ReactNode, useEffect, useState, useMemo } from 'react';
import { useCollection, useDoc, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { doc, collection } from 'firebase/firestore';
import { setDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';

const allGenres = [
  "Fiction", "Fantasy", "Science Fiction", "Mystery", "Thriller", "Horror", "Romance", 
  "History", "Biography", "Non-Fiction", "Adventure", "Children's", "Comics & Graphic Novels", 
  "Cooking", "Business", "Health & Fitness", "Poetry", "Religion & Spirituality", 
  "Science & Technology", "Self-Help", "Sports", "Travel", "Young Adult"
];


interface BookContextType {
  profile: UserProfile | null;
  setProfile: (profile: UserProfile) => void;
  likedBooks: Book[];
  addLikedBook: (book: Book) => void;
  removeLikedBook: (bookId: string) => void;
  allGenres: string[];
  isLoading: boolean;
}

const BookContext = createContext<BookContextType | undefined>(undefined);

export const BookProvider = ({ children }: { children: ReactNode }) => {
  const { firestore } = useFirebase();
  const { user, isUserLoading } = useUser();
  
  // State to track if the initial profile load has completed.
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const userProfileRef = useMemoFirebase(() => 
    firestore && user ? doc(firestore, 'users', user.uid, 'profile', user.uid) : null,
    [firestore, user]
  );

  const { data: profile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  const libraryColRef = useMemoFirebase(() => 
    firestore && user ? collection(firestore, 'users', user.uid, 'library') : null,
    [firestore, user]
  );
  const { data: likedBooks, isLoading: isLibraryLoading } = useCollection<Book>(libraryColRef);
  
  useEffect(() => {
    // Once the profile finishes loading for the first time, set isInitialLoad to false.
    if (!isProfileLoading) {
      setIsInitialLoad(false);
    }
  }, [isProfileLoading]);

  // This effect is now strictly for creating a default profile for new users.
  useEffect(() => {
    // CRITICAL GUARD: Only run this logic AFTER the initial load is complete.
    // This prevents the race condition where we overwrite an existing profile
    // before it has had time to load.
    if (isInitialLoad || isUserLoading) {
      return;
    }
    
    // Condition: If we have a user, the initial load is done, and their profile is still null,
    // then it's safe to assume they are a new user and we should create a default profile.
    if (user && profile === null) {
      const defaultProfile: UserProfile = {
          name: user.displayName || 'New User',
          age: null,
          preferredGenres: ['Science Fiction', 'Mystery'],
          favoriteAuthors: 'Elara Vance',
          interests: 'space exploration, ancient mysteries, AI philosophy',
      };
      // Save this new default profile to Firestore.
      if (userProfileRef) {
        setDocumentNonBlocking(userProfileRef, defaultProfile, { merge: true });
      }
    }
  }, [user, profile, isUserLoading, isInitialLoad, userProfileRef]);


  const setProfile = (newProfileData: UserProfile) => {
    if (userProfileRef) {
        // We merge the new data with any existing data, ensuring fields like 'age' are preserved if not in the form.
        setDocumentNonBlocking(userProfileRef, newProfileData, { merge: true });
    }
  };

  const addLikedBook = (book: Book) => {
    if (firestore && user) {
        const bookRef = doc(firestore, 'users', user.uid, 'library', book.id);
        setDocumentNonBlocking(bookRef, book, {});
    }
  };

  const removeLikedBook = (bookId: string) => {
    if (firestore && user) {
        const bookRef = doc(firestore, 'users', user.uid, 'library', bookId);
        deleteDocumentNonBlocking(bookRef);
    }
  };

  const value = {
    profile,
    setProfile,
    likedBooks: likedBooks || [],
    addLikedBook,
    removeLikedBook,
    allGenres,
    isLoading: isUserLoading || isProfileLoading || isLibraryLoading,
  }

  return (
    <BookContext.Provider value={value}>
      {children}
    </BookContext.Provider>
  );
};

export const useBookContext = () => {
  const context = useContext(BookContext);
  if (context === undefined) {
    throw new Error('useBookContext must be used within a BookProvider');
  }
  return context;
};
