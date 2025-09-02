import Link from 'next/link';

export default function NotFound() {
  return (
    <>
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="text-4xl font-bold mb-4">404 - Page Not Found</h1>
      <p className="text-gray-400 mb-6">The page you're looking for doesn't exist.</p>
      <Link
        href="/"
        className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-700 transition"
      >
        Go to Home
      </Link>
    </div>
    </>
  );
}