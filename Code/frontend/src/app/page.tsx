import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-6">
            Route Optimization
            <span className="text-yellow-500"> Tools</span>
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            A collection of tools to help optimize cab routes and improve fleet management efficiency
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center">
            <h3 className="text-xl font-semibold mb-4 dark:text-white">
              Address Geocoding
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Convert addresses to coordinates for route planning
            </p>
            <Link
              href="/geocode"
              className="inline-block px-6 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600"
            >
              Use Geocoder
            </Link>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center">
            <h3 className="text-xl font-semibold mb-4 dark:text-white">
              Route Planning
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Plan optimal routes between multiple stops
            </p>
            <Link
              href="/route"
              className="inline-block px-6 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600"
            >
              Plan Route
            </Link>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center">
            <h3 className="text-xl font-semibold mb-4 dark:text-white">
              Fleet Analytics
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              View and analyze fleet performance data
            </p>
            <Link
              href="/analytics"
              className="inline-block px-6 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600"
            >
              View Analytics
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}