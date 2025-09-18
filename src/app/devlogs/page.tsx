import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Development Logs",
  description: "Follow the evolution of Phas Stas as we enhance your Phasmophobia stat tracking experience.",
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
    version: "1.2",
    title: "Enhanced User Experience & Authentication Flow",
    date: "18-09-25",
    description:
      "We've completely reimagined the onboarding process to put your stats front and center. Now you can immediately explore your Phasmophobia performance without authentication barriers, with the option to log in later.",
    features: [
      "Redesigned homepage with intuitive stat checking workflow",
      "Eliminated mandatory Steam login before accessing stats, however, this requirement is still present for uploading the data to the leaderboard",
      "Enhanced sharing capabilities for competitive comparison",
    ],
  },
  {
    version: "1.1",
    title: "Maps Integration & UI Improvements",
    date: "09-09-25",
    description:
      "Delve deeper into your hunting patterns with our new map analytics. This release brings detailed location-based statistics, helping you identify your strongest and most challenging environments.",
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
      "Welcome to Phas Stas, where we begin our journey to transform how Phasmophobia players track and analyze their ghost hunting prowess. Our foundation delivers core functionality for stat tracking and community comparison.",
    features: [
      "Secure save file upload system for stat extraction",
      "Steam authentication integration for verified profiles",
      "Real-time leaderboards showcasing community rankings",
      "Comprehensive aggregated statistics dashboard",
      "Data verification systems ensuring competitive integrity",
    ],
    planned: [
      {
        category: "Data Integrity",
        items: ["Advanced data cleaning algorithms", "Machine learning-powered fraud detection"],
      },
      {
        category: "Content Expansion",
        items: [
          "Real-time Phasmophobia update tracking",
          "Special event calendar with predictive statistics",
          "Daily trending metrics and performance insights",
        ],
      },
      {
        category: "Authentication",
        items: ["Multi-platform login options"],
      },
      {
        category: "Accessibility",
        items: ["Multi-language support", "UI/UX enhancements"],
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
          <p className="text-gray-400 mt-2 mb-4">
            Tracking our journey to enhance your Phasmophobia experience
          </p>
          <div className="w-24 h-1 bg-blue-500 mx-auto rounded-full"></div>
        </div>

        <div className="space-y-8 text-gray-300">
          {logsData.map((log, index) => (
            <LogEntry key={index} log={log} isLatest={index === 0} />
          ))}

          <div className="text-center py-6 border-t border-gray-700 mt-6">
            <p className="text-sm text-gray-500">
              Stay tuned for more updates as we continue refining your stat tracking experience.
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
    <section className="bg-gray-800 p-6 rounded-lg border-l-4 border-blue-500 transition-all hover:border-blue-400 hover:shadow-lg">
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
        Version {log.version} - {log.title}
        {isLatest && (
          <span className="ml-2 px-2 py-1 text-xs font-bold bg-green-500 text-white rounded-full">
            LATEST
          </span>
        )}
      </h2>
      
      <div className="text-gray-400 text-sm mb-4">
        Released: {log.date}
      </div>

      <div className="space-y-4">
        {/* Plain text description */}
        {log.description && (
          <div className="mb-4">
            <p className="text-gray-300 leading-relaxed">
              {log.description}
            </p>
          </div>
        )}

        {/* Features list */}
        <div>
          <p className="font-medium text-blue-300 mb-2">Key Enhancements:</p>
          <ul className="space-y-2 list-disc pl-5 mt-2">
            {log.features.map((feature: string, i: number) => (
              <li key={i} className="leading-relaxed">{feature}</li>
            ))}
          </ul>
        </div>

        {/* Planned updates */}
        {log.planned && log.planned.length > 0 && (
          <div className="mt-6">
            <p className="font-medium text-blue-300 mb-3">Roadmap Preview:</p>
            <div className="grid md:grid-cols-2 gap-6">
              {log.planned.map((plan: PlannedItem, i: number) => (
                <div key={i} className="bg-gray-750 p-4 rounded-lg border border-gray-700">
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