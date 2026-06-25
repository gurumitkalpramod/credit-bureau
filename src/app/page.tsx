import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
      <div className="max-w-md w-full space-y-8 text-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Pharma Credit Bureau
          </h1>
          <p className="mt-1 text-lg text-gray-500">ఫార్మా క్రెడిట్ బ్యూరో</p>
          <p className="mt-4 text-gray-600">
            Hyderabad pharma distributor payment incident registry.
            Search hospitals before extending credit.
          </p>
        </div>

        <div className="space-y-3">
          <Link
            href="/search"
            className="block w-full py-3 px-6 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Search Hospital / ఆసుపత్రి వెతుకు
          </Link>
          <Link
            href="/submit"
            className="block w-full py-3 px-6 bg-white border-2 border-gray-300 text-gray-900 rounded-lg font-semibold hover:border-gray-400 transition-colors"
          >
            Report Incident / సమస్య నివేదించు
          </Link>
          <Link
            href="/login"
            className="block w-full py-3 px-6 text-gray-500 hover:text-gray-700 transition-colors text-sm"
          >
            Login / లాగిన్
          </Link>
        </div>

        <p className="text-xs text-gray-400">
          ₹3,000/year membership required to view full incident details.
          Reporting is always free.
        </p>
      </div>
    </main>
  );
}
