import { useEffect, useRef, useState } from "react";

// hexa types her lines letter by letter
export function useTyping(text: string, msPerLetter = 30) {
  const [count, setCount] = useState(0);
  const timer = useRef<number>(0);

  useEffect(() => {
    setCount(0);
    timer.current = window.setInterval(() => {
      setCount((n) => {
        if (n + 1 >= text.length) window.clearInterval(timer.current);
        return n + 1;
      });
    }, msPerLetter);
    return () => window.clearInterval(timer.current);
  }, [text, msPerLetter]);

  const skip = () => {
    window.clearInterval(timer.current);
    setCount(text.length);
  };

  return { shown: text.slice(0, count), done: count >= text.length, skip };
}
