// src/context/App.tsx
"use client";

import React, { useState, useEffect, ReactNode } from "react";

// Define the context type
interface AppContextType {
  appId: number;
  setAppId: (id: number) => void;
}

// Create the context with default values
export const AppContext = React.createContext<AppContextType>({
  appId: 0,
  setAppId: () => {},
});

// Provider component
export const AppContextProvider = ({ children }: { children: ReactNode }) => {
  const [appId, setAppId] = useState<number>(0);

  // You can add initialization logic here
  useEffect(() => {
    // Example: Load appId from environment variables or API
    const initialAppId = 739630; // Default Phasmophobia app ID
    
    setAppId(initialAppId);
  }, []);

  return (
    <AppContext.Provider value={{ appId, setAppId }}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook for using the context
export const useAppContext = () => {
  const context = React.useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppContextProvider");
  }
  return context;
};