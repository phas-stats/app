"use client";

import { useEffect } from "react";
import { scrollToId } from "@/utils/scrollToId";
import SEO from "@/components/SEO";

const FAQ = () => {
  useEffect(() => {
    // Check for hash in URL after component mounts
    const hash = window.location.hash;
    if (hash) {
      const id = hash.substring(1); // Remove the # symbol
      setTimeout(() => scrollToId(id), 100);
    }
  }, []);

  return (
    <>
      <SEO
        title="FAQ - Phas Stats"
        description="Frequently Asked Questions for Phas Stats website"
      />
      <div className="max-w-4xl mx-auto p-6 sm:p-8 bg-gray-900 rounded-xl shadow-2xl border border-gray-700 my-12">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-400 mb-2">
            Frequently Asked Questions
          </h1>
          <div className="w-24 h-1 bg-blue-500 mx-auto rounded-full"></div>
        </div>

        <div className="space-y-12 text-gray-300">
          {/* General Section */}
          <section
            id="general"
            className="bg-gray-800 p-6 rounded-lg border-l-4 border-blue-500"
          >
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
              General Questions
            </h2>
            <div className="space-y-6">
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-medium text-blue-300 mb-2">
                  How to check my account stats?
                </h3>
                <div className="pl-2">
                  <p>
                    On the home page you should use any of the available Steam
                    identifiers:
                  </p>
                  <ul className="pl-5 mt-2 space-y-2 list-disc list-inside">
                    <li className="flex flex-col sm:flex-row sm:items-start gap-1">
                      <span className="flex-shrink-0">Profile URL:</span>
                      <code className="bg-gray-600 px-2 py-1 rounded text-sm break-all font-mono max-w-full">
                        https://steamcommunity.com/profiles/7656119XXXXXXXXXX
                      </code>
                    </li>
                    <li className="flex flex-col sm:flex-row sm:items-center gap-1">
                      <span className="flex-shrink-0">steamID64:</span>
                      <code className="bg-gray-600 px-2 py-1 rounded text-sm break-all font-mono">
                        7656119XXXXXXXXXX
                      </code>
                    </li>
                    <li className="flex flex-col sm:flex-row sm:items-center gap-1">
                      <span className="flex-shrink-0">SteamID2:</span>
                      <code className="bg-gray-600 px-2 py-1 rounded text-sm break-all font-mono">
                        STEAM_0:0:XXXXXX
                      </code>
                    </li>
                    <li className="flex flex-col sm:flex-row sm:items-center gap-1">
                      <span className="flex-shrink-0">SteamID3:</span>
                      <code className="bg-gray-600 px-2 py-1 rounded text-sm break-all font-mono">
                        [U:1:XXXXXX]
                      </code>
                    </li>
                    <li className="flex flex-col sm:flex-row sm:items-start gap-1">
                      <span className="flex-shrink-0">Custom URLs:</span>
                      <code className="bg-gray-600 px-2 py-1 rounded text-sm break-all font-mono max-w-full">
                        https://steamcommunity.com/profiles/username
                      </code>
                    </li>
                  </ul>
                  <p className="mt-2">
                    The most popular ones are URLs and steamID64. You can find
                    them in your desktop app in <b>Profile</b> section at the
                    very top. Press <b>Submit</b> button or use{" "}
                    <b>Login with Steam</b> for authentication. Ensure your
                    profile and game achievements are set to public.
                  </p>
                </div>
              </div>
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-medium text-blue-300 mb-2">
                  I got an error while requesting info about my profile, what
                  should I do?
                </h3>
                <p className="pl-2">
                  If you encounter problems after making a request:
                  <ul className="list-disc pl-5 mt-2 space-y-1">
                    <li>Double-check your profile privacy settings.</li>
                    <li>
                      Wait some time - Steam may not apply profile changes
                      instantly.
                    </li>
                    <li>
                      All service making Steam-related requests are cached and
                      may take time to update.
                    </li>
                  </ul>
                </p>
              </div>

              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-medium text-blue-300 mb-2">
                  How can I tell if I have successfully uploaded my save file?
                </h3>
                <p className="pl-2">
                  After having uploaded your save file, you will get redirected
                  to the profile page, where all your data should be parsed.
                  Also, your rank in the leaderboard will have teal outline.
                </p>
              </div>

              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-medium text-blue-300 mb-2">
                  Is the data automatically updated?
                </h3>
                <p className="pl-2">
                  No, data is not automatically updated, due to the following
                  reasons:
                  <ul className="list-disc pl-5 mt-2 space-y-1">
                    <li>
                      The system does not have access to users&rsquo; save
                      files, so it cannot update them automatically.
                    </li>
                    <li>
                      With the growing database the amount of Steam API requests
                      grows considerably, which requires conrolled tokens
                      scaling.
                    </li>
                  </ul>
                  To update your data, please use the <b>Submit</b> button or{" "}
                  <b>Login with Steam</b> and then <b>Upload Save File</b>. The
                  data which is updated periodically is the data related to the
                  game inforamtion and global achievements.
                </p>
              </div>

              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-medium text-blue-300 mb-2">
                  How is rank calculated?
                </h3>
                <p className="pl-2">
                  The player rank is calculated based on the amount of hours and
                  achievements. Unfortunately, at the current state it is not
                  viable to use other statistics for ranking.
                </p>
              </div>
            </div>
          </section>

          {/* Technical Section */}
          <section
            id="technical"
            className="bg-gray-800 p-6 rounded-lg border-l-4 border-blue-500"
          >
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
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
              Technical Support
            </h2>
            <div className="space-y-6">
              <div className="bg-gray-700 p-4 rounded-lg" id="where-save-file">
                <h3 className="font-medium text-blue-300 mb-2">
                  Where can I find my Phasmophobia save file?
                </h3>
                <div className="pl-2">
                  <p className="mb-2">
                    <strong>Windows:</strong>
                  </p>
                  <div className="overflow-x-auto bg-gray-600 p-2 rounded">
                    <code className="text-white whitespace-pre">
                      %appdata%\..\LocalLow\KineticGames\Phasmophobia\SaveFile.txt
                    </code>
                  </div>
                  <p className="mt-4 mb-2">
                    <strong>Linux:</strong>
                  </p>
                  <div className="overflow-x-auto bg-gray-600 p-2 rounded">
                    <code className="text-white whitespace-pre">
                      ~/.steam/steam/steamapps/compatdata/739630/pfx/drive_c/users/steamuser/AppData/LocalLow/Kinetic
                      Games/SaveFile.txt
                    </code>
                  </div>
                </div>
              </div>
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-medium text-blue-300 mb-2">
                  How can I upload my Phasmophobia save file?
                </h3>
                <p className="pl-2">
                  <ol className="list-decimal pl-5 space-y-1">
                    <li>Ensure your game data is publicly available.</li>
                    <li>Login with your Steam account.</li>
                    <li>
                      After successful login, you&rsquo;ll be redirected to your
                      profile.
                    </li>
                    <li>
                      Click the <b>Upload your save file</b> button.
                    </li>
                    <li>
                      Select your{" "}
                      <code className="bg-gray-600 px-1 rounded break-words">
                        SaveFile.txt
                      </code>
                      .
                    </li>
                  </ol>
                </p>
              </div>
            </div>
          </section>

          {/* Data & Privacy Section */}
          <section
            id="data"
            className="bg-gray-800 p-6 rounded-lg border-l-4 border-blue-500"
          >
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
              Data & Privacy
            </h2>
            <div className="space-y-6">
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-medium text-blue-300 mb-2">
                  Why should I log in with my Steam account?
                </h3>
                <p className="pl-2">
                  Accounts are distinguished using Steam IDs. Steam&rsquo;s
                  OpenID verification ensures:
                  <ul className="list-disc pl-5 mt-2 space-y-1">
                    <li>
                      Correct save file attribution - the main reason why users
                      should undergo authentication through Steam. Without it
                      anyone could upload anyting to any profile.
                    </li>
                    <li>Proper and secure user identification.</li>
                  </ul>
                </p>
              </div>
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-medium text-blue-300 mb-2">
                  How is data credibility and integrity maintained?
                </h3>
                <p className="pl-2">
                  Current measures include:
                  <ul className="list-disc pl-5 mt-2 space-y-1">
                    <li>Basic outlier detection methods.</li>
                    <li>Steam-verified data.</li>
                  </ul>
                </p>
              </div>
            </div>
          </section>

          <div className="text-center py-6 border-t border-gray-700 mt-6">
            <p className="text-sm text-gray-500 mt-2">
              Can&rsquo;t find your question? Contact us for further assistance.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default FAQ;
