'use client';

import { useBookContext } from '@/context/BookContext';
import { getRandomBooks } from '@/lib/google-books-api';
import type { Book } from '@/lib/types';
import { Flame } from 'lucide-react';
import { useEffect, useState, useCallback } from 'react';
import { Skeleton } from '../ui/skeleton';
import BookCard from './BookCard';

const DiscoveryQueue = () => {
  const { addLikedBook, profile } = useBookContext();
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [key, setKey] = useState(Date.now());

  const fetchRecommendations = useCallback(async () => {
    if (!profile) return; // Don't fetch if profile is not loaded

    setIsLoading(true);
    try {
      const recommendedBooks = await getRandomBooks(profile.preferredGenres);
      setBooks(recommendedBooks);
    } catch (error) {
      console.error("Failed to fetch books:", error);
      setBooks([]);
    } finally {
      setIsLoading(false);
    }
  }, [profile]); // Depend on the whole profile object

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations, key]);


  const handleSwipe = (book: Book, direction: 'left' | 'right') => {
    if (direction === 'right') {
      addLikedBook(book);
    }
    setBooks((prev) => prev.filter((b) => b.id !== book.id));
  };
  
  if (isLoading) {
    return (
      <div className="relative mx-auto h-[calc(100vh-80px)] max-w-sm overflow-hidden p-4">
        <Skeleton className="h-full w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-80px)] flex-col items-center justify-center">
      <div className="relative h-[85%] w-full max-w-sm">
        {books.length > 0 ? (
          books.map((book, index) => (
            <BookCard
              key={book.id}
              book={book}
              onSwipe={(direction) => handleSwipe(book, direction)}
              isTop={index === books.length - 1}
              zIndex={index}
            />
          ))
        ) : (
          <div className="flex h-full flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-card p-8 text-center">
            <Flame className="mb-4 h-16 w-16 text-muted-foreground" />
            <h3 className="font-headline text-2xl font-bold">All Caught Up!</h3>
            <p className="mb-6 text-muted-foreground">
              You've seen all recommendations for now.
            </p>
            <button
              onClick={() => setKey(Date.now())}
              className="mt-4 rounded-full bg-primary px-6 py-2 text-primary-foreground"
            >
              Get New Recommendations
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DiscoveryQueue;
