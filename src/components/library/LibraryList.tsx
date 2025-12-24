'use client';

import { useBookContext } from '@/context/BookContext';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '../ui/button';
import { BookOpen, Library, LoaderCircle, Trash2 } from 'lucide-react';
import { useState, useMemo } from 'react';
import BookDetailsSheet from '../discover/BookDetailsSheet';
import { Book } from '@/lib/types';
import { generateColorFromText } from '@/lib/utils';

const LibraryList = () => {
  const { likedBooks, removeLikedBook, isLoading } = useBookContext();
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
        <LoaderCircle className="h-16 w-16 animate-spin text-muted-foreground" />
        <h3 className="mt-4 font-headline text-2xl font-semibold">
          Loading Your Library...
        </h3>
      </div>
    );
  }

  if (likedBooks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
        <Library className="h-16 w-16 text-muted-foreground" />
        <h3 className="mt-4 font-headline text-2xl font-semibold">
          Your Library is Empty
        </h3>
        <p className="mt-2 text-muted-foreground">
          Swipe right on books in the Discover tab to add them here.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {likedBooks.map((book) => {
          const coverImage = book.coverImageUrl;
          return (
            <Card key={book.id} className="group relative overflow-hidden">
              <CardContent className="p-0">
                {coverImage ? (
                  <Image
                    src={coverImage}
                    alt={`Cover of ${book.title}`}
                    width={400}
                    height={600}
                    className="aspect-[2/3] w-full object-contain"
                  />
                ) : (
                   <div 
                      className="flex aspect-[2/3] w-full items-center justify-center p-2"
                      style={{ backgroundColor: generateColorFromText(book.title) }}
                    >
                    <span className="text-center text-sm font-bold text-white drop-shadow-lg">{book.title}</span>
                  </div>
                )}
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/70 p-2 opacity-0 transition-opacity group-hover:opacity-100">
                  <Button size="sm" className="w-full" onClick={() => setSelectedBook(book)}>
                    <BookOpen className="mr-2 h-4 w-4" />
                    Details
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="w-full"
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
      {selectedBook && (
          <BookDetailsSheet book={selectedBook} isOpen={!!selectedBook} onOpenChange={() => setSelectedBook(null)} />
      )}
    </>
  );
};

export default LibraryList;
