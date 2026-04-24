"use client";

import { Bell, LogOut, Search } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { usePathname } from 'next/navigation';

const PAGE_TITLES: Record<string, { title: string; sub: string }> = {
  '/':         { title: 'Dashboard',    sub: 'Overview of your AI agent activities'   },
  '/campaign': { title: 'Campaign',     sub: 'Create and manage AI campaigns'          },
  '/calendar': { title: 'Calendar',     sub: 'Your content schedule at a glance'       },
  '/kanban':   { title: 'Kanban Board', sub: 'Track your content production pipeline'  },
  '/admin':    { title: 'Admin Panel',  sub: 'Manage business, team, and task queue'   },
};

export default function Topbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const page = PAGE_TITLES[pathname] ?? PAGE_TITLES['/'];
  const initials = user?.name
    ? user.name.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()
    : (user?.email?.[0] ?? 'U').toUpperCase();

  return (
    <header className="h-16 flex items-center justify-between px-8 sticky top-0 z-20"
      style={{
        background: 'rgba(17,24,39,0.85)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(55,65,81,0.5)',
      }}>

      {/* Left: page context */}
      <div className="flex items-center gap-4">
        <div>
          <h2 className="text-sm font-bold text-white leading-none">{page.title}</h2>
          <p className="text-[11px] text-gray-500 mt-0.5 leading-none hidden sm:block">{page.sub}</p>
        </div>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-2">
        {/* Search button */}
        <button className="p-2 rounded-xl text-gray-400 hover:text-white transition-colors"
          style={{ background: 'rgba(255,255,255,0.04)' }}>
          <Search className="w-4 h-4" />
        </button>

        {/* Bell */}
        <button className="relative p-2 rounded-xl text-gray-400 hover:text-white transition-colors"
          style={{ background: 'rgba(255,255,255,0.04)' }}>
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full"
            style={{ background: '#fcd34d' }} />
        </button>

        {/* Divider */}
        <div className="w-px h-6 mx-1" style={{ background: 'rgba(55,65,81,0.6)' }} />

        {/* User */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-black"
            style={{ background: 'linear-gradient(135deg,#fcd34d,#f59e0b)' }}>
            {initials}
          </div>
          <div className="hidden md:block">
            <p className="text-xs font-semibold text-white leading-none">{user?.name || user?.email || 'User'}</p>
            <p className="text-[10px] text-gray-500 mt-0.5 leading-none">{user?.role ?? 'Admin'}</p>
          </div>
        </div>

        {/* Logout */}
        <button onClick={logout}
          className="p-2 rounded-xl text-gray-400 hover:text-red-400 transition-colors"
          style={{ background: 'rgba(255,255,255,0.04)' }}
          title="Log out">
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
