import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy - Phas Stats",
  description:
    "Privacy and data collection policy for Phas Stats. Learn how we handle your Phasmophobia statistics and personal data.",
  keywords: "privacy policy, data collection, Phasmophobia privacy, user data",
};

const Privacy = () => {
  return (
    <>
      <div className="max-w-4xl mx-auto p-6 sm:p-8 bg-gray-900 rounded-xl shadow-2xl border border-gray-700 my-12">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-400 mb-2">
            Privacy & Data Collection Policy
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
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
              Data We Collect
            </h2>
            <ul className="space-y-3 list-disc pl-5">
              <li>
                <span className="font-medium">Steam Public Data:</span> We
                collect your public Steam ID and publicly available profile
                information both during authentication and whenever your Steam
                ID is used to request services
              </li>
              <li>
                <span className="font-medium">Voluntary Uploads:</span> When you
                choose to upload your Phasmophobia save file, we process and
                store the contained game statistics
              </li>
              <li>
                <span className="font-medium">Aggregated Data:</span> All user
                data is processed into non-personal statistical information for
                community analysis
              </li>
              <li>
                <span className="font-medium">Security Cookies:</span> We use
                only essential security cookies for session management and
                authentication. No tracking cookies are utilized.
              </li>
            </ul>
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
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
              How We Use Your Data
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-medium text-blue-300 mb-2">
                  Gameplay Analysis
                </h3>
                <p>
                  To generate visualizations of Phasmophobia statistics for
                  individual users
                </p>
              </div>
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-medium text-blue-300 mb-2">
                  Community Statistics
                </h3>
                <p>
                  To create aggregated comparisons and leaderboards visible to
                  all users
                </p>
              </div>
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-medium text-blue-300 mb-2">
                  Service Optimization
                </h3>
                <p>To improve website functionality based on usage patterns</p>
              </div>
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-medium text-blue-300 mb-2">
                  Game Research
                </h3>
                <p>
                  For analysis of Phasmophobia gameplay trends and mechanics
                </p>
              </div>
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
              Data Retention & Control
            </h2>
            <div className="space-y-4">
              <ul className="space-y-3 list-disc pl-5">
                <li>
                  Data voluntarily provided through uploads becomes part of our
                  aggregated statistics and cannot typically be removed by
                  individual users
                </li>
                <li>
                  In exceptional circumstances, users may contact us to review
                  potential data removal requests
                </li>
                <li>
                  All data transfers are encrypted using SSL/TLS protocols
                </li>
                <li>
                  Session cookies are used exclusively for authentication and
                  security purposes
                </li>
                <li>
                  Raw data access is restricted to authorized administrators
                  only
                </li>
              </ul>
            </div>
          </section>

          <section className="bg-gray-800 p-6 rounded-lg border-l-4 border-blue-500">
            <h2 className="text-2xl font-semibold text-white mb-4 flex items-center">
              <svg
                className="w-6 h-6 mr-2 text-blue-400"
                viewBox="0 -0.5 25 25"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M4.41875 12C4.41875 5.6 9.77705 4 12.4562 4H13.4609V8H16.4749V11H20.4936V12C20.4936 18.4 15.4702 20 12.4562 20C9.44215 20 4.41875 18.4 4.41875 12Z"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
                <path
                  d="M9.44214 8H9.44314"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
                <path
                  d="M7.43277 12H7.43377"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
                <path
                  d="M12.4562 13H12.4572"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
                <path
                  d="M10.4468 16H10.4478"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
                <path
                  d="M16.4749 15H16.4759"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
              </svg>
              Cookies & Tracking
            </h2>
            <p>Our cookie usage is minimal and security-focused:</p>
            <ul className="space-y-3 list-disc pl-5 mt-3">
              <li>
                <strong>Session Cookies:</strong> Essential for maintaining
                secure user authentication
              </li>
              <li>
                <strong>Security Tokens:</strong> Used to protect against CSRF
                attacks
              </li>
              <li>
                <strong>No Tracking:</strong> We do not use analytics or
                advertising cookies
              </li>
              <li>
                <strong>No Third-Party Cookies:</strong> All cookies are
                first-party and service-essential
              </li>
            </ul>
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
                  d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Third-Party Data Handling
            </h2>
            <p>We maintain strict controls over data sharing:</p>
            <ul className="space-y-3 list-disc pl-5 mt-3">
              <li>
                Aggregated statistics may be published for community analysis
              </li>
              <li>
                Data may be disclosed if required by law or to protect our
                services
              </li>
            </ul>
          </section>

          <div className="text-center py-6 border-t border-gray-700 mt-6">
            <p className="text-sm text-gray-500 mt-2">
              Your use of this service constitutes acceptance of these data
              practices.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Privacy;
