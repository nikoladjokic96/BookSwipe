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
  const { addLikedBook, profile, likedBooks } = useBookContext();
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [seenBookIds, setSeenBookIds] = useState<Set<string>>(new Set());
  const [isOutOfBooks, setIsOutOfBooks] = useState(false);
  const isFetching = useRef(false);
  const queryQueue = useRef<({type: 'author', value: string} | {type: 'genre', value: string})[]>([]);
  const exhaustedLastQuery = useRef(true);


  const buildQueryQueue = useCallback(() => {
    if (!profile) return;
    
    // Prioritize authors, then genres
    const authorQueries = (profile.favoriteAuthors || []).map(author => ({ type: 'author' as const, value: author }));
    const genreQueries = (profile.preferredGenres || []).map(genre => ({ type: 'genre' as const, value: genre }));
    
    queryQueue.current = [...authorQueries, ...genreQueries];
  }, [profile]);

  useEffect(() => {
    buildQueryQueue();
  }, [buildQueryQueue]);


  const fetchRecommendations = useCallback(async (forceReset = false) => {
    if (isFetching.current || !profile) return;
    if (queryQueue.current.length === 0 && !forceReset) {
      setIsOutOfBooks(true);
      return;
    }

    isFetching.current = true;
    setIsLoading(true);

    if (forceReset) {
      buildQueryQueue();
      exhaustedLastQuery.current = true;
    }

    try {
      let newBooks: Book[] = [];
      let attempts = 0;
      const libraryBookIds = new Set(likedBooks.map(b => b.id));

      while(newBooks.length === 0 && attempts < queryQueue.current.length * 2) { // Increased attempts to allow cycling
        if(exhaustedLastQuery.current) {
           const nextQuery = queryQueue.current.shift();
           if (!nextQuery) {
              setIsOutOfBooks(true);
              break;
           }
           queryQueue.current.push(nextQuery);
        }

        const currentQuery = queryQueue.current[queryQueue.current.length - 1];
        let fetchedRecommendedBooks: Book[] = [];

        if (currentQuery.type === 'author') {
          fetchedRecommendedBooks = await getRandomBooks([], currentQuery.value);
        } else {
          fetchedRecommendedBooks = await getRandomBooks([currentQuery.value]);
        }
        
        // Ensure we don't add books that are already seen, in the library, or currently in the queue
        const currentBookIds = new Set(books.map(b => b.id));
        const allSeenIds = new Set([...seenBookIds, ...libraryBookIds, ...currentBookIds]);
        const filteredBooks = fetchedRecommendedBooks.filter(book => !allSeenIds.has(book.id));
        
        if(filteredBooks.length > 0) {
            newBooks = filteredBooks;
            exhaustedLastQuery.current = false;
        } else {
            exhaustedLastQuery.current = true;
        }
        attempts++;
      }
      
      if (newBooks.length > 0) {
        setBooks(prevBooks => [...prevBooks, ...newBooks]);
        setIsOutOfBooks(false);
      } else {
        setIsOutOfBooks(true);
      }
  
    } catch (error) {
      console.error("Failed to fetch books:", error);
      setBooks([]);
    } finally {
      setIsLoading(false);
      isFetching.current = false;
    }
  }, [profile, seenBookIds, buildQueryQueue, likedBooks, books]);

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

  if (isLoading && books.length === 0 && !isOutOfBooks) {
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
      <div className="relative h-full max-h-[600px] w-full max-w-[360px] aspect-[3/5]">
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
                          Start Over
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
