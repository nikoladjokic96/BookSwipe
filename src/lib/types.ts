export type Book = {
  id: string;
  title: string;
  author: string;
  summary: string;
  genres: string[];
  coverImageUrl?: string;
};

export type UserProfile = {
  name: string;
  age: number | null;
  preferredGenres: string[];
  favoriteAuthors: string | undefined;
  interests: string;
};
