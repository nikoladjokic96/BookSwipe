'use client';

import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { getBooks } from '@/lib/data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Search } from 'lucide-react';

const SearchInterface = () => {
  const [query, setQuery] = useState('');
  const allBooks = useMemo(() => getBooks(), []);

  const filteredBooks = useMemo(() => {
    if (!query) {
      return [];
    }
    const lowercasedQuery = query.toLowerCase();
    return allBooks.filter(
      (book) =>
        book.title.toLowerCase().includes(lowercasedQuery) ||
        book.author.toLowerCase().includes(lowercasedQuery) ||
        book.genres.some((genre) => genre.toLowerCase().includes(lowercasedQuery))
    );
  }, [query, allBooks]);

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
      </div>

      <div className="mt-8">
        {query && filteredBooks.length === 0 && (
          <div className="text-center text-muted-foreground">
            <p>No results found for "{query}".</p>
          </div>
        )}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBooks.map((book) => {
            const coverImage = PlaceHolderImages.find(
              (img) => img.id === book.coverImageId
            );
            return (
              <Card key={book.id} className="flex overflow-hidden">
                {coverImage && (
                  <div className="w-1/3 flex-shrink-0">
                    <Image
                      src={coverImage.imageUrl}
                      alt={coverImage.description}
                      width={200}
                      height={300}
                      className="h-full w-full object-cover"
                      data-ai-hint={coverImage.imageHint}
                    />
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
