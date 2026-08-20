import type { scrollState } from "@/lib/scroll-state";

declare global {
  interface Window {
    __fmmci?: {
      state?: typeof scrollState;
      lenis?: { scrollTo: (target: number, options?: Record<string, unknown>) => void };
      stage?: {
        palette: () => Record<string, [number, number, number]>;
        camera: () => { width: number; height: number; unit: number };
        points: () => number;
        wordSampled: () => boolean;
      };
    };
  }
}

export {};
