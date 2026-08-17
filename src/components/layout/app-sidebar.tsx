"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CheckSquare,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Settings,
  Search,
  Users,
  Kanban,
  BarChart3,
  Menu,
  X,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/companies", label: "Companies", icon: Building2 },
  { href: "/pipeline", label: "Pipeline", icon: Kanban },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/interactions", label: "Interactions", icon: MessageSquare },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppSidebar({
  businessName,
  userName,
  role,
}: {
  businessName: string;
  userName: string;
  role: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const content = (
    <div className="flex h-full flex-col">
      <div className="border-b border-slate-200/80 px-5 py-5">
        <Link href="/dashboard" className="block" onClick={() => setOpen(false)}>
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">
            PulseCRM
          </div>
          <div className="mt-1 truncate text-base font-semibold text-slate-900">
            {businessName}
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {nav.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-teal-700 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200/80 p-4">
        <div className="mb-3">
          <div className="truncate text-sm font-medium text-slate-900">
            {userName}
          </div>
          <div className="text-xs uppercase tracking-wide text-slate-500">
            {role}
          </div>
        </div>
        <Button
          variant="outline"
          className="w-full justify-start"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </div>
    </div>
  );

  return (
    <>
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <div className="font-semibold text-teal-800">PulseCRM</div>
        <Button variant="ghost" size="icon" onClick={() => setOpen(true)}>
          <Menu className="h-5 w-5" />
        </Button>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute left-0 top-0 h-full w-72 bg-white shadow-xl">
            <button
              className="absolute right-3 top-3 rounded-md p-1 text-slate-400 hover:bg-slate-100"
              onClick={() => setOpen(false)}
            >
              <X className="h-4 w-4" />
            </button>
            {content}
          </aside>
        </div>
      ) : null}

      <aside className="hidden w-64 shrink-0 border-r border-slate-200/80 bg-white/80 lg:block">
        <div className="sticky top-0 h-screen">{content}</div>
      </aside>
    </>
  );
}

export function TopBar() {
  return (
    <div className="mb-6 flex items-center justify-between gap-3">
      <form action="/search" className="relative w-full max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          name="q"
          placeholder="Search customers, companies, deals..."
          className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm shadow-sm outline-none focus:ring-2 focus:ring-teal-600/30"
        />
      </form>
    </div>
  );
}
