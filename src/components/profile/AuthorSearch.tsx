'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import { searchAuthors } from '@/lib/google-books-api';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { LoaderCircle, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AuthorSearchProps {
  value: string[];
  onChange: (value: string[]) => void;
}

export function AuthorSearch({ value, onChange }: AuthorSearchProps) {
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const debouncedQuery = useDebounce(inputValue, 300);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Ensure value is always an array
  const currentAuthors = Array.isArray(value) ? value : [];

  useEffect(() => {
    const fetchAuthors = async () => {
      if (debouncedQuery.length > 2) {
        setIsLoading(true);
        const authors = await searchAuthors(debouncedQuery);
        // Exclude authors that have already been selected
        setSuggestions(authors.filter(author => !currentAuthors.includes(author)));
        setIsLoading(false);
      } else {
        setSuggestions([]);
      }
    };
    fetchAuthors();
  }, [debouncedQuery, currentAuthors]);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleAddAuthor = (author: string) => {
    if (!currentAuthors.includes(author)) {
      onChange([...currentAuthors, author]);
    }
    setInputValue('');
    setSuggestions([]);
  };

  const handleRemoveAuthor = (authorToRemove: string) => {
    onChange(currentAuthors.filter((author) => author !== authorToRemove));
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Input
          type="text"
          placeholder="e.g., J.R.R. Tolkien, Jane Austen"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onFocus={() => setIsFocused(true)}
          className="pr-10"
        />
        {isLoading && (
          <LoaderCircle className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}
      </div>

      {isFocused && (suggestions.length > 0 || isLoading) && (
        <div className="absolute z-10 mt-1 w-full rounded-md border bg-card text-card-foreground shadow-lg">
          <ul className="max-h-60 overflow-y-auto">
            {suggestions.map((author, index) => (
              <li
                key={index}
                className="cursor-pointer px-4 py-2 hover:bg-accent"
                onClick={() => handleAddAuthor(author)}
              >
                {author}
              </li>
            ))}
             {isLoading && suggestions.length === 0 && (
                <li className="px-4 py-2 text-muted-foreground">Loading...</li>
             )}
          </ul>
        </div>
      )}

      <div className="mt-2 flex flex-wrap gap-2">
        {currentAuthors.map((author, index) => (
          <Badge key={index} variant="secondary" className="flex items-center gap-2">
            {author}
            <button
              type="button"
              onClick={() => handleRemoveAuthor(author)}
              className="rounded-full hover:bg-muted-foreground/20"
            >
              <X className="h-3 w-3" />
              <span className="sr-only">Remove {author}</span>
            </button>
          </Badge>
        ))}
      </div>
    </div>
  );
}
