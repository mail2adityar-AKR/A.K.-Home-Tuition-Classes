/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BookOpen, MessageCircle, Phone } from 'lucide-react';
import { DemoLoginPage } from './components/auth/DemoLoginPage';
import {
  BrandImage,
  FloatingWhatsAppButton,
  Modal,
  ToastContainer,
} from './components/common/UI';
import { AdminPortal } from './components/portal/AdminPortal';
import { StudentPortal } from './components/portal/StudentPortal';
import { AboutPage } from './components/public/AboutPage';
import { ContactPage } from './components/public/ContactPage';
import { CoursesPage } from './components/public/CoursesPage';
import { EnquiryForm } from './components/public/EnquiryForm';
import { Footer } from './components/public/Footer';
import { HomePage } from './components/public/HomePage';
import { Navbar } from './components/public/Navbar';
import { LMSProvider, useLMS } from './context/LMSContext';
import { buildWhatsAppUrl, CONTACT_INFO } from './data/assets';
import type { Course, PublicPage } from './types/lms';

const AppShell: React.FC = () => {
  const { currentUser } = useLMS();
  const [publicPage, setPublicPage] = useState<PublicPage>('home');
  const [viewedCourse, setViewedCourse] = useState<Course | null>(null);
  const [enquiryModalCourse, setEnquiryModalCourse] = useState<Course | null>(null);
  const [bookDemoOpen, setBookDemoOpen] = useState(false);

  // Authenticated Demo Portals
  if (currentUser?.role === 'student') {
    return (
      <>
        <StudentPortal />
        <ToastContainer />
      </>
    );
  }

  if (currentUser?.role === 'admin' || currentUser?.role === 'teacher') {
    return (
      <>
        <AdminPortal role={currentUser.role} />
        <ToastContainer />
      </>
    );
  }

  // Public Coaching Website
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar
        currentPage={publicPage}
        onNavigate={setPublicPage}
        onBookDemo={() => setBookDemoOpen(true)}
      />

      <main className="flex-1">
        {publicPage === 'home' && (
          <HomePage
            onNavigate={setPublicPage}
            onBookDemo={() => setBookDemoOpen(true)}
            onViewCourse={(c) => setViewedCourse(c)}
            onEnquireCourse={(c) => setEnquiryModalCourse(c)}
          />
        )}
        {publicPage === 'about' && (
          <AboutPage
            onNavigate={setPublicPage}
            onBookDemo={() => setBookDemoOpen(true)}
          />
        )}
        {publicPage === 'courses' && (
          <CoursesPage
            onViewCourse={(c) => setViewedCourse(c)}
            onEnquireCourse={(c) => setEnquiryModalCourse(c)}
          />
        )}
        {publicPage === 'contact' && <ContactPage />}
        {publicPage === 'login' && <DemoLoginPage onNavigate={setPublicPage} />}
      </main>

      <Footer
        onNavigate={setPublicPage}
        onBookDemo={() => setBookDemoOpen(true)}
      />

      <FloatingWhatsAppButton />
      <ToastContainer />

      {/* View Course Syllabus Modal */}
      <Modal
        open={Boolean(viewedCourse)}
        onClose={() => setViewedCourse(null)}
        title={viewedCourse?.title || ''}
        subtitle={
          viewedCourse
            ? `Class ${viewedCourse.classLevel} · ${viewedCourse.board} · ${viewedCourse.subject}`
            : ''
        }
        maxWidth="xl"
      >
        {viewedCourse && (
          <div className="space-y-5">
            <div className="aspect-[16/9] rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
              <BrandImage
                src={viewedCourse.thumbnail}
                alt={viewedCourse.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3 flex-wrap">
                <span>Faculty: <strong className="text-slate-900">{viewedCourse.teacher}</strong></span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{viewedCourse.lessonsCount} lessons</span>
              </div>
              <span className="text-sm font-bold text-emerald-700">Contact for Pricing</span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{viewedCourse.description}</p>

            <div>
              <h4 className="text-xs font-bold text-slate-900 mb-2.5 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-royal-600" />
                Included Chapters (Sample Curriculum)
              </h4>
              <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                {viewedCourse.chapters.map((ch) => (
                  <li
                    key={ch.id}
                    className="px-4 py-2.5 bg-slate-50/60 flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="font-medium text-slate-800">{ch.title}</span>
                    <span className="font-mono text-slate-500 tabular-nums shrink-0">
                      {ch.lessonsCount} lessons
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  const target = viewedCourse;
                  setViewedCourse(null);
                  setEnquiryModalCourse(target);
                }}
                className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg transition-colors cursor-pointer"
              >
                Enquire Now
              </button>
              <a
                href={buildWhatsAppUrl(
                  `Hello ${CONTACT_INFO.brandName}, I would like pricing and batch details for "${viewedCourse.title}".`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Details
              </a>
            </div>
          </div>
        )}
      </Modal>

      {/* Book Free Demo / Course Enquiry Modal */}
      <Modal
        open={bookDemoOpen || Boolean(enquiryModalCourse)}
        onClose={() => {
          setBookDemoOpen(false);
          setEnquiryModalCourse(null);
        }}
        title={enquiryModalCourse ? `Enquire: ${enquiryModalCourse.title}` : 'Book a Free Demo Class'}
        subtitle="Contact for Pricing · Receive a callback from our Patna academic desk."
        maxWidth="lg"
      >
        <EnquiryForm
          compact
          defaultClass={enquiryModalCourse?.classLevel ?? 10}
          defaultBoard={enquiryModalCourse?.board ?? 'CBSE'}
          defaultMessage={
            enquiryModalCourse
              ? `Interested in ${enquiryModalCourse.title} (${enquiryModalCourse.subject}). Please share batch timing & fee details.`
              : ''
          }
          onSubmitted={() => {
            setBookDemoOpen(false);
            setEnquiryModalCourse(null);
          }}
        />
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Phone className="w-3.5 h-3.5 text-royal-600" />
            Call directly: {CONTACT_INFO.phonePrimary}
          </span>
          <span>Phulwari Sharif, Patna, Bihar</span>
        </div>
      </Modal>
    </div>
  );
};

export default function App() {
  return (
    <LMSProvider>
      <AppShell />
    </LMSProvider>
  );
}
