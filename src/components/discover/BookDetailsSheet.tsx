import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import type { Book } from '@/lib/types';
import Image from 'next/image';
import { Badge } from '../ui/badge';
import { useBookContext } from '@/context/BookContext';
import { Button } from '../ui/button';
import { Heart, Trash2 } from 'lucide-react';
import { generateColorFromText } from '@/lib/utils';
import { useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { ScrollArea } from '../ui/scroll-area';

interface BookDetailsSheetProps {
  book: Book;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const BookDetailsSheet = ({ book, isOpen, onOpenChange }: BookDetailsSheetProps) => {
  const { likedBooks, addLikedBook, removeLikedBook } = useBookContext();
  const pathname = usePathname();

  const isBookInLibrary = useMemo(() => likedBooks.some(b => b.id === book.id), [likedBooks, book.id]);
  const showLibraryActions = pathname === '/library' || isBookInLibrary;

  const coverImage = book.coverImageUrl;
  const placeholderColor = useMemo(() => generateColorFromText(book.title), [book.title]);

  const handleAddToLibrary = () => {
    addLikedBook(book);
    onOpenChange(false);
  };
  
  const handleRemoveFromLibrary = () => {
    removeLikedBook(book.id);
    onOpenChange(false);
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[90vh] rounded-t-2xl p-0">
        <div className="mx-auto flex h-full max-w-md flex-col">
          <div className="relative h-2/5 flex-shrink-0 bg-secondary">
            {coverImage ? (
               <Image
                src={coverImage}
                alt={`Cover of ${book.title}`}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center" style={{ backgroundColor: placeholderColor }}>
                <span className="p-4 text-center font-bold text-white drop-shadow-lg">{book.title}</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
          </div>
          <ScrollArea className="flex-1 px-6">
            <SheetHeader className="pt-6 text-left">
              <SheetTitle className="font-headline text-3xl">{book.title}</SheetTitle>
              <SheetDescription className="text-lg">{book.author}</SheetDescription>
            </SheetHeader>
            <div className="mt-4 flex flex-wrap gap-2">
              {book.genres?.map((genre) => (
                <Badge key={genre} variant="secondary">
                  {genre}
                </Badge>
              ))}
            </div>
            <p className="mt-4 pb-6 text-muted-foreground">{book.summary}</p>
          </ScrollArea>
          <div className="flex-shrink-0 border-t bg-background px-6 py-4">
             {showLibraryActions ? (
              <Button
                size="lg"
                variant="destructive"
                className="w-full"
                onClick={handleRemoveFromLibrary}
              >
                <Trash2 className="mr-2 h-5 w-5" />
                Remove from Library
              </Button>
            ) : (
              <Button
                size="lg"
                className="w-full"
                onClick={handleAddToLibrary}
              >
                <Heart className="mr-2 h-5 w-5" />
                Add to Library
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default BookDetailsSheet;
