'use client';

import { useBookContext } from '@/context/BookContext';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '../ui/button';
import { BookOpen, Library, LoaderCircle, Search, Trash2 } from 'lucide-react';
import { useState, useMemo } from 'react';
import BookDetailsSheet from '../discover/BookDetailsSheet';
import { Book } from '@/lib/types';
import { generateColorFromText } from '@/lib/utils';
import { Input } from '../ui/input';

const LibraryList = () => {
  const { likedBooks, removeLikedBook, isLoading } = useBookContext();
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBooks = useMemo(() => {
    if (!searchQuery) {
      return likedBooks;
    }
    return likedBooks.filter(
      (book) =>
        book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.author.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [likedBooks, searchQuery]);

  if (isLoading && likedBooks.length === 0) {
    return (
      <div className="flex h-[calc(100vh-80px)] flex-col items-center justify-center p-4 text-center">
        <LoaderCircle className="h-16 w-16 animate-spin text-muted-foreground" />
        <h3 className="mt-4 font-headline text-2xl font-semibold">
          Loading Your Library...
        </h3>
      </div>
    );
  }

  return (
    <>
      <div className="container mx-auto max-w-6xl px-4 py-8">
        <div className="mb-8 space-y-4">
          <h1 className="font-headline text-4xl font-bold text-foreground">
            My Library
          </h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search your library..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-full bg-muted pl-10 text-base"
            />
          </div>
        </div>

        {filteredBooks.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {filteredBooks.map((book) => {
              const coverImage = book.coverImageUrl;
              return (
                <Card
                  key={book.id}
                  className="group relative overflow-hidden rounded-lg shadow-md transition-shadow duration-300 hover:shadow-xl"
                >
                  <CardContent className="p-0">
                    {coverImage ? (
                      <Image
                        src={coverImage}
                        alt={`Cover of ${book.title}`}
                        width={400}
                        height={600}
                        className="aspect-[2/3] w-full object-cover"
                      />
                    ) : (
                      <div
                        className="flex aspect-[2/3] w-full items-center justify-center p-2"
                        style={{
                          backgroundColor: generateColorFromText(book.title),
                        }}
                      >
                        <span className="text-center text-sm font-bold text-white drop-shadow-lg">
                          {book.title}
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/75 p-2 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                      <Button
                        size="sm"
                        className="w-full text-xs"
                        onClick={() => setSelectedBook(book)}
                      >
                        <BookOpen className="mr-2 h-4 w-4" />
                        Details
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="w-full text-xs"
                        onClick={() => removeLikedBook(book.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Remove
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="flex h-[calc(100vh-250px)] flex-col items-center justify-center rounded-lg border-2 border-dashed bg-card p-12 text-center">
            <Library className="h-16 w-16 text-muted-foreground" />
            <h3 className="mt-4 font-headline text-2xl font-semibold">
              {searchQuery
                ? 'No Books Found'
                : 'Your Library is Empty'}
            </h3>
            <p className="mt-2 text-muted-foreground">
              {searchQuery
                ? `No books in your library match "${searchQuery}".`
                : 'Swipe right on books in the Discover tab to add them here.'}
            </p>
          </div>
        )}
      </div>
      {selectedBook && (
        <BookDetailsSheet
          book={selectedBook}
          isOpen={!!selectedBook}
          onOpenChange={() => setSelectedBook(null)}
        />
      )}
    </>
  );
};

export default LibraryList;
