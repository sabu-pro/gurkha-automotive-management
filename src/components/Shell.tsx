'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Car,
  ClipboardPlus,
  History,
  Mail,
  LogOut,
  Menu,
  ChevronRight,
} from 'lucide-react';
import { logout } from '@/app/auth/actions';
const nav = [
  ['/dashboard', 'Dashboard', LayoutDashboard],
  ['/customers', 'Customers', Users],
  ['/vehicles', 'Vehicles', Car],
  ['/job-cards/new', 'New Job Card', ClipboardPlus],
  ['/history', 'Service History', History],
  ['/reminders', 'Email Reminders', Mail],
] as const;
export function Shell({
  name,
  role,
  children,
}: {
  name: string;
  role: string;
  children: React.ReactNode;
}) {
  const path = usePathname(),
    [open, setOpen] = useState(false);
  return (
    <div className="workspace">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <Link href="/dashboard" className="brand">
          <span>GURKHA</span>
          <small>AUTOMOTIVE</small>
        </Link>
        <span className="sidebar-caption">WORKSHOP MANAGEMENT</span>
        <nav aria-label="Main navigation">
          {nav.map(([url, label, Icon]) => (
            <Link
              key={url}
              href={url}
              onClick={() => setOpen(false)}
              className={path.startsWith(url) ? 'active' : ''}
            >
              <Icon size={18} />
              {label}
              {path.startsWith(url) && <ChevronRight size={15} className="nav-arrow" />}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <span className="workspace-dot" /> Sunshine North workshop
        </div>
        <div className="profile">
          <span className="avatar">
            {name
              .split(' ')
              .map((p) => p[0])
              .slice(0, 2)
              .join('')}
          </span>
          <Link href="/profile">
            <strong>{name}</strong>
            <small>{role === 'admin' ? 'Administrator' : 'Staff member'}</small>
          </Link>
          <form action={logout}>
            <button className="icon-button" aria-label="Sign out">
              <LogOut size={17} />
            </button>
          </form>
        </div>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <button
            className="icon-button mobile-menu"
            onClick={() => setOpen(!open)}
            aria-label="Toggle navigation"
            aria-expanded={open}
          >
            <Menu />
          </button>
          <span>
            Gurkha Automotive <span className="separator">/</span>{' '}
            <strong>Service workspace</strong>
          </span>
          <span className="topbar-right">
            <span className="workspace-dot" /> Staff access
          </span>
        </header>
        <main className="content">{children}</main>
        <footer className="app-footer">
          Gurkha Automotive <span>Service records, thoughtfully organised.</span>
        </footer>
      </div>
    </div>
  );
}
