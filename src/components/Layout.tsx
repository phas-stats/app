// src/components/Layout.tsx
"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import SlidingMenu from "./SlidingMenu";
import Footer from "./Footer";
import Loader from "./Loader";
import { useLayoutContext } from "@/providers/Layout"; // Create this context

export default function Layout({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isLoading } = useLayoutContext(); // Get isLoading from context
  const pathname = usePathname(); // Optional: for route-based styling

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      {/* Sliding Menu */}
      <SlidingMenu onToggle={setMenuOpen} />

      {/* Main Content Area - gets dimmed when menu is open */}
      <main
        className={`relative z-0 p-4 md:p-8 pt-16 transition-all duration-300 flex-1 ${
          menuOpen ? "brightness-75" : "brightness-100"
        }`}
      >
        {children} {/* Use children instead of Outlet */}
      </main>

      {/* Footer */}
      <Footer />

      {isLoading && (
        <div
          className={`fixed inset-0 z-30 grid place-items-center transition-all duration-300 ${
            menuOpen ? "brightness-75" : "brightness-100"
          }`}
        >
          <Loader />
        </div>
      )}
    </div>
  );
}