import Link from 'next/link';
import { LayoutDashboard, Megaphone, Calendar as CalendarIcon, KanbanSquare, BarChart3, Shield } from 'lucide-react';

const navItems = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Campaign', href: '/campaign', icon: Megaphone },
  { name: 'Calendar', href: '/calendar', icon: CalendarIcon },
  { name: 'Kanban', href: '/kanban', icon: KanbanSquare },
  { name: 'Analytics', href: '/analytics', icon: BarChart3 },
  { name: 'Admin Panel', href: '/admin', icon: Shield },
];

export default function Sidebar() {
  return (
    <div className="w-64 bg-card border-r border-border-subtle h-screen sticky top-0 flex flex-col">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-accent tracking-tight">AssistaFlow</h1>
        <p className="text-sm text-gray-400 mt-1">AI Agent Platform</p>
      </div>
      
      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-300 hover:bg-white/5 hover:text-white transition-colors group"
          >
            <item.icon className="w-5 h-5 text-gray-400 group-hover:text-accent transition-colors" />
            <span className="font-medium">{item.name}</span>
          </Link>
        ))}
      </nav>
      
      <div className="p-4 border-t border-border-subtle">
        <div className="bg-background rounded-lg p-4 text-sm text-center">
          <p className="text-gray-400">Need help?</p>
          <a href="#" className="text-accent hover:underline mt-1 block">View Documentation</a>
        </div>
      </div>
    </div>
  );
}
