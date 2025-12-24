import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateColorFromText(text: string): string {
  if (!text) {
    return '#808080'; // Return a default gray if text is empty
  }
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = text.charCodeAt(i) + ((hash << 5) - hash);
    hash = hash & hash; // Convert to 32bit integer
  }

  // Generate HSL values
  const h = hash % 360;
  const s = 40 + (hash % 20); // Saturation between 40% and 60%
  const l = 35 + (hash % 10); // Lightness between 35% and 45%

  return `hsl(${h}, ${s}%, ${l}%)`;
}
