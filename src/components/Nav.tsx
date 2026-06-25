"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/search", label: "Search", te: "వెతుకు" },
  { href: "/submit", label: "Report", te: "నివేదించు" },
  { href: "/dashboard", label: "Dashboard", te: "డాష్‌బోర్డ్" },
];

export default function Nav() {
  const path = usePathname();

  return (
    <nav className="border-b border-gray-100 bg-white px-4 py-3">
      <div className="max-w-2xl mx-auto flex items-center justify-between">
        <Link href="/" className="font-bold text-blue-600 text-sm tracking-tight">
          Pharma Bureau
        </Link>
        <div className="flex gap-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                path.startsWith(l.href)
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
