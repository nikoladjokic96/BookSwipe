'use client';

import type { Book, UserProfile } from '@/lib/types';
import React, { createContext, useContext, ReactNode, useEffect } from 'react';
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
  setProfile: (profile: Partial<UserProfile>) => void;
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

  const setProfile = (newProfileData: Partial<UserProfile>) => {
    if (userProfileRef) {
        const dataToSave = {
            ...newProfileData,
        }
        setDocumentNonBlocking(userProfileRef, dataToSave, { merge: true });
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

  useEffect(() => {
    // This condition is critical. It ensures we only create a default profile
    // AFTER we have confirmed the user is loaded, the profile has FINISHED loading,
    // and the result of that load is that the profile is null (doesn't exist).
    if (!isUserLoading && user && !isProfileLoading && !profile) {
        const defaultProfile: UserProfile = {
            name: user.displayName || 'New User',
            age: null,
            preferredGenres: ['Science Fiction', 'Mystery'],
            favoriteAuthors: 'Elara Vance',
            interests: 'space exploration, ancient mysteries, AI philosophy',
        };
        setProfile(defaultProfile);
    }
  }, [isUserLoading, user, isProfileLoading, profile]);


  const value = {
    profile: profile,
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
