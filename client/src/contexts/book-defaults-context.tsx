import { createContext, useContext, useState, type ReactNode } from "react";
import type { bookTypes } from "@shared/schema";

type BookType = typeof bookTypes[number];

interface BookDefaultsContextType {
  defaultLocation: string;
  defaultType: BookType;
  setDefaultLocation: (location: string) => void;
  setDefaultType: (type: BookType) => void;
}

const BookDefaultsContext = createContext<BookDefaultsContextType | undefined>(undefined);

export function BookDefaultsProvider({ children }: { children: ReactNode }) {
  const [defaultLocation, setDefaultLocation] = useState<string>("");
  const [defaultType, setDefaultType] = useState<BookType>("Full Size");

  return (
    <BookDefaultsContext.Provider value={{
      defaultLocation,
      defaultType,
      setDefaultLocation,
      setDefaultType,
    }}>
      {children}
    </BookDefaultsContext.Provider>
  );
}

export function useBookDefaults() {
  const context = useContext(BookDefaultsContext);
  if (context === undefined) {
    throw new Error("useBookDefaults must be used within a BookDefaultsProvider");
  }
  return context;
}
