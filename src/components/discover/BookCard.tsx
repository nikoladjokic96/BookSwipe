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
        className="absolute inset-0 cursor-grab touch-none"
        style={dynamicStyle}
      >
        <div className="relative h-full w-full select-none p-4 shadow-2xl">
          <div className="relative h-full w-full">
            {/* Book Spine (Top) */}
            <div
              className="absolute left-[4px] top-0 h-[24px] w-[calc(100%-18px)] rounded-t-md rounded-r-sm bg-white"
              style={{
                backgroundImage:
                  'linear-gradient(to bottom, #ccc, #ccc 1px, #fff 1px, #fff 2px)',
                backgroundSize: '100% 2px',
                transform: 'skewX(-15deg)',
                transformOrigin: 'top left',
                borderTop: '1px solid #aaa',
              }}
            />

            {/* Page Edges (Side) */}
            <div
              className="absolute right-0 top-[10px] h-[calc(100%-20px)] w-[24px] rounded-r-md bg-white"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #ccc, #ccc 1px, #fff 1px, #fff 2px)',
                backgroundSize: '2px 100%',
                borderRight: '1px solid #aaa',
              }}
            />

            {/* Book Cover */}
            <div
              className={cn(
                'relative h-[calc(100%-8px)] w-[calc(100%-8px)] overflow-hidden rounded-md bg-card shadow-lg',
                'before:absolute before:bottom-0 before:right-0 before:h-1/3 before:w-1/3',
                'before:bg-gradient-to-tr before:from-transparent before:via-transparent before:to-primary/50',
                'before:[border-bottom-left-radius:100%]',
                'before:shadow-[-5px_-5px_10px_rgba(0,0,0,0.3)]',
                'before:transition-opacity before:duration-300 before:opacity-70 before:content-[\'\']'
              )}
              style={{
                top: '8px',
              }}
            >
              {coverImage ? (
                <Image
                  src={coverImage}
                  alt={`Cover of ${book.title}`}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover"
                  priority={isTop}
                />
              ) : (
                <div
                  className="flex h-full w-full items-center justify-center"
                  style={{ backgroundColor: placeholderColor }}
                >
                  <span className="p-4 text-center font-bold text-white drop-shadow-lg">
                    {book.title}
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 p-6 text-primary-foreground">
                <h3 className="font-headline text-3xl font-bold drop-shadow-lg">
                  {book.title}
                </h3>
                <p className="text-lg drop-shadow-md">{book.author}</p>
              </div>
            </div>
          </div>

          {/* Swipe Indicators */}
          <div
            className="absolute left-8 top-8 -rotate-[15deg] rounded-lg border-4 border-red-500 p-2 opacity-0"
            style={{ opacity: position.x < -10 ? opacity : 0, zIndex: 10 }}
          >
            <X className="h-12 w-12 text-red-500" strokeWidth={4} />
          </div>
          <div
            className="absolute right-8 top-8 rotate-[15deg] rounded-lg border-4 border-green-400 p-2 opacity-0"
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
