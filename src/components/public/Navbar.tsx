import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { CONTACT_INFO } from '../../data/assets';
import type { PublicPage } from '../../types/lms';

interface NavbarProps {
  currentPage: PublicPage;
  onNavigate: (page: PublicPage) => void;
  onBookDemo: () => void;
}

const NAV_LINKS: { id: PublicPage; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'courses', label: 'Courses' },
  { id: 'contact', label: 'Contact' },
  { id: 'login', label: 'Demo Login' },
];

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate, onBookDemo }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: PublicPage) => {
    setMobileOpen(false);
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-lg font-extrabold tracking-tight text-royal-700 hover:text-royal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {CONTACT_INFO.shortName}
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const active = currentPage === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 border-b-2 ${
                  active
                    ? 'text-royal-700 border-royal-600'
                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary CTA button */}
        <div className="hidden md:flex items-center shrink-0">
          <button
            type="button"
            onClick={onBookDemo}
            className="px-4 py-2 text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book Free Demo
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="md:hidden p-2 -mr-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-2 animate-fade">
          {NAV_LINKS.map((link) => {
            const active = currentPage === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-royal-50 text-royal-700'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {link.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onBookDemo();
            }}
            className="w-full mt-2 px-4 py-2.5 text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg transition-colors"
          >
            Book Free Demo
          </button>
        </div>
      )}
    </header>
  );
};
