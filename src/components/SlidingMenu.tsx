"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../providers/Auth";

interface SlidingMenuProps {
  onToggle?: (isOpen: boolean) => void;
}

export default function SlidingMenu({ onToggle }: SlidingMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isFirstVisit, setIsFirstVisit] = useState(false);
  const { isAuth, steamId, logout } = useAuth();

  // Check if it's the user's first visit
  useEffect(() => {
    const hasVisitedBefore = sessionStorage.getItem("hasVisitedBefore");

    if (!hasVisitedBefore) {
      setIsFirstVisit(true);
      sessionStorage.setItem("hasVisitedBefore", "true");

      // Remove the glow effect after 5 seconds
      const timer = setTimeout(() => {
        setIsFirstVisit(false);
      }, 2 * 60 * 1000);

      return () => clearTimeout(timer);
    }
  }, []);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        !target.closest(".menu-container") &&
        !target.closest(".menu-toggle")
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Notify parent when menu state changes
  useEffect(() => {
    if (onToggle) {
      onToggle(isOpen);
    }
  }, [isOpen, onToggle]);

  const handleLogout = async () => {
    await logout();
    setIsOpen(false);
  };

  return (
    <>
      {/* Menu Toggle Button */}
      <button
        className={`menu-toggle fixed z-50 p-3 bg-gray-800 hover:bg-gray-700 rounded-full transition-all duration-300 
    ${isOpen ? "left-[calc(16rem-40px)]" : "left-4"} top-4
    ${
      isFirstVisit
        ? "ring-4 ring-blue-700 ring-opacity-80 shadow-lg shadow-blue-700/50 animate-pulse"
        : ""
    }`}
        onClick={() => {
          setIsOpen(!isOpen);
          setIsFirstVisit(false); // Remove glow when clicked
        }}
        style={{ overflow: "visible" }}
      >
        <div className="relative w-6 h-6">
          <span
            className={`absolute left-0 top-1/2 w-6 h-0.5 bg-white transform transition-all duration-300 ${
              isOpen ? "rotate-45 translate-y-0" : "-translate-y-2"
            }`}
          ></span>
          <span
            className={`absolute left-0 top-1/2 w-6 h-0.5 bg-white transform transition-all duration-300 ${
              isOpen ? "opacity-0" : ""
            }`}
          ></span>
          <span
            className={`absolute left-0 top-1/2 w-6 h-0.5 bg-white transform transition-all duration-300 ${
              isOpen ? "-rotate-45 translate-y-0" : "translate-y-2"
            }`}
          ></span>
        </div>
      </button>

      {/* Animated Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="menu-container fixed top-0 left-0 h-full z-40 bg-gray-800 shadow-xl w-64"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <div className="p-6 h-full flex flex-col">
              {/* Apply October Crow font to the title */}
              <h2
                className="text-2xl font-bold mb-8 text-white"
                style={{ fontFamily: "'October Crow', sans-serif" }}
              >
                Phas Stats
              </h2>

              <nav className="flex-1 overflow-y-auto">
                <ul className="space-y-4">
                  {!isAuth ? (
                    <MenuItem
                      href="/"
                      icon="🎮"
                      title="Get Your Profile Info"
                      description="Check your Phasmophobia stats with Steam"
                      onClick={() => setIsOpen(false)}
                    />
                  ) : null}
                  {isAuth ? (
                    <MenuItem
                      href="/"
                      icon="🏠"
                      title="Home"
                      description="View global stats or check another user's stats"
                      onClick={() => setIsOpen(false)}
                    />
                  ) : null}
                  <MenuItem
                    href="/leaderboard"
                    icon="🏆"
                    title="Leaderboard"
                    description="Check out Phasmophobia players rankings"
                    onClick={() => setIsOpen(false)}
                  />

                  {/* Conditionally render profile and logout buttons */}
                  {isAuth && (
                    <>
                      <MenuItem
                        href={`/profile/${steamId}`}
                        icon="👤"
                        title="My Profile"
                        description="View your personal Phasmophobia stats"
                        onClick={() => setIsOpen(false)}
                      />
                      <MenuItem
                        href="#"
                        icon="🔓"
                        title="Logout"
                        description="Sign out of your account"
                        onClick={handleLogout}
                        isButton={true}
                      />
                    </>
                  )}
                </ul>
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overlay */}
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black/50 z-30"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}

interface MenuItemProps {
  href: string;
  icon: string;
  title: string;
  description: string;
  onClick: () => void;
  isButton?: boolean;
}

function MenuItem({
  href,
  icon,
  title,
  description,
  onClick,
  isButton = false,
}: MenuItemProps) {
  const content = (
    <div className="flex items-start w-full">
      <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 bg-gray-700 rounded-lg mr-3 group-hover:bg-blue-600 transition-all duration-200">
        <span className="text-xl group-hover:scale-110 transition-transform duration-200">
          {icon}
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-white group-hover:text-blue-400 transition">
          {title}
        </h3>
        <p className="text-sm text-gray-400 break-words">{description}</p>
      </div>
    </div>
  );

  return (
    <li className="w-full">
      {isButton ? (
        <button
          onClick={onClick}
          className="w-full group flex items-start p-3 rounded-lg hover:bg-gray-700 transition text-left"
        >
          {content}
        </button>
      ) : (
        <Link
          href={href}
          onClick={onClick}
          className="group flex items-start p-3 rounded-lg hover:bg-gray-700 transition w-full"
        >
          {content}
        </Link>
      )}
    </li>
  );
}
