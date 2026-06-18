"use client";

import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import {
  logout,
  selectCompany,
  selectRole,
  selectUser,
} from "@/lib/redux/slices/authSlice";
import { CompanyInfo, IRole } from "@/lib/redux/types/auth.types";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  FolderTree,
  Truck,
  UserCircle,
  Settings,
  Users2,
  Home,
  LogOut,
  Menu,
  X,
  ShoppingBag,
  Building2,
  LucideIcon,
  ScanLine,
} from "lucide-react";
import DefaultCompanyLogo from "../components/DefaultCompanyLogo";

// ─── Types ────────────────────────────────────────────────────────────────────

type MenuItem = {
  name: string;
  path: string;
  roles?: IRole[];
  icon: LucideIcon;
};

// ─── Menu items (static — defined once outside any component) ─────────────────

const menuItems: MenuItem[] = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
    roles: ["super_admin", "admin"],
  },
  {
    name: "My Account",
    path: "/dashboard/account-info",
    icon: UserCircle,
    roles: ["customer", "account", "inventory", "sales", "site_management"],
  },
  {
    name: "Products",
    path: "/dashboard/product",
    icon: Package,
    roles: ["super_admin", "admin"],
  },
  {
    name: "POS",
    path: "/dashboard/pos",
    icon: ScanLine,
    roles: ["super_admin", "admin", "sales", "report"],
  },
  {
    name: "Purchases",
    path: "/dashboard/purchases",
    icon: ShoppingBag,
    roles: ["super_admin", "admin"],
  },
  {
    name: "Vendors",
    path: "/dashboard/vendors",
    icon: Building2,
    roles: ["super_admin", "admin"],
  },
  {
    name: "Categories",
    path: "/dashboard/category",
    icon: FolderTree,
    roles: ["super_admin", "admin"],
  },
  {
    name: "Orders",
    path: "/dashboard/orders",
    icon: ShoppingCart,
    roles: ["super_admin", "admin"],
  },
  {
    name: "Customers",
    path: "/dashboard/customers",
    icon: Users,
    roles: ["super_admin", "admin"],
  },
  {
    name: "Site Management",
    path: "/dashboard/site-management",
    icon: Settings,
    roles: ["super_admin", "admin"],
  },
  {
    name: "Employee Management",
    path: "/dashboard/employee-management",
    icon: Users2,
    roles: ["super_admin", "admin"],
  },
  {
    name: "My Orders",
    path: "/dashboard/my-orders",
    icon: Truck,
    roles: ["customer"],
  },
  {
    name: "Home",
    path: "/",
    icon: Home,
    roles: [], // available to all
  },
];

// ─── SidebarContent (outside Sidebar — stable component identity) ─────────────

interface SidebarContentProps {
  pathname: string;
  company: CompanyInfo | null;
  userImage: string | null | undefined;
  visibleMenuItems: MenuItem[];
  onClose: () => void;
  onLogout: () => void;
}

const SidebarContent = ({
  pathname,
  company,
  userImage,
  visibleMenuItems,
  onClose,
  onLogout,
}: SidebarContentProps) => (
  <div className="flex flex-col h-full">
    {/* Logo Section */}
    <div className="flex items-center justify-between mb-8 flex-shrink-0">
      <Link
        href="/"
        className="flex items-center gap-3 flex-1"
        onClick={onClose}
      >
        <div className="relative w-12 h-12 flex-shrink-0">
          {company?.logo ? (
            <Image
              loading="lazy"
              src={ userImage || company.logo}
              alt="Logo"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="rounded-full object-cover ring-2 ring-white/20"
            />
          ) : (
            <DefaultCompanyLogo />
          )}

          <div className="relative w-20 h-20 md:w-24 md:h-24"></div>
        </div>
        <span className="text-white font-semibold text-lg truncate">
          {company?.company_name}
        </span>
      </Link>
      {/* Close button — mobile only */}
      <button
        onClick={onClose}
        className="lg:hidden p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors flex-shrink-0"
      >
        <X size={20} className="text-white" />
      </button>
    </div>

    {/* Navigation - Scrollable area */}
    <nav className="flex-1 overflow-y-auto custom-scrollbar min-h-0">
      <ul className="space-y-1.5 pb-2">
        {visibleMenuItems.map((item) => {
          const isActive = pathname === item.path;
          const Icon = item.icon;
          return (
            <li key={item.name}>
              <Link
                href={item.path}
                onClick={onClose}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                  isActive
                    ? "bg-gradient-to-r from-[#275348] to-[#1d4238] text-white shadow-lg"
                    : "text-gray-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon
                  size={20}
                  className={`transition-transform duration-200 ${
                    isActive ? "scale-110" : "group-hover:scale-105"
                  }`}
                />
                <span className="text-sm font-medium">{item.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>

    {/* Logout - Fixed at bottom */}
    <div className="pt-4 mt-4 border-t border-white/10 flex-shrink-0">
      <button
        onClick={onLogout}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-gray-300 hover:bg-red-500/20 hover:text-red-400 group"
      >
        <LogOut
          size={20}
          className="transition-transform group-hover:scale-105"
        />
        <span className="text-sm font-medium">Logout</span>
      </button>
    </div>
  </div>
);

// ─── Sidebar ──────────────────────────────────────────────────────────────────

const Sidebar = () => {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const userRole = useAppSelector(selectRole);
  const user = useAppSelector(selectUser);
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const company = useAppSelector(selectCompany);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close mobile menu on navigation
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    await dispatch(logout());
    router.push("/");
    setIsMobileMenuOpen(false);
  };

  const visibleMenuItems = menuItems.filter((item) => {
    if (!item.roles || item.roles.length === 0) return true;
    if (!userRole) return false;
    return item.roles.includes(userRole);
  });

  // ─── Skeleton (SSR guard) ──────────────────────────────────────────────────

  if (!mounted) {
    return (
      <>
        <div className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-[#122923] rounded-lg shadow-lg">
          <Menu size={24} className="text-white" />
        </div>
        <div className="hidden lg:block fixed top-0 left-0 h-screen w-64 bg-gradient-to-b from-[#19362f] to-[#102b22] text-white p-4">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-white/10 rounded-full animate-pulse" />
            <div className="h-6 w-24 bg-white/10 rounded animate-pulse" />
          </div>
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-11 bg-white/10 rounded-xl animate-pulse"
              />
            ))}
          </div>
        </div>
      </>
    );
  }

  // ─── Full render ───────────────────────────────────────────────────────────

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setIsMobileMenuOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-[#122923] text-white rounded-lg shadow-lg hover:bg-[#1a362e] transition-colors"
      >
        <Menu size={24} />
      </button>

      {/* Mobile overlay */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar panel - Fixed position */}
      <aside
        className={`
          fixed top-0 left-0 h-screen z-50 
          bg-gradient-to-b from-[#083125] to-[#12362a] shadow-2xl
          transition-transform duration-300 ease-in-out 
          w-72 overflow-hidden
          ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        <div className="h-full p-4 overflow-hidden">
          <SidebarContent
            company={company}
            pathname={pathname}
            userImage={user?.image}
            visibleMenuItems={visibleMenuItems}
            onClose={() => setIsMobileMenuOpen(false)}
            onLogout={handleLogout}
          />
        </div>
      </aside>

      {/* Global styles for custom scrollbar */}
      <style jsx global>{`
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: rgba(255, 255, 255, 0.3) rgba(255, 255, 255, 0.1);
        }

        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }

        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.3);
          border-radius: 10px;
          transition: background 0.2s;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.5);
        }

        /* For Firefox */
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: rgba(255, 255, 255, 0.3) rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </>
  );
};

export default Sidebar;
