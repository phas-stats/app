import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service for Phas Stats - Understand the conditions and guidelines for using our Phas Stats service.",
    
};

const Terms = () => {
  return (
    <>
      <div className="max-w-4xl mx-auto p-6 sm:p-8 bg-gray-900 rounded-xl shadow-2xl border border-gray-700 my-12">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-400 mb-2">
            Terms of Service
          </h1>
          <div className="w-24 h-1 bg-blue-500 mx-auto rounded-full"></div>
        </div>

        <div className="space-y-8 text-gray-300">
          <section className="bg-gray-800 p-6 rounded-lg border-l-4 border-blue-500">
            <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
              <svg
                className="w-6 h-6 mr-2 text-blue-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              Definitions
            </h2>
            <div className="space-y-3">
              <p>
                <strong>User:</strong> Any individual who accesses or interacts
                with the Service.
              </p>
              <p>
                <strong>Service:</strong> Phas Stats website and its associated
                functionality that collects, processes, and visualizes game
                statistics.
              </p>
              <p>
                <strong>Provided Service:</strong> Aggregation and visualization
                of Phasmophobia game statistics collected through Steam API and
                user-submitted data.
              </p>
              <p>
                <strong>Content:</strong> All visualizations, text, graphics,
                and data representations provided by the Service.
              </p>
            </div>
          </section>

          <section className="bg-gray-800 p-6 rounded-lg border-l-4 border-blue-500">
            <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
              <svg
                className="w-6 h-6 mr-2 text-blue-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                />
              </svg>
              Service Purpose
            </h2>
            <div className="space-y-3">
              <p className="font-medium text-blue-300">
                Phas Stats is a non-profit community service designed to help
                Phasmophobia players understand their gameplay patterns.
              </p>
              <p>The Service collects game data through:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Steam Web API (public profile information only)</li>
                <li>
                  User-submitted save files (strictly voluntary contributions)
                </li>
              </ul>
              <p>
                This data is aggregated and presented through graphical
                visualizations to help users understand gameplay statistics and
                community trends. No commercial use is made of collected data.
              </p>
            </div>
          </section>

          <section className="bg-gray-800 p-6 rounded-lg border-l-4 border-blue-500">
            <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
              <svg
                className="w-6 h-6 mr-2 text-blue-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              User Rights & Responsibilities
            </h2>
            <div className="space-y-3">
              <h3 className="text-lg font-medium text-blue-300">
                You have the right to:
              </h3>
              <ul className="list-disc pl-5 space-y-2">
                <li>Access publicly available information on the Service</li>
                <li>
                  View personal and aggregated statistics through our
                  visualizations
                </li>
                <li>
                  Submit voluntary data contributions through approved methods
                </li>
              </ul>

              <h3 className="text-lg font-medium text-blue-300 mt-4">
                You agree to:
              </h3>
              <ul className="list-disc pl-5 space-y-2">
                <li>Provide accurate information when submitting data</li>
                <li>Use the Service only for lawful purposes</li>
                <li>Respect the privacy of other users</li>
              </ul>
            </div>
          </section>

          <section className="bg-gray-800 p-6 rounded-lg border-l-4 border-blue-500">
            <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
              <svg
                className="w-6 h-6 mr-2 text-blue-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
              Prohibited Activities
            </h2>
            <div className="space-y-3">
              <p className="text-red-300 font-medium">
                Violation of these prohibitions may result in immediate
                termination of access:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  Any malicious activity including DDoS attacks or service
                  disruption
                </li>
                <li>
                  Attempts to compromise Service functionality or data integrity
                </li>
                <li>
                  Submission of falsified, manipulated, or unauthorized data
                </li>
                <li>
                  Reverse engineering or unauthorized access to Service systems
                </li>
                <li>
                  Automated scraping or data collection without explicit
                  permission
                </li>
                <li>Commercial use of Service data without written consent</li>
              </ul>
            </div>
          </section>

          <section className="bg-gray-800 p-6 rounded-lg border-l-4 border-blue-500">
            <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
              <svg
                className="w-6 h-6 mr-2 text-blue-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              Service Obligations
            </h2>
            <div className="space-y-3">
              <p>We commit to:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  Maintain security of collected data using industry-standard
                  practices
                </li>
                <li>Provide read-only access to authorized data</li>
                <li>Ensure Service availability</li>
                <li>Clearly communicate all data collection practices</li>
                <li>Respond to legitimate data requests</li>
              </ul>
            </div>
          </section>

          <section className="bg-gray-800 p-6 rounded-lg border-l-4 border-blue-500">
            <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
              <svg
                className="w-6 h-6 mr-2 text-blue-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              Service Rights
            </h2>
            <div className="space-y-3">
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  Modify or discontinue Service at any time without liability
                </li>
                <li>Restrict access to users violating these Terms</li>
                <li>
                  Process collected data for Service improvement and maintenance
                </li>
                <li>Display aggregated, anonymized statistics publicly</li>
                <li>
                  Update these Terms with 30 days notice for significant changes
                </li>
                <li>
                  Remove content that violates these Terms at our discretion
                </li>
              </ul>
            </div>
          </section>

          <section className="bg-gray-800 p-6 rounded-lg border-l-4 border-blue-500">
            <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
              <svg
                className="w-6 h-6 mr-2 text-blue-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Data Retention
            </h2>
            <div className="space-y-3">
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  User-submitted data is retained indefinitely unless deletion
                  is requested
                </li>
                <li>
                  Aggregated statistics may be retained permanently without
                  personal identifiers
                </li>
                <li>
                  Users may request data deletion by contacting the service
                  administrators
                </li>
              </ul>
            </div>
          </section>

          <div className="p-4 bg-gray-700 rounded-lg border border-yellow-400">
            <p className="font-bold text-yellow-300 mb-2">
              IMPORTANT DISCLAIMERS:
            </p>
            <div className="space-y-3">
              <div className="flex items-start">
                <svg
                  className="w-5 h-5 text-yellow-400 mt-0.5 mr-2 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <p className="text-white">
                  This Service is{" "}
                  <span className="font-bold">not affiliated</span> with Steam,
                  Valve Corporation, or Kinetic Games. All game data belongs to
                  their respective owners.
                </p>
              </div>
              <div className="flex items-start">
                <svg
                  className="w-5 h-5 text-yellow-400 mt-0.5 mr-2 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <p className="text-white">
                  The Service is provided "as-is" without warranties of any
                  kind. We do not guarantee accuracy, completeness, or
                  reliability of any statistics.
                </p>
              </div>
            </div>
          </div>

          <div className="text-center py-6 border-t border-gray-700 mt-6">
            <p className="text-sm text-gray-400">
              By using Phas Stats, you acknowledge that you have read,
              understood, and agree to be bound by these Terms of Service.
            </p>
            <p className="text-xs text-gray-500 mt-4">
              For questions about these Terms, please contact the service
              administrators.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Terms;
