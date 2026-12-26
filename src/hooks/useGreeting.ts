import { useEffect, useState } from "react";

function getGreeting(date: Date) {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/**
 * Time-of-day greeting. Resolved after mount so the server render and the
 * first client render match (no hydration warning); the neutral "Welcome back"
 * is shown for that first frame.
 */
export function useGreeting() {
  const [greeting, setGreeting] = useState("Welcome back");

  useEffect(() => {
    setGreeting(getGreeting(new Date()));
  }, []);

  return greeting;
}
