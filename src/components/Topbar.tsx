"use client";

import { Bell, User, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function Topbar() {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 bg-card border-b border-border-subtle flex items-center justify-between px-8 sticky top-0 z-10">
      <div className="flex-1">
        {/* Optional search or context breadcrumbs */}
      </div>
      
      <div className="flex items-center space-x-4">
        <button className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors">
          <Bell className="w-5 h-5" />
        </button>
        
        <div className="flex items-center space-x-4 pl-4 border-l border-border-subtle">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent">
              <User className="w-5 h-5" />
            </div>
            <div className="hidden md:block">
              <p className="text-sm font-medium text-foreground">{user?.name || user?.email || 'User'}</p>
              <p className="text-xs text-gray-400">Admin</p>
            </div>
          </div>
          
          <button 
            onClick={logout}
            className="p-2 text-gray-400 hover:text-red-400 hover:bg-white/5 rounded-full transition-colors"
            title="Log out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
