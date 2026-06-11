"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

const navItems = [
  { href: "/", label: "Dashboard", icon: "📊" },
  { href: "/intake", label: "RFP Intake", icon: "📥" },
  { href: "/assessment/skanska-ventilation-2024", label: "Assessment", icon: "🔍" },
  { href: "/review", label: "Review", icon: "✅" },
  { href: "/insights", label: "Insights", icon: "💡" },
  { href: "/master-data", label: "Master Data", icon: "🗂️" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-navy-800 border-r border-navy-700 min-h-screen fixed left-0 top-0 z-40">
        <div className="p-6 border-b border-navy-700">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L3 7V17L12 22L21 17V7L12 2Z" stroke="#6366F1" strokeWidth="2" strokeLinejoin="round"/>
                <path d="M12 8L8 10.5V15.5L12 18L16 15.5V10.5L12 8Z" fill="#6366F1" fillOpacity="0.3" stroke="#6366F1" strokeWidth="1.5" strokeLinejoin="round"/>
              </svg>
            </div>
            <div>
              <h1 className="text-base font-semibold text-white tracking-tight">RFP Intelligence</h1>
              <p className="text-xs text-slate-500">Risk Assessment Platform</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href.split("/").slice(0, 2).join("/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-all duration-200 ${
                  isActive
                    ? "bg-accent/15 text-accent-light font-medium"
                    : "text-slate-400 hover:bg-navy-700 hover:text-slate-200"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeNav"
                    className="ml-auto w-1.5 h-1.5 rounded-full bg-accent-light"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-navy-700">
          <div className="flex items-center gap-2 px-4 py-2 text-xs text-slate-500">
            <span className="w-2 h-2 rounded-full bg-risk-green animate-pulse" />
            System Operational
          </div>
        </div>
      </aside>

      {/* Mobile bottom tabs */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-navy-800 border-t border-navy-700 z-50 flex">
        {navItems.map((item) => {
          const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href.split("/").slice(0, 2).join("/"));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex-1 flex flex-col items-center py-2 text-[10px] ${
                isActive ? "text-accent-light" : "text-slate-500"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="mt-0.5">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
