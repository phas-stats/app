"use client";

import React, { useState, useEffect, ReactNode } from "react";

interface AppContextType {
  appId: number;
  setAppId: (id: number) => void;
}

export const AppContext = React.createContext<AppContextType>({
  appId: 0,
  setAppId: () => {},
});

export const AppContextProvider = ({ 
  children, 
  defaultAppId 
}: { 
  children: ReactNode;
  defaultAppId: number;
}) => {
  const [appId, setAppId] = useState<number>(defaultAppId);

  return (
    <AppContext.Provider value={{ appId, setAppId }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = React.useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppContextProvider");
  }
  return context;
};