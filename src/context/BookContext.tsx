'use client';

import type { Book, UserProfile } from '@/lib/types';
import React, { createContext, useContext, ReactNode, useState } from 'react';
import { useCollection, useDoc, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { doc, collection, setDoc, deleteDoc } from 'firebase/firestore';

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

  const setProfile = (newProfileData: UserProfile) => {
    if (userProfileRef) {
        setDoc(userProfileRef, newProfileData, { merge: true });
    }
  };

  const addLikedBook = (book: Book) => {
    if (firestore && user) {
        const bookRef = doc(firestore, 'users', user.uid, 'library', book.id);
        
        // Create a copy of the book object to avoid mutating the original
        const bookToSave = { ...book };

        // Firestore does not allow `undefined` values.
        // If coverImageUrl is undefined, delete it from the object before saving.
        if (bookToSave.coverImageUrl === undefined) {
          delete bookToSave.coverImageUrl;
        }

        setDoc(bookRef, bookToSave, {});
    }
  };

  const removeLikedBook = (bookId: string) => {
    if (firestore && user) {
        const bookRef = doc(firestore, 'users', user.uid, 'library', bookId);
        deleteDoc(bookRef);
    }
  };
  
  const isLoading = isUserLoading || isProfileLoading || isLibraryLoading;

  const value = {
    profile: profile || null,
    setProfile,
    likedBooks: likedBooks || [],
    addLikedBook,
    removeLikedBook,
    allGenres,
    isLoading: isLoading,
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
