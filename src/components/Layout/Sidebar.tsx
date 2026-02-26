'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, FilePlus, Settings,
  TrendingUp, Shield
} from 'lucide-react';

const nav = [
  { href: '/',             label: 'Dashboard',       icon: LayoutDashboard },
  { href: '/process/new',  label: 'New Process Note', icon: FilePlus },
  { href: '/settings',     label: 'Settings',         icon: Settings },
];

export default function Sidebar() {
  const path = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-navy-700 text-white flex flex-col shadow-sidebar z-30">
      {/* Logo / Brand */}
      <div className="px-6 py-5 border-b border-navy-600">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gold-500 flex items-center justify-center flex-shrink-0">
            <Shield className="w-5 h-5 text-navy-700" />
          </div>
          <div>
            <div className="font-bold text-sm leading-tight">Process Note</div>
            <div className="text-[10px] text-navy-300 font-medium tracking-wider uppercase">Internal Audit</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? path === '/' : path.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                active
                  ? 'bg-gold-500 text-navy-700'
                  : 'text-navy-200 hover:bg-navy-600 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-navy-600">
        <div className="flex items-center gap-2 text-navy-400">
          <TrendingUp className="w-3.5 h-3.5" />
          <span className="text-[11px]">AI-Powered Documentation</span>
        </div>
        <div className="mt-1 text-[10px] text-navy-500">Big4 · McKinsey · BCG Quality</div>
      </div>
    </aside>
  );
}
