'use client';

import { getPersonalizedBookRecommendations } from '@/ai/flows/personalized-book-recommendations';
import { useBookContext } from '@/context/BookContext';
import { getBooks } from '@/lib/data';
import type { Book } from '@/lib/types';
import { Flame, Undo2 } from 'lucide-react';
import { useEffect, useState, useMemo } from 'react';
import { Skeleton } from '../ui/skeleton';
import BookCard from './BookCard';

const DiscoveryQueue = () => {
  const { profile, addLikedBook } = useBookContext();
  const [books, setBooks] = useState<Book[]>([]);
  const [history, setHistory] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [key, setKey] = useState(Date.now());

  const fetchRecommendations = useMemo(() => async () => {
    setIsLoading(true);
    try {
      const recommendations = await getPersonalizedBookRecommendations({
        interests: profile.interests,
        preferredGenres: profile.preferredGenres.join(', '),
        favoriteAuthors: profile.favoriteAuthors,
      });
      const allBooks = getBooks();
      
      const recommendedBooks = recommendations.recommendations
        .map(title => allBooks.find(b => b.title === title))
        .filter((b): b is Book => b !== undefined);

      let finalBooks = recommendedBooks;

      if (finalBooks.length < 5) {
        const fallbackBooks = allBooks
          .filter(b => !finalBooks.some(rb => rb.id === b.id))
          .sort(() => 0.5 - Math.random())
          .slice(0, 5 - finalBooks.length);
        finalBooks = [...finalBooks, ...fallbackBooks];
      }
      
      setBooks(finalBooks);
      setHistory([]);

    } catch (error) {
      console.error("Failed to fetch recommendations:", error);
      setBooks(getBooks().sort(() => 0.5 - Math.random()).slice(0, 10));
    } finally {
      setIsLoading(false);
    }
  }, [profile]);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations, key]);


  const handleSwipe = (book: Book, direction: 'left' | 'right') => {
    setBooks((prev) => prev.filter((b) => b.id !== book.id));
    setHistory((prev) => [book, ...prev]);
    if (direction === 'right') {
      addLikedBook(book);
    }
  };

  const handleUndo = () => {
    if (history.length > 0) {
      const lastBook = history[0];
      setHistory((prev) => prev.slice(1));
      setBooks((prev) => [lastBook, ...prev]);
    }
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
              zIndex={books.length - index}
            />
          )).reverse()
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
      <div className="mt-4 flex items-center gap-4">
        <button
          onClick={handleUndo}
          disabled={history.length === 0}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-card text-muted-foreground shadow-md transition-transform duration-200 enabled:hover:scale-110 disabled:opacity-50"
          aria-label="Undo"
        >
          <Undo2 className="h-8 w-8" />
        </button>
      </div>
    </div>
  );
};

export default DiscoveryQueue;
