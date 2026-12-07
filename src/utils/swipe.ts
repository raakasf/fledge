import type React from 'react';

export function createSwipeHandlers(onSwipeLeft: () => void, onSwipeRight: () => void) {
  let startX: number | null = null;
  let startY: number | null = null;

  return {
    onTouchStart: (e: React.TouchEvent) => {
      const t = e.touches[0];
      startX = t.clientX;
      startY = t.clientY;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (startX === null || startY === null) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;
      startX = null;
      startY = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) onSwipeLeft();
        else onSwipeRight();
      }
    },
  };
}
