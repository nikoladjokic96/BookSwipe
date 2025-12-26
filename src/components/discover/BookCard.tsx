'use client';

import type { Book } from '@/lib/types';
import Image from 'next/image';
import { useState, useRef, useMemo } from 'react';
import { X, Heart } from 'lucide-react';
import BookDetailsSheet from './BookDetailsSheet';
import { generateColorFromText } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface BookCardProps {
  book: Book;
  onSwipe: (direction: 'left' | 'right') => void;
  isTop: boolean;
  zIndex: number;
}

const BookCard = ({ book, onSwipe, isTop, zIndex }: BookCardProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  const [opacity, setOpacity] = useState(0);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const startPos = useRef({ x: 0, y: 0 });

  const coverImage = book.coverImageUrl;
  const placeholderColor = useMemo(
    () => generateColorFromText(book.title),
    [book.title]
  );

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!isTop) return;
    setIsDragging(true);
    startPos.current = { x: e.clientX, y: e.clientY };
    cardRef.current?.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !isTop) return;
    const dx = e.clientX - startPos.current.x;
    const dy = e.clientY - startPos.current.y;
    setPosition({ x: dx, y: dy });
    setRotation(dx / 20);
    setOpacity(Math.min(Math.abs(dx) / 100, 1));
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isTop) return;
    setIsDragging(false);
    cardRef.current?.releasePointerCapture(e.pointerId);

    const swipeThreshold = 100;
    if (Math.abs(position.x) > swipeThreshold) {
      const direction = position.x > 0 ? 'right' : 'left';
      setPosition({ x: position.x * 2, y: position.y });
      setTimeout(() => onSwipe(direction), 200);
    } else {
      setPosition({ x: 0, y: 0 });
      setRotation(0);
      setOpacity(0);
    }
  };

  const handleClick = () => {
    if (Math.abs(position.x) < 5 && Math.abs(position.y) < 5) {
      setIsSheetOpen(true);
    }
  };

  const dynamicStyle: React.CSSProperties = isDragging
    ? {
        transform: `translate(${position.x}px, ${position.y}px) rotate(${rotation}deg)`,
        cursor: 'grabbing',
        transition: 'none',
        zIndex,
      }
    : {
        transform: `translate(${position.x}px, ${position.y}px) rotate(${rotation}deg)`,
        transition: 'transform 0.3s ease-out',
        zIndex,
      };

  return (
    <>
      <div
        ref={cardRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onClick={handleClick}
        className="absolute inset-0 cursor-grab touch-none flex items-center justify-center"
        style={dynamicStyle}
      >
        <div className="relative h-full max-h-[400px] w-full max-w-[266px] aspect-[2/3] select-none rounded-lg bg-card shadow-lg">
          {/* Cover */}
          <div className="relative h-full w-full aspect-[2/3] overflow-hidden rounded-lg bg-muted flex items-center justify-center">
            {coverImage ? (
              <Image
                src={coverImage}
                alt={`Cover of ${book.title}`}
                fill
                sizes="(max-width: 500px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover"
                priority={isTop}
                draggable={false}
              />
            ) : (
              <div
                className="flex h-full w-full items-center justify-center p-4"
                style={{ backgroundColor: placeholderColor }}
              >
                <span className="text-center font-bold text-white drop-shadow-lg">
                  {book.title}
                </span>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-background/50 p-4 backdrop-blur-sm">
              <h3 className="font-headline text-2xl font-bold text-foreground truncate">
                {book.title}
              </h3>
              <p className="text-md text-foreground/80 truncate">{book.author}</p>
            </div>
          </div>

          {/* Swipe Indicators */}
          <div
            className="absolute left-8 top-8 -rotate-[15deg] rounded-lg border-4 border-red-500 bg-white/50 p-2 opacity-0 backdrop-blur-sm"
            style={{ opacity: position.x < -10 ? opacity : 0, zIndex: 10 }}
          >
            <X className="h-12 w-12 text-red-500" strokeWidth={4} />
          </div>
          <div
            className="absolute right-8 top-8 rotate-[15deg] rounded-lg border-4 border-green-400 bg-white/50 p-2 opacity-0 backdrop-blur-sm"
            style={{ opacity: position.x > 10 ? opacity : 0, zIndex: 10 }}
          >
            <Heart className="h-12 w-12 text-green-400" strokeWidth={4} />
          </div>
        </div>
      </div>
      <BookDetailsSheet
        book={book}
        isOpen={isSheetOpen}
        onOpenChange={setIsSheetOpen}
      />
    </>
  );
};

export default BookCard;
