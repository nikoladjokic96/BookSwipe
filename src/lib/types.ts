export type Book = {
  id: string;
  title: string;
  author: string;
  summary: string;
  genres: string[];
  coverImageId: string;
};

export type UserProfile = {
  name: string;
  age: number | null;
  preferredGenres: string[];
  favoriteAuthors: string;
  interests: string;
};
