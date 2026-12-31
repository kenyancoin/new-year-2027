import { useState, useEffect, useCallback } from "react";

export default function useLocalStorage(key, initialValue) {
  const readValue = useCallback(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item === null) {
        return typeof initialValue === "function" ? initialValue() : initialValue;
      }
      return JSON.parse(item);
    } catch {
      return typeof initialValue === "function" ? initialValue() : initialValue;
    }
  }, [key, initialValue]);

  const [storedValue, setStoredValue] = useState(readValue);

  const setValue = useCallback(
    (value) => {
      setStoredValue((prev) => {
        const next = value instanceof Function ? value(prev) : value;
        try {
          window.localStorage.setItem(key, JSON.stringify(next));
        } catch {
          // Ignore quota or privacy errors
        }
        return next;
      });
    },
    [key]
  );

  const resetValue = useCallback(() => {
    const fallback = typeof initialValue === "function" ? initialValue() : initialValue;
    setStoredValue(fallback);
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  }, [key, initialValue]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === key && event.newValue !== null) {
        try {
          setStoredValue(JSON.parse(event.newValue));
        } catch {
          // Ignore malformed JSON
        }
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [key]);

  return [storedValue, setValue, resetValue];
}