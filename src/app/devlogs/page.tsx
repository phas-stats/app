import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dev Logs",
  description: "The development logs of the Phas Stas website.",
};

interface PlannedItem {
  category: string;
  items: string[];
}

interface LogEntryData {
  version: string;
  title: string;
  date: string;
  description: string;
  features: string[];
  planned?: PlannedItem[];
}

const logsData: LogEntryData[] = [
  {
    version: "1.1",
    title: "Maps Integration & UI Improvements",
    date: "09-09-25",
    description:
      "This update enhances the website with detailed map statistics and improves integration with external services.",
    features: [
      "Added processing and visualization of played maps for personal profiles",
      "Added played maps statistics to the overall statistics page",
      "Implemented integration with external services for services status monitoring",
      "Various UI fixes and refinements for better user experience",
    ],
  },
  {
    version: "1.0",
    title: "Initial Launch",
    date: "06-09-25",
    description:
      "This is the launching version of this website. The website implements these basic functionalities:",
    features: [
      "Phasmophobia save file upload functionality",
      "Steam authentication for user identification",
      "Steam API integration for data verification",
      "Leaderboards formation and visualization",
      "Aggregated data statistics display",
    ],
    planned: [
      {
        category: "Data Integrity",
        items: ["Data cleaning and model training", "Fraud detection system"],
      },
      {
        category: "Content Expansion",
        items: [
          "Phasmophobia updates log",
          "Phasmophobia Upcoming events section",
          "Daily statistics for metrics displayed",
        ],
      },
      {
        category: "Authentication",
        items: ["Additional auth methods (Google, etc.)"],
      },
      {
        category: "Accessibility",
        items: ["Multilingual support (i18n)", "UI/UX enhancements"],
      },
    ],
  },
];

const Logs = () => {
  return (
    <>
      <div className="max-w-4xl mx-auto p-6 sm:p-8 bg-gray-900 rounded-xl shadow-2xl border border-gray-700 my-12">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-400 mb-2">
            Development Logs
          </h1>
          <div className="w-24 h-1 bg-blue-500 mx-auto rounded-full"></div>
        </div>

        <div className="space-y-8 text-gray-300">
          {logsData.map((log, index) => (
            <LogEntry key={index} log={log} isLatest={index === 0} />
          ))}

          <div className="text-center py-6 border-t border-gray-700 mt-6">
            <p className="text-sm text-gray-500">
              Check back regularly for updates on new features and improvements.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

interface LogEntryProps {
  log: LogEntryData;
  isLatest: boolean;
}

const LogEntry = ({ log, isLatest }: LogEntryProps) => {
  return (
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
        Version {log.version} - {log.title} ({log.date})
        {isLatest && (
          <span className="ml-2 px-2 py-1 text-xs font-bold bg-green-500 text-white rounded-full">
            LATEST
          </span>
        )}
      </h2>

      <div className="space-y-4">
        {/* Plain text description */}
        {log.description && (
          <div className="mb-4">
            <p className="text-gray-300 whitespace-pre-line">
              {log.description}
            </p>
          </div>
        )}

        {/* Features list */}
        <div>
          <p className="font-medium text-blue-300">Features Implemented:</p>
          <ul className="space-y-2 list-disc pl-5 mt-2">
            {log.features.map((feature: string, i: number) => (
              <li key={i}>{feature}</li>
            ))}
          </ul>
        </div>

        {/* Planned updates */}
        {log.planned && log.planned.length > 0 && (
          <div>
            <p className="font-medium text-blue-300 mt-6">Planned Updates:</p>
            <div className="grid md:grid-cols-2 gap-6 mt-4">
              {log.planned.map((plan: PlannedItem, i: number) => (
                <div key={i} className="bg-gray-700 p-4 rounded-lg">
                  <h3 className="font-medium text-blue-300 mb-2">
                    {plan.category}
                  </h3>
                  <ul className="space-y-2 list-disc pl-5">
                    {plan.items.map((item, j) => (
                      <li key={j}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Logs;