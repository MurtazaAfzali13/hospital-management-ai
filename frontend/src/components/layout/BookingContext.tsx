"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

const Context = createContext<{
  isBookingOpen: boolean;
  selectedDepartment: string;
  openBooking: (department?: string) => void;
  closeBooking: () => void;
  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
} | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [isBookingOpen, setBooking] = useState(false);
  const [selectedDepartment, setDepartment] = useState("primary");
  const [isSearchOpen, setSearch] = useState(false);

  return (
    <Context.Provider
      value={{
        isBookingOpen,
        selectedDepartment,
        openBooking: (department = "primary") => {
          setDepartment(department);
          setBooking(true);
        },
        closeBooking: () => setBooking(false),
        isSearchOpen,
        openSearch: () => setSearch(true),
        closeSearch: () => setSearch(false),
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function useBooking() {
  const value = useContext(Context);
  if (!value) throw new Error("BookingProvider is required");
  return value;
}