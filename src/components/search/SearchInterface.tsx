'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { searchGoogleBooks } from '@/lib/google-books-api';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Search, LoaderCircle } from 'lucide-react';
import type { Book } from '@/lib/types';
import { useDebounce } from '@/hooks/use-debounce';
import { generateColorFromText } from '@/lib/utils';

const SearchInterface = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const debouncedQuery = useDebounce(query, 500);

  const handleSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery) {
      setResults([]);
      return;
    }
    setIsLoading(true);
    const books = await searchGoogleBooks(searchQuery);
    setResults(books);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    handleSearch(debouncedQuery);
  }, [debouncedQuery, handleSearch]);

  return (
    <div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search for books, authors, or genres..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10 text-lg"
        />
        {isLoading && (
            <LoaderCircle className="animate-spin absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        )}
      </div>

      <div className="mt-8">
        {debouncedQuery && !isLoading && results.length === 0 && (
          <div className="text-center text-muted-foreground">
            <p>No results found for "{debouncedQuery}".</p>
          </div>
        )}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((book) => {
            const coverImage = book.coverImageUrl;
            return (
              <Card key={book.id} className="flex overflow-hidden">
                {coverImage ? (
                  <div className="relative w-1/3 flex-shrink-0">
                    <Image
                      src={coverImage}
                      alt={`Cover of ${book.title}`}
                      fill
                      sizes="(max-width: 768px) 33vw, (max-width: 1200px) 25vw, 15vw"
                      className="object-contain"
                    />
                  </div>
                ) : (
                   <div 
                      className="flex w-1/3 flex-shrink-0 items-center justify-center p-2"
                      style={{ backgroundColor: generateColorFromText(book.title) }}
                    >
                    <span className="text-center text-xs font-bold text-white drop-shadow-lg">{book.title}</span>
                  </div>
                )}
                <div className="flex flex-col">
                  <CardHeader>
                    <CardTitle className='font-headline text-xl'>{book.title}</CardTitle>
                    <CardDescription>{book.author}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-3">{book.summary}</p>
                  </CardContent>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SearchInterface;
