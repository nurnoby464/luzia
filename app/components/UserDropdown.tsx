"use client";

import { User } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";

export default function UserDropdown() {
  const [open, setOpen] = useState(false);
  const leaveTimer = useRef<NodeJS.Timeout | null>(null);

  const onEnter = () => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    setOpen(true);
  };
  const onLeave = () => {
    leaveTimer.current = setTimeout(() => setOpen(false), 150);
  };

  // Replace this with real auth state (e.g. from next-auth or your context)
  const isLoggedIn = false;
  const user = { name: "Rupbaan User", email: "user@email.com", initial: "R" };

  return (
    <div className="relative" onMouseEnter={onEnter} onMouseLeave={onLeave}>
      <button aria-label="Account" className="hover:opacity-60 transition-opacity">
        <User size={18} className="md:w-5 md:h-5" />
      </button>

      <div
        className={`absolute top-full right-0 mt-3 w-56 z-50 transition-all duration-200 origin-top-right
          ${open ? "opacity-100 visible scale-100 translate-y-0" : "opacity-0 invisible scale-95 -translate-y-2"}`}
      >
        <div className="bg-white dark:bg-[#1a1a1a] border border-black/10 dark:border-white/10 rounded-xl shadow-xl p-4">
          {!isLoggedIn ? (
            <>
              <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">Welcome</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                Sign in or create an account
              </p>
              <Link
                href="/my-account"
                className="block w-full py-2 bg-black text-white text-center text-xs font-medium rounded-lg mb-2 hover:bg-gray-800 transition"
              >
                Log in
              </Link>
              <Link
                href="/my-account?tab=register"
                className="block w-full py-2 border border-black/20 dark:border-white/20 text-center text-xs font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 transition text-gray-800 dark:text-gray-200"
              >
                Register
              </Link>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2.5 pb-3 mb-3 border-b border-black/10 dark:border-white/10">
                <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-xs font-medium">
                  {user.initial}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
              </div>
              <nav className="flex flex-col gap-0.5 text-sm">
                <Link href="/my-account/orders" className="px-2 py-1.5 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10">My orders</Link>
                <Link href="/my-account/wishlist" className="px-2 py-1.5 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10">Wishlist</Link>
                <Link href="/my-account/settings" className="px-2 py-1.5 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10">Account settings</Link>
                <hr className="my-1 border-black/10 dark:border-white/10" />
                <button className="px-2 py-1.5 rounded-lg text-red-600 text-left hover:bg-red-50 dark:hover:bg-red-900/20">
                  Log out
                </button>
              </nav>
            </>
          )}
        </div>
      </div>
    </div>
  );
}