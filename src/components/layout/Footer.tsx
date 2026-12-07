import React from "react";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";

export const Footer: React.FC = () => {
  return (
    <footer className="relative z-10 border-t border-[#262626] bg-[#050505]/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <BrandLogo />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A1A1AA]">
              A private academic community exclusively built for Artificial
              Intelligence &amp; Data Science students of one college to share
              verified notes, assignments, and study resources.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#262626] bg-[#101010] px-3 py-1.5 text-xs text-[#A1A1AA]">
              <Lock className="h-3.5 w-3.5 text-[#B6FF00]" />
              <span>Admin-Verified Class Membership Only</span>
            </div>
          </div>

          <div>
            <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-white">
              Platform
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#A1A1AA]">
              <li>
                <Link to="/" className="transition-colors hover:text-[#B6FF00]">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/notes"
                  className="transition-colors hover:text-[#B6FF00]"
                >
                  Notes Library
                </Link>
              </li>
              <li>
                <Link
                  to="/assignments"
                  className="transition-colors hover:text-[#B6FF00]"
                >
                  Assignments
                </Link>
              </li>
              <li>
                <Link
                  to="/community"
                  className="transition-colors hover:text-[#B6FF00]"
                >
                  Community Members
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-white">
              Access
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#A1A1AA]">
              <li>
                <Link
                  to="/register"
                  className="transition-colors hover:text-[#B6FF00]"
                >
                  Join Community
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="transition-colors hover:text-[#B6FF00]"
                >
                  Student &amp; Admin Login
                </Link>
              </li>
              <li>
                <Link
                  to="/forgot-password"
                  className="transition-colors hover:text-[#B6FF00]"
                >
                  Forgot Password
                </Link>
              </li>
              <li>
                <Link
                  to="/profile"
                  className="transition-colors hover:text-[#B6FF00]"
                >
                  Account Profile
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#262626] pt-6 text-xs text-[#A1A1AA] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} AIDS WALE · Department of AI &amp; Data
            Science.
          </p>
          <p className="font-mono text-[11px] text-[#71717A]">
            FRONTEND ARCHITECTURE · BACKEND AUTH &amp; DB INTEGRATION READY
          </p>
        </div>
      </div>
    </footer>
  );
};

