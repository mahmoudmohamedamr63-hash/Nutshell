"use client";

import { useGreeting } from "@/hooks/useGreeting";

/** "Good morning, Mahmoud". Needs the browser clock, so it is the only client part of the dashboard header. */
export function Greeting({ name }: { name: string }) {
  const greeting = useGreeting();
  return (
    <>
      {greeting}, {name}
    </>
  );
}
