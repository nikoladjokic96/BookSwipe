
import type { Book } from './types';

const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_BOOKS_API_KEY;
const BASE_URL = 'https://www.googleapis.com/books/v1';

function transformBookData(item: any): Book {
  const volumeInfo = item.volumeInfo;
  
  const imageLinks = volumeInfo.imageLinks;
  let coverImageUrl = imageLinks?.thumbnail || imageLinks?.smallThumbnail;

  if (coverImageUrl) {
    // Remove the page curl effect for a cleaner image
    coverImageUrl = coverImageUrl.replace(/&edge=curl/g, '');
  }

  return {
    id: item.id,
    title: volumeInfo.title || 'No Title',
    author: volumeInfo.authors ? volumeInfo.authors.join(', ') : 'Unknown Author',
    summary: volumeInfo.description || 'No summary available.',
    genres: volumeInfo.categories || [],
    coverImageUrl,
  };
}

export async function searchGoogleBooks(query: string): Promise<Book[]> {
  if (!API_KEY) {
    console.error('Google Books API key is missing.');
    return [];
  }
  
  if (!query) {
    return [];
  }

  try {
    const response = await fetch(
      `${BASE_URL}/volumes?q=${encodeURIComponent(query)}&key=${API_KEY}&maxResults=20`
    );
    if (!response.ok) {
      console.error('Google Books API request failed:', response.statusText);
      return [];
    }
    const data = await response.json();
    return data.items ? data.items.map(transformBookData) : [];
  } catch (error) {
    console.error('Error fetching from Google Books API:', error);
    return [];
  }
}

export async function getRandomBooks(genres: string[], author?: string): Promise<Book[]> {
    if (!API_KEY) {
        console.error('Google Books API key is missing.');
        return [];
    }

    let queryParts: string[] = [];

    if (author) {
        queryParts.push(`inauthor:"${author}"`);
    } else if (genres.length > 0) {
        // Pick one random genre from the list to get a better variety of books
        const randomGenre = genres[Math.floor(Math.random() * genres.length)];
        if(randomGenre) {
          queryParts.push(`subject:"${randomGenre}"`);
        }
    }

    if(queryParts.length === 0) {
      queryParts.push('subject:"fiction"'); // Fallback to a default genre if no author or genre is provided
    }
    
    const query = queryParts.join('+');
    
    // Fetch from a random starting point to get more variety.
    // Google Books API can be inconsistent with totalItems, so we'll pick a reasonable range.
    // Max startIndex is around 950-999 for many queries. Let's use a safe upper bound.
    const randomStartIndex = Math.floor(Math.random() * 200);

    try {
        const response = await fetch(
            `${BASE_URL}/volumes?q=${encodeURIComponent(
                query
            )}&key=${API_KEY}&maxResults=40&startIndex=${randomStartIndex}&orderBy=relevance&printType=books`
        );
        if (!response.ok) {
            console.error('Google Books API request failed:', response.statusText, await response.text());
            return [];
        }
        const data = await response.json();
        const books = data.items ? data.items.map(transformBookData) : [];
        
        // Shuffle the results to provide variety
        return books.sort(() => 0.5 - Math.random());

    } catch (error) {
        console.error('Error fetching random books from Google Books API:', error);
        return [];
    }
}

export async function searchAuthors(query: string): Promise<string[]> {
  if (!API_KEY) {
    console.error('Google Books API key is missing.');
    return [];
  }
  if (!query) {
    return [];
  }

  try {
    const response = await fetch(
      `${BASE_URL}/volumes?q=inauthor:"${encodeURIComponent(
        query
      )}"&key=${API_KEY}&maxResults=10&printType=books&fields=items/volumeInfo/authors`
    );

    if (!response.ok) {
      console.error('Google Books API request failed for authors:', response.statusText);
      return [];
    }

    const data = await response.json();
    if (!data.items) {
      return [];
    }

    const allAuthors = data.items.flatMap((item: any) => item.volumeInfo.authors || []);
    // Filter out authors that don't include the query and then get unique authors
    const uniqueAuthors = [
      ...new Set(
        allAuthors.filter((author: string) =>
          author.toLowerCase().includes(query.toLowerCase())
        )
      ),
    ];
    
    return uniqueAuthors.slice(0, 5); // Return top 5 unique results
  } catch (error) {
    console.error('Error fetching authors from Google Books API:', error);
    return [];
  }
}
