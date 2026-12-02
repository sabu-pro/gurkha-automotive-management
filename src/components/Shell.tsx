'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { BrandLogo } from './BrandLogo';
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
  const menuButton = useRef<HTMLButtonElement>(null);
  const sidebar = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusFrame = requestAnimationFrame(() => {
      sidebar.current?.querySelector<HTMLAnchorElement>('nav a')?.focus();
    });
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButton.current?.focus();
      }
      if (event.key === 'Tab') {
        const items = [
          menuButton.current,
          ...Array.from(sidebar.current?.querySelectorAll<HTMLElement>('a, button') || []),
        ].filter(Boolean) as HTMLElement[];
        const current = items.indexOf(document.activeElement as HTMLElement);
        const next = (current + (event.shiftKey ? -1 : 1) + items.length) % items.length;
        event.preventDefault();
        items[next].focus();
      }
    };
    document.addEventListener('keydown', close);
    const desktop = window.matchMedia('(min-width: 801px)');
    const onResize = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener('change', onResize);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', close);
      desktop.removeEventListener('change', onResize);
    };
  }, [open]);
  return (
    <div className="workspace">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      {open && (
        <button
          className="nav-backdrop"
          aria-label="Close navigation"
          onClick={() => {
            setOpen(false);
            menuButton.current?.focus();
          }}
          tabIndex={-1}
        />
      )}
      <aside ref={sidebar} id="workshop-navigation" className={`sidebar ${open ? 'open' : ''}`}>
        <Link href="/dashboard" className="brand">
          <BrandLogo />
        </Link>
        <span className="sidebar-caption">Workshop management</span>
        <nav aria-label="Main navigation">
          {nav.map(([url, label, Icon]) => (
            <Link
              key={url}
              href={url}
              onClick={() => setOpen(false)}
              className={path.startsWith(url) ? 'active' : ''}
              aria-current={path.startsWith(url) ? 'page' : undefined}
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
            ref={menuButton}
            onClick={() => setOpen(!open)}
            aria-label="Toggle navigation"
            aria-expanded={open}
            aria-controls="workshop-navigation"
          >
            <Menu />
          </button>
          <Link href="/dashboard" className="mobile-brand">
            <BrandLogo />
          </Link>
          <span className="topbar-context">
            Gurkha Automotive <span className="separator">/</span>{' '}
            <strong>{nav.find(([url]) => path.startsWith(url))?.[1] || 'Service records'}</strong>
          </span>
          <span className="topbar-right">
            <span className="workspace-dot" /> Staff access
          </span>
        </header>
        <main className="content" id="main-content" tabIndex={-1} inert={open}>
          {children}
        </main>
        <footer className="app-footer">
          Gurkha Automotive <span>Sunshine North, Victoria</span>
        </footer>
      </div>
    </div>
  );
}
