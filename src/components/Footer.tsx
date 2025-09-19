"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { FaEnvelope, FaReddit } from "react-icons/fa";

const ScrollToTop = () => {
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

export default function Footer() {
  return (
    <>
      <ScrollToTop />
      <footer className="bg-gray-900 border-t border-gray-700 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 text-center md:text-left">
            {/* Development Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-blue-400 tracking-wider uppercase">
                Development
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="/devlogs"
                    className="text-gray-300 hover:text-blue-400 transition-colors duration-200 flex items-center justify-center md:justify-start"
                  >
                    <span className="hover:translate-x-1 transition-transform">
                      Logs
                    </span>
                  </Link>
                </li>
                <li>
                  <Link
                    href={`https://status.${process.env.NEXT_PUBLIC_SITE_DOMAIN?.replace(
                      "https://",
                      ""
                    )}`}
                    className="text-gray-300 hover:text-blue-400 transition-colors duration-200 flex items-center justify-center md:justify-start"
                  >
                    <span className="hover:translate-x-1 transition-transform">
                      System Status
                    </span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* FAQ Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-blue-400 tracking-wider uppercase">
                FAQs
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="/faq#general"
                    className="text-gray-300 hover:text-blue-400 transition-colors duration-200 flex items-center justify-center md:justify-start"
                  >
                    <span className="hover:translate-x-1 transition-transform">
                      General Questions
                    </span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/faq#technical"
                    className="text-gray-300 hover:text-blue-400 transition-colors duration-200 flex items-center justify-center md:justify-start"
                  >
                    <span className="hover:translate-x-1 transition-transform">
                      Technical Support
                    </span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/faq#data"
                    className="text-gray-300 hover:text-blue-400 transition-colors duration-200 flex items-center justify-center md:justify-start"
                  >
                    <span className="hover:translate-x-1 transition-transform">
                      Data & Privacy
                    </span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Legal Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-blue-400 tracking-wider uppercase">
                Legal
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="/privacy"
                    className="text-gray-300 hover:text-blue-400 transition-colors duration-200 flex items-center justify-center md:justify-start"
                  >
                    <span className="hover:translate-x-1 transition-transform">
                      Privacy & Data Protection
                    </span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/terms"
                    className="text-gray-300 hover:text-blue-400 transition-colors duration-200 flex items-center justify-center md:justify-start"
                  >
                    <span className="hover:translate-x-1 transition-transform">
                      Terms of Service
                    </span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/assets_use"
                    className="text-gray-300 hover:text-blue-400 transition-colors duration-200 flex items-center justify-center md:justify-start"
                  >
                    <span className="hover:translate-x-1 transition-transform">
                      Assets Use
                    </span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact Us Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-blue-400 tracking-wider uppercase">
                Contact Us
              </h3>
              <div className="flex justify-center md:justify-start space-x-6 mt-4">
                <a
                  href="mailto:support@phas-stats.com"
                  aria-label="Email"
                  className="text-gray-400 hover:text-blue-400 transition-colors duration-200"
                >
                  <FaEnvelope className="h-6 w-6" />
                </a>
                <a
                  href="https://www.reddit.com/r/phas__stats"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Reddit"
                  className="text-gray-400 hover:text-blue-400 transition-colors duration-200"
                >
                  <FaReddit className="h-6 w-6" />
                </a>
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="mt-16 pt-8 border-t border-gray-800 text-center">
            <p className="text-gray-500 text-sm">
              &copy; 2025-present Phas Stats. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
