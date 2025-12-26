'use client';

import { useBookContext } from '@/context/BookContext';
import { getRandomBooks } from '@/lib/google-books-api';
import type { Book } from '@/lib/types';
import { Flame, RefreshCcw } from 'lucide-react';
import { useEffect, useState, useCallback, useRef } from 'react';
import { Skeleton } from '../ui/skeleton';
import BookCard from './BookCard';
import { Button } from '../ui/button';

const DiscoveryQueue = () => {
  const { addLikedBook, profile, allGenres } = useBookContext();
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [seenBookIds, setSeenBookIds] = useState<Set<string>>(new Set());
  const [isOutOfBooks, setIsOutOfBooks] = useState(false);
  const isFetching = useRef(false);
  const searchMode = useRef<'genre' | 'author'>('genre');

  const fetchRecommendations = useCallback(async (forceAllGenres = false) => {
    if (!profile || isFetching.current) return;
  
    isFetching.current = true;
    setIsLoading(true);
    setIsOutOfBooks(false);
  
    try {
      let recommendedBooks: Book[] = [];
      const hasFavoriteAuthors = profile.favoriteAuthors && profile.favoriteAuthors.length > 0;
  
      // Alternate between searching by genre and by author if authors are available
      if (hasFavoriteAuthors && searchMode.current === 'author') {
        const randomAuthor = profile.favoriteAuthors![Math.floor(Math.random() * profile.favoriteAuthors!.length)];
        recommendedBooks = await getRandomBooks([], randomAuthor);
        searchMode.current = 'genre'; // Switch to genre for next fetch
      } else {
        const genresToFetch = forceAllGenres ? allGenres : profile.preferredGenres;
        recommendedBooks = await getRandomBooks(genresToFetch);
        if (hasFavoriteAuthors) {
          searchMode.current = 'author'; // Switch to author for next fetch
        }
      }
      
      const newBooks = recommendedBooks.filter(book => !seenBookIds.has(book.id));
      
      if (newBooks.length === 0 && books.length === 0) {
        setIsOutOfBooks(true);
        // If we found no books, try the other search mode immediately
        if (hasFavoriteAuthors) {
            const fallbackGenres = forceAllGenres ? allGenres : profile.preferredGenres;
            const fallbackBooks = await getRandomBooks(fallbackGenres);
            const finalNewBooks = fallbackBooks.filter(book => !seenBookIds.has(book.id));
            if(finalNewBooks.length > 0){
                 setBooks(prevBooks => [...prevBooks, ...finalNewBooks]);
                 setIsOutOfBooks(false);
            }
        }
      } else {
        setBooks(prevBooks => [...prevBooks, ...newBooks]);
      }
  
    } catch (error) {
      console.error("Failed to fetch books:", error);
      setBooks([]);
    } finally {
      setIsLoading(false);
      isFetching.current = false;
    }
  }, [profile, seenBookIds, allGenres, books.length]);

  useEffect(() => {
    if (profile && books.length === 0 && !isFetching.current) {
      fetchRecommendations();
    }
  }, [profile, books.length, fetchRecommendations]);

  const handleSwipe = (book: Book, direction: 'left' | 'right') => {
    if (direction === 'right') {
      addLikedBook(book);
    }
    setSeenBookIds(prev => new Set(prev).add(book.id));
    setBooks((prev) => prev.filter((b) => b.id !== book.id));
  };
  
  useEffect(() => {
    // If we are running out of books, fetch more.
    if (profile && books.length < 5 && !isFetching.current) {
      fetchRecommendations();
    }
  }, [books.length, profile, fetchRecommendations]);

  if (isLoading && books.length === 0) {
    return (
      <div className="relative mx-auto h-[calc(100vh-80px)] max-w-sm overflow-hidden p-4">
        <div className="relative h-full w-full select-none rounded-lg bg-card shadow-lg">
          <Skeleton className="h-full w-full" />
        </div>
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
             {isLoading ? (
               <>
                <RefreshCcw className="mb-4 h-16 w-16 animate-spin text-muted-foreground" />
                <h3 className="font-headline text-2xl font-bold">Finding More Books...</h3>
               </>
             ) : (
                <>
                  <Flame className="mb-4 h-16 w-16 text-muted-foreground" />
                  <h3 className="font-headline text-2xl font-bold">All Caught Up!</h3>
                  {isOutOfBooks ? (
                    <>
                      <p className="mb-6 text-muted-foreground">
                        You've seen all recommendations for your preferences.
                      </p>
                      <div className="flex flex-col gap-4">
                        <Button
                          onClick={() => fetchRecommendations(true)}
                          className="w-full"
                        >
                          Widen Search
                        </Button>
                        <Button
                          onClick={() => fetchRecommendations()}
                          variant="outline"
                          className="w-full"
                        >
                          Refresh Recommendations
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="mb-6 text-muted-foreground">
                        There are no new books right now. Try again!
                      </p>
                      <Button
                        onClick={() => fetchRecommendations()}
                        className="mt-4 rounded-full px-6 py-2"
                      >
                        Get New Recommendations
                      </Button>
                    </>
                  )}
                </>
             )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DiscoveryQueue;
