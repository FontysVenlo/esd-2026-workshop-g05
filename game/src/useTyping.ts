import { useEffect, useRef, useState } from "react";

// hexa types her lines letter by letter.
// "times" counts how often she said something, so the same line is typed again
export function useTyping(text: string, times: number, onLetters?: () => void, msPerLetter = 30) {
  const [count, setCount] = useState(0);
  const timer = useRef<number>(0);

  // every second letter, for the voice blips
  useEffect(() => {
    if (count > 0 && count < text.length && count % 2 === 0 && text[count] !== " ") onLetters?.();
  }, [count]);

  useEffect(() => {
    setCount(0);
    timer.current = window.setInterval(() => {
      setCount((n) => {
        if (n + 1 >= text.length) window.clearInterval(timer.current);
        return n + 1;
      });
    }, msPerLetter);
    return () => window.clearInterval(timer.current);
  }, [text, times, msPerLetter]);

  const skip = () => {
    window.clearInterval(timer.current);
    setCount(text.length);
  };

  return { shown: text.slice(0, count), done: count >= text.length, skip };
}
