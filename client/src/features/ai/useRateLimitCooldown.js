import { useEffect, useState } from "react";

// How long an AI button waits after the server answered 429, which means the AI
// service is getting too many requests. The server has already retried once.
const COOLDOWN_SECONDS = 15;

export const cooldownLabel = (seconds) => `Try again in ${seconds}s`;

// The seconds left before an AI button may be used again after a rate limit.
// Pass the error of every failed request to startIfRateLimited.
export function useRateLimitCooldown() {
  // The wait counts down to a fixed time, so it stays right when the browser
  // runs timers late, for example in a background tab or after sleep.
  const [endsAt, setEndsAt] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!endsAt) return;

    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));

      // React skips the render when the number is unchanged.
      setSecondsLeft(left);
      if (left === 0) setEndsAt(0);
    }, 250);
    return () => clearInterval(timer);
  }, [endsAt]);

  const startIfRateLimited = (error) => {
    if (error?.response?.status !== 429) return;

    setSecondsLeft(COOLDOWN_SECONDS);
    setEndsAt(Date.now() + COOLDOWN_SECONDS * 1000);
  };

  return { secondsLeft, startIfRateLimited };
}
