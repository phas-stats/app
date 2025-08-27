// src/context/Layout.tsx
"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

interface LayoutContextType {
  isLoading: boolean;
  setIsLoading: (isLoading: boolean) => void;
}

const LayoutContext = createContext<LayoutContextType | undefined>(undefined);

export const LayoutProvider = ({ children }: { children: ReactNode }) => {
  const [isLoading, setIsLoading] = useState(false);

  return (
    <LayoutContext.Provider value={{ isLoading, setIsLoading }}>
      {children}
    </LayoutContext.Provider>
  );
};

export const useLayoutContext = () => {
  const context = useContext(LayoutContext);
  if (context === undefined) {
    throw new Error("useLayoutContext must be used within a LayoutProvider");
  }
  return context;
};