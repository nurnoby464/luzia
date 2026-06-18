"use client";
import { useEffect, useState } from "react";
type UserDebounceParams<T> = {
  value: T;
  delay: number;
};

export const useDebounce = <T>({ value, delay }: UserDebounceParams<T>) => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const time = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(time);
    };
  }, [value, delay]);
  return debouncedValue;
};
