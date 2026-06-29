'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import {
  BarChart3,
  FileText,
  TrendingUp,
  DollarSign,
  Users,
  Home,
  Settings,
  LogOut,
  Briefcase,
} from 'lucide-react';
import SettingsModal from './SettingsModal';

interface SidebarProps {
  role: 'marketer' | 'admin';
  userEmail: string;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

const NAV_CONFIG = {
  marketer: {
    logo: 'MarkTrack',
    subtitle: '',
    items: [
      {
        id: 'dashboard',
        name: 'Dashboard',
        href: '/dashboard',
        icon: BarChart3,
      },
      {
        id: 'reports',
        name: 'My Reports',
        href: '/marketer-reports',
        icon: FileText,
      },
      {
        id: 'profiles',
        name: 'Profiles',
        href: '/profiles',
        icon: Briefcase,
      },
      {
        id: 'analytics',
        name: 'Performance Analytics',
        href: '/marketer-analytics',
        icon: TrendingUp,
      },
    ],
  },
  admin: {
    logo: 'MarkTrack',
    subtitle: '',
    items: [
      {
        id: 'dashboard',
        name: 'Dashboard',
        href: '/dashboard',
        icon: Home,
      },
      {
        id: 'reports',
        name: 'Reports',
        href: '/admin-reports',
        icon: FileText,
      },
      {
        id: 'profiles',
        name: 'Profiles',
        href: '/profiles',
        icon: Briefcase,
      },
      {
        id: 'analytics',
        name: 'Performance Analytics',
        href: '/admin-analytics',
        icon: TrendingUp,
      },
      {
        id: 'budget',
        name: 'Budget',
        href: '/admin-budget',
        icon: DollarSign,
      },
      {
        id: 'users',
        name: 'User Management',
        href: '/admin-users',
        icon: Users,
      },
    ],
  },
};

export default function Sidebar({ role, userEmail, mobileOpen, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isCollapsed] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const config = NAV_CONFIG[role];

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const isActiveRoute = (href: string) => {
    return pathname === href || pathname.startsWith(href + '/');
  };

  return (
    <>

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen transition-all duration-300 z-40 ${
          isCollapsed ? 'w-[60px]' : 'w-[220px]'
        } hidden md:flex flex-col border-r border-slate-800 shadow-xl`}
        style={{ background: '#111827', color: 'var(--text-primary)' }}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sky-600 rounded-lg flex items-center justify-center font-bold text-lg">
              M
            </div>
            {!isCollapsed && (
              <div>
                <h1 className="font-bold text-lg">{config.logo}</h1>
                <p className="text-xs text-slate-400 uppercase tracking-wider">
                  {config.subtitle}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 overflow-y-auto">
          <ul className="space-y-2">
            {config.items.map((item) => {
              const Icon = item.icon;
              const isActive = isActiveRoute(item.href);

              return (
                <li key={item.id}>
                      <Link
                    href={item.href}
                    onClick={onMobileClose}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                      isActive
                        ? 'bg-slate-800 text-white shadow-lg'
                        : 'text-slate-300 hover:bg-slate-900/80 hover:text-white'
                    }`}
                    title={isCollapsed ? item.name : undefined}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    {!isCollapsed && (
                      <span className="text-sm font-medium">{item.name}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User Section */}
        <div className="border-t p-4 space-y-4" style={{ borderTopColor: 'var(--border)' }}>
          {/* User Info */}
          <div className="flex items-center gap-3 px-4 py-3 rounded-lg" style={{ background: 'rgba(0,0,0,0.04)' }}>
            <div className="w-10 h-10 bg-gradient-to-br from-sky-400 to-sky-600 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white font-semibold text-sm">
                {userEmail.charAt(0).toUpperCase()}
              </span>
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{userEmail}</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{role}</p>
              </div>
            )}
          </div>

          {/* Settings & Logout */}
          <div className="flex gap-2">
            <button
              title="Settings"
              onClick={() => setIsSettingsOpen(true)}
              className="flex items-center justify-center w-full px-4 py-2 rounded-lg transition-colors"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Settings className="w-5 h-5" />
              {!isCollapsed && <span className="ml-2 text-sm">Settings</span>}
            </button>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-colors"
            style={{ background: 'rgba(239,68,68,0.08)', color: 'var(--danger)' }}
          >
            <LogOut className="w-5 h-5" />
            {!isCollapsed && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      <div
        className={`fixed left-0 top-0 h-screen text-white w-[280px] z-40 md:hidden transition-transform duration-300 overflow-y-auto ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col`}
        style={{ background: 'var(--sidebar-bg)' }}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sky-600 rounded-lg flex items-center justify-center font-bold text-lg">
              M
            </div>
            <div>
              <h1 className="font-bold text-lg">{config.logo}</h1>
              <p className="text-xs text-slate-400 uppercase tracking-wider">
                {config.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6">
          <ul className="space-y-2">
            {config.items.map((item) => {
              const Icon = item.icon;
              const isActive = isActiveRoute(item.href);

              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={onMobileClose}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                      isActive
                        ? 'bg-sky-600 text-white shadow-lg'
                        : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    <span className="text-sm font-medium">{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User Section */}
        <div className="border-t border-slate-700 p-4 space-y-4">
          <div className="flex items-center gap-3 px-4 py-3 bg-slate-700/50 rounded-lg">
            <div className="w-10 h-10 bg-gradient-to-br from-sky-400 to-sky-600 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white font-semibold text-sm">
                {userEmail.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium truncate">{userEmail}</p>
              <p className="text-xs text-slate-400 capitalize">{role}</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              title="Settings"
              onClick={() => {
                setIsSettingsOpen(true);
                onMobileClose();
              }}
              className="flex items-center justify-center flex-1 px-4 py-2 rounded-lg text-slate-300 hover:bg-slate-700/50 hover:text-white transition-colors"
            >
              <Settings className="w-5 h-5 mr-2" />
              <span className="text-sm">Settings</span>
            </button>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-600/20 text-red-400 hover:bg-red-600/30 hover:text-red-300 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </div>

      {/* Settings Modal (Change Password only) */}
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </>
  );
}
