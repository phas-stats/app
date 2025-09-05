import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Assets Use",
  description: "Information about assets used on our website, including fonts, backgrounds, and badges."
};

const AssetsUse = () => {
  return (
    <>
      <div className="max-w-4xl mx-auto p-6 sm:p-8 bg-gray-900 rounded-xl shadow-2xl border border-gray-700 my-12">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-400 mb-2">
            Assets Use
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
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              October Crow Font
            </h2>
            <div className="space-y-3">
              <p>
                <strong>License:</strong> This font is distributed under a <strong>Freeware License</strong>, which means:
              </p>
              <p>
                <strong>Source:</strong> The font was obtained from{" "}
                <a 
                  href="https://online-fonts.com/fonts/october-crow" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:underline"
                >
                  online-fonts.com
                </a>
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
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              Backgrounds and Accents
            </h2>
            <div className="space-y-3">
              <p>
                All backgrounds and accent elements for legacy badges used on this website are sourced from open-source repositories and public domain resources.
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
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
              Our Asset Usage Policy
            </h2>
            <div className="space-y-3">
              <p>
                We are committed to respecting intellectual property rights and providing proper attribution for all assets used on this website.
              </p>
              <p>
                If you believe we have used an asset in error or without proper attribution, please contact us immediately so we can address the issue.
              </p>
            </div>
          </section>

          <div className="text-center py-6 border-t border-gray-700 mt-6">
            <p className="text-xs text-gray-500 mt-4">
              For questions about our asset usage, please contact us.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default AssetsUse;