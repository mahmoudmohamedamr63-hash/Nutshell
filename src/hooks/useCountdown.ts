import { useEffect, useState } from "react";

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function useCountdown(initialSeconds: number, warningThresholdSeconds = 300) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    const id = setInterval(() => {
      setSeconds((s) => (s <= 0 ? 0 : s - 1));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return {
    seconds,
    label: `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`,
    isWarning: seconds <= warningThresholdSeconds,
    isExpired: seconds === 0,
  };
}
