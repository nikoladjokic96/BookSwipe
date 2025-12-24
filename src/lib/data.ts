// This file is no longer used for fetching books, 
// as the application now uses the Google Books API.
// It is kept for reference or potential future use with local data.

import type { Book } from './types';

const books: Book[] = [
  {
    id: '1',
    title: 'The Starlight Navigator',
    author: 'Elara Vance',
    summary:
      'A young cartographer discovers a map that leads to a legendary starship, embarking on an interstellar journey that will change the fate of the galaxy.',
    genres: ['Science Fiction', 'Adventure'],
    coverImageUrl: 'http://books.google.com/books/content?id=s1gVAAAAYAAJ&printsec=frontcover&img=1&zoom=1&edge=curl&source=gbs_api',
  },
  {
    id: '2',
    title: 'Echoes of the Forgotten',
    author: 'Kaelen Moore',
    summary:
      "An archaeologist unearths an ancient civilization's secrets, only to find they are dangerously relevant to the present.",
    genres: ['Fantasy', 'Mystery'],
    coverImageUrl: 'http://books.google.com/books/content?id=s1gVAAAAYAAJ&printsec=frontcover&img=1&zoom=1&edge=curl&source=gbs_api',
  },
];

export function getBooks(): Book[] {
  return books;
}

export function getBookById(id: string): Book | undefined {
  return books.find((book) => book.id === id);
}
