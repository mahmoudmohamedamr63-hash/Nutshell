import { useRef } from "react";
export function useReveals<T extends HTMLElement>() {
  return useRef<T>(null);
}
