"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const A4_WIDTH_PX = 794;

export function FitSheet({ children, max = 1, className }: { children: ReactNode; max?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(max);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setZoom(Math.min(max, entry.contentRect.width / A4_WIDTH_PX));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [max]);

  return (
    <div ref={ref} className={className}>
      <div className="sheet-shadow mx-auto w-fit" style={{ zoom }}>
        {children}
      </div>
    </div>
  );
}
