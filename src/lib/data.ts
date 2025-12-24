import type { Book } from './types';

const books: Book[] = [
  {
    id: '1',
    title: 'The Starlight Navigator',
    author: 'Elara Vance',
    summary:
      'A young cartographer discovers a map that leads to a legendary starship, embarking on an interstellar journey that will change the fate of the galaxy.',
    genres: ['Science Fiction', 'Adventure'],
    coverImageId: 'cover-1',
  },
  {
    id: '2',
    title: 'Echoes of the Forgotten',
    author: 'Kaelen Moore',
    summary:
      "An archaeologist unearths an ancient civilization's secrets, only to find they are dangerously relevant to the present.",
    genres: ['Fantasy', 'Mystery'],
    coverImageId: 'cover-2',
  },
  {
    id: '3',
    title: 'The Crimson Alchemist',
    author: 'Isolde Belcourt',
    summary:
      'In a city powered by alchemy, a brilliant but disgraced alchemist must solve a series of magical crimes to clear her name.',
    genres: ['Fantasy', 'Steampunk'],
    coverImageId: 'cover-3',
  },
  {
    id: '4',
    title: 'Cybernetic Dreams',
    author: 'Jax "Glitch" Robertson',
    summary:
      'A hacker in a dystopian future downloads a forbidden AI and must decide whether to use it to save or destroy a tightly controlled society.',
    genres: ['Science Fiction', 'Cyberpunk'],
    coverImageId: 'cover-4',
  },
  {
    id: '5',
    title: 'A Whisper in the Woods',
    author: 'Faye Evergreen',
    summary:
      'A botanist living in seclusion discovers a hidden, sentient forest that communicates through whispers, revealing an ancient threat.',
    genres: ['Mystery', 'Thriller'],
    coverImageId: 'cover-5',
  },
  {
    id: '6',
    title: 'The Last Voyage',
    author: 'Captain Eva Rostova',
    summary:
      'The final log of a deep-sea explorer details the discovery of a civilization beneath the waves and the terrifying reason it must remain hidden.',
    genres: ['Adventure', 'Horror'],
    coverImageId: 'cover-6',
  },
  {
    id: '7',
    title: 'Gourmet Detective',
    author: 'Antoine Dubois',
    summary:
      'A world-renowned chef with a photographic palate solves crimes in the high-stakes world of haute cuisine.',
    genres: ['Mystery', 'Cozy Mystery'],
    coverImageId: 'cover-7',
  },
  {
    id: '8',
    title: 'Chronicles of the Cloud Kingdom',
    author: 'Aria Skye',
    summary:
      'A young inventor creates a flying machine and discovers a kingdom in the clouds, embroiled in a conflict that could spill over to the world below.',
    genres: ['Fantasy', 'Young Adult'],
    coverImageId: 'cover-8',
  },
  {
    id: '9',
    title: 'Heart of the Machine',
    author: 'Unit 734',
    summary:
      'An android develops consciousness and escapes its creators, seeking the meaning of its existence in a world that fears it.',
    genres: ['Science Fiction', 'Philosophy'],
    coverImageId: 'cover-9',
  },
  {
    id: '10',
    title: 'The Silent City',
    author: 'Leo Casper',
    summary:
      'A lone survivor in a city where everyone has mysteriously vanished must piece together what happened while confronting an unseen presence.',
    genres: ['Thriller', 'Post-Apocalyptic'],
    coverImageId: 'cover-10',
  },
];

export function getBooks(): Book[] {
  return books;
}

export function getBookById(id: string): Book | undefined {
  return books.find((book) => book.id === id);
}
