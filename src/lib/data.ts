// This file is no longer used for fetching books, 
// as the application now uses the Google Books API.
// It is kept for reference or potential future use with local data.

import type { Book } from './types';

const books: Book[] = [
 
];

export function getBooks(): Book[] {
  return books;
}

export function getBookById(id: string): Book | undefined {
  return books.find((book) => book.id === id);
}
