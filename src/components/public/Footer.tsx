import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { CONTACT_INFO } from '../../data/assets';
import type { PublicPage } from '../../types/lms';

interface FooterProps {
  onNavigate: (page: PublicPage) => void;
  onBookDemo: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onBookDemo }) => {
  const go = (page: PublicPage) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div>
            <p className="font-display text-lg font-bold text-white">{CONTACT_INFO.brandName}</p>
            <p className="text-sm text-amber-warm-500 font-medium mt-1">{CONTACT_INFO.tagline}</p>
            <p className="text-sm text-slate-400 mt-4 leading-relaxed">
              Structured home tuition and online coaching for Class 1 to Class 10 across CBSE, ICSE,
              and Bihar Board students in Patna and online across India.
            </p>
            <p className="text-xs text-slate-400 mt-4">
              Demo Version · Interactive frontend prototype using sample browser-stored data.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Explore</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => go('home')} className="hover:text-white transition-colors cursor-pointer">
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => go('about')} className="hover:text-white transition-colors cursor-pointer">
                  About Institute
                </button>
              </li>
              <li>
                <button onClick={() => go('courses')} className="hover:text-white transition-colors cursor-pointer">
                  Courses (Class 1–10)
                </button>
              </li>
              <li>
                <button onClick={() => go('contact')} className="hover:text-white transition-colors cursor-pointer">
                  Contact & Admission
                </button>
              </li>
              <li>
                <button onClick={onBookDemo} className="hover:text-white transition-colors cursor-pointer">
                  Book Free Demo Class
                </button>
              </li>
            </ul>
          </div>

          {/* Portal Access */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">LMS Portals (Demo)</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => go('login')} className="hover:text-white transition-colors cursor-pointer">
                  Student Portal Login
                </button>
              </li>
              <li>
                <button onClick={() => go('login')} className="hover:text-white transition-colors cursor-pointer">
                  Teacher Workspace Login
                </button>
              </li>
              <li>
                <button onClick={() => go('login')} className="hover:text-white transition-colors cursor-pointer">
                  Admin Dashboard Login
                </button>
              </li>
            </ul>
            <p className="text-xs text-slate-400 mt-4 leading-relaxed">
              Simulated auth, uploads & storage. Video hosting, payment gateway, live conferencing
              & production security are not connected.
            </p>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Contact</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{CONTACT_INFO.location}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-royal-400 shrink-0" />
                <a href={`tel:${CONTACT_INFO.phonePrimary.replace(/\s/g, '')}`} className="hover:text-white transition-colors tabular-nums">
                  {CONTACT_INFO.phonePrimary}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-royal-400 shrink-0" />
                <a href={`tel:${CONTACT_INFO.phoneAlternate.replace(/\s/g, '')}`} className="hover:text-white transition-colors tabular-nums">
                  {CONTACT_INFO.phoneAlternate}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-amber-warm-400 shrink-0" />
                <a href={`mailto:${CONTACT_INFO.email}`} className="hover:text-white transition-colors break-all">
                  {CONTACT_INFO.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} {CONTACT_INFO.brandName}. All rights reserved.</p>
          <p>Phulwari Sharif, Patna, Bihar · CBSE, ICSE & Bihar Board</p>
        </div>
      </div>
    </footer>
  );
};
