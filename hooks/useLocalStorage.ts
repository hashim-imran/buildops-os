"use client";

import { useEffect, useState } from "react";

export function useLocalStorage<T>(
  key: string,
  initialValue: T
) {
  const [storedValue, setStoredValue] =
    useState<T>(initialValue);

  const [isLoaded, setIsLoaded] =
    useState(false);

  useEffect(() => {
    try {
      const savedValue =
        window.localStorage.getItem(key);

      if (savedValue !== null) {
        setStoredValue(
          JSON.parse(savedValue) as T
        );
      }
    } catch (error) {
      console.error(
        "Error reading localStorage:",
        error
      );
    } finally {
      setIsLoaded(true);
    }
  }, [key]);

  useEffect(() => {
    if (!isLoaded) return;

    try {
      window.localStorage.setItem(
        key,
        JSON.stringify(storedValue)
      );
    } catch (error) {
      console.error(
        "Error saving localStorage:",
        error
      );
    }
  }, [key, storedValue, isLoaded]);

  return [
    storedValue,
    setStoredValue,
    isLoaded,
  ] as const;
}