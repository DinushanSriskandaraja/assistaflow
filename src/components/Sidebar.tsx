"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Megaphone, Calendar as CalendarIcon,
  KanbanSquare, Shield, Zap,
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard',   href: '/',         icon: LayoutDashboard },
  { name: 'Campaign',    href: '/campaign',  icon: Megaphone       },
  { name: 'Calendar',   href: '/calendar',  icon: CalendarIcon    },
  { name: 'Kanban',     href: '/kanban',    icon: KanbanSquare    },
  { name: 'Admin Panel',href: '/admin',     icon: Shield          },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-64 h-screen sticky top-0 flex flex-col"
      style={{ background: '#111827', borderRight: '1px solid rgba(55,65,81,0.6)' }}>

      {/* Logo */}
      <div className="px-6 py-5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg,#fcd34d,#f59e0b)' }}>
          <Zap className="w-4 h-4 text-black" />
        </div>
        <div>
          <h1 className="text-base font-bold text-white tracking-tight leading-none">AssistaFlow</h1>
          <p className="text-[10px] text-gray-500 mt-0.5 leading-none">AI Agent Platform</p>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-4 mb-4" style={{ height: 1, background: 'rgba(55,65,81,0.5)' }} />

      {/* Nav label */}
      <p className="px-5 text-[10px] font-semibold text-gray-600 uppercase tracking-widest mb-2">Main Menu</p>

      {/* Nav items */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link key={item.name} href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group relative"
              style={{
                background: active ? 'rgba(252,211,77,0.1)' : 'transparent',
                color:      active ? '#fcd34d' : '#9ca3af',
              }}
              onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
            >
              {/* Active indicator bar */}
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full"
                  style={{ background: '#fcd34d' }} />
              )}
              <item.icon className="w-4 h-4 flex-shrink-0"
                style={{ color: active ? '#fcd34d' : '#6b7280' }} />
              <span style={{ color: active ? '#fcd34d' : '#d1d5db' }}>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom help card */}
      <div className="p-4">
        <div className="rounded-xl p-4 text-center"
          style={{ background: 'rgba(252,211,77,0.06)', border: '1px solid rgba(252,211,77,0.15)' }}>
          <p className="text-xs text-gray-400 mb-1">Need help?</p>
          <a href="#" className="text-xs font-semibold hover:underline" style={{ color: '#fcd34d' }}>
            View Documentation →
          </a>
        </div>
      </div>
    </div>
  );
}
