'use client';

import type { Book, UserProfile } from '@/lib/types';
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { getBooks } from '@/lib/data';

const allGenres = [...new Set(getBooks().flatMap(b => b.genres))];

interface BookContextType {
  profile: UserProfile;
  setProfile: (profile: UserProfile) => void;
  likedBooks: Book[];
  addLikedBook: (book: Book) => void;
  removeLikedBook: (bookId: string) => void;
  allGenres: string[];
}

const BookContext = createContext<BookContextType | undefined>(undefined);

export const BookProvider = ({ children }: { children: ReactNode }) => {
  const [profile, setProfile] = useState<UserProfile>({
    name: 'Alex Reader',
    age: 28,
    preferredGenres: ['Science Fiction', 'Mystery'],
    favoriteAuthors: 'Elara Vance',
    interests: 'space exploration, ancient mysteries, AI philosophy',
  });

  const [likedBooks, setLikedBooks] = useState<Book[]>([]);

  const addLikedBook = (book: Book) => {
    setLikedBooks((prev) => {
      if (prev.find(b => b.id === book.id)) {
        return prev;
      }
      return [book, ...prev];
    });
  };

  const removeLikedBook = (bookId: string) => {
    setLikedBooks((prev) => prev.filter((book) => book.id !== bookId));
  };

  return (
    <BookContext.Provider
      value={{ profile, setProfile, likedBooks, addLikedBook, removeLikedBook, allGenres }}
    >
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
