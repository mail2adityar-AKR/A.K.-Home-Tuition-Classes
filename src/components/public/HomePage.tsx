import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Clock,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
  MonitorPlay,
  Phone,
  ShieldCheck,
  Users,
  Video,
} from 'lucide-react';
import { ASSETS, buildWhatsAppUrl, CONTACT_INFO } from '../../data/assets';
import { COMING_SOON_MODULES, DEMO_FAQS, DEMO_TESTIMONIALS } from '../../data/seedData';
import { useLMS } from '../../context/LMSContext';
import type { Course, PublicPage } from '../../types/lms';
import { BrandImage } from '../common/UI';
import { CourseCard } from './CourseCard';
import { EnquiryForm } from './EnquiryForm';

interface HomePageProps {
  onNavigate: (page: PublicPage) => void;
  onBookDemo: () => void;
  onViewCourse: (course: Course) => void;
  onEnquireCourse: (course: Course) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onBookDemo,
  onViewCourse,
  onEnquireCourse,
}) => {
  const { courses } = useLMS();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const featuredCourses = courses.filter((c) => c.published && c.featured).slice(0, 6);

  return (
    <div className="bg-white">
      {/* HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-semibold text-royal-700 tracking-wide mb-3">
              {CONTACT_INFO.tagline} · Phulwari Sharif, Patna · Interactive Demo
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-extrabold text-slate-900 leading-[1.1] tracking-tight">
              Quality Education at Your Fingertips
            </h1>
            <p className="text-base sm:text-lg text-slate-600 mt-5 leading-relaxed max-w-xl">
              Learn from experienced educators through live classes, recorded lectures and
              personalized academic support.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onBookDemo}
                className="px-6 py-3 text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Book Free Demo
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('courses');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Explore Courses
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
              <span>Home Tuition & Online Classes</span>
              <span aria-hidden="true" className="text-slate-300">|</span>
              <span>Interactive LMS Demo Available</span>
              <span aria-hidden="true" className="text-slate-300">|</span>
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="text-amber-warm-700 font-semibold hover:underline cursor-pointer"
              >
                Try Student / Admin Demo →
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative w-full h-full min-h-[280px] sm:min-h-[380px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              <BrandImage
                src={ASSETS.heroStudents}
                alt="Indian school students studying online with laptop and notebooks at home"
                fallbackLabel="A.K. Home Tuition Classes — Online & Home Education"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/80 via-slate-900/35 to-transparent p-5 sm:p-6">
                <p className="text-sm font-semibold text-white">
                  Live Google Meet Batches & Chapter-Wise Revision
                </p>
                <p className="text-xs text-slate-200 mt-0.5">
                  Personal attention for Class 1 to 10 across CBSE, ICSE & Bihar Board
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column Highlights Row */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-xl bg-slate-50/70 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          {[
            { icon: <GraduationCap className="w-5 h-5 text-royal-600" />, title: 'Classes 1 to 10', sub: 'Primary to Board preparation' },
            { icon: <BookOpen className="w-5 h-5 text-emerald-600" />, title: 'CBSE, ICSE & BSEB', sub: 'Syllabus-aligned guidance' },
            { icon: <MonitorPlay className="w-5 h-5 text-amber-warm-600" />, title: 'Interactive Learning', sub: 'Live classes, PDFs & quizzes' },
            { icon: <Users className="w-5 h-5 text-royal-600" />, title: 'Home & Online Modes', sub: 'Patna home tutors & live online' },
          ].map((item) => (
            <div key={item.title} className="p-5 flex items-start gap-3.5">
              <div className="mt-0.5 shrink-0">{item.icon}</div>
              <div>
                <p className="text-sm font-bold text-slate-900">{item.title}</p>
                <p className="text-xs text-slate-600 mt-0.5">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED COURSES */}
      <section className="bg-slate-50 border-y border-slate-200/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Featured Courses</h2>
              <p className="text-sm text-slate-600 mt-2 max-w-2xl">
                Structured subject batches across Mathematics, Science, English, Hindi, and Social
                Science. Call or enquire for batch pricing tailored to your class.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onNavigate('courses');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal-700 hover:text-royal-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              View All {courses.filter((c) => c.published).length} Courses
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onView={onViewCourse}
                onEnquire={onEnquireCourse}
              />
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">How It Works</h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            A simple four-step academic flow designed for both parents and students in Patna and
            online batches.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              step: '01.',
              title: 'Book a Free Demo',
              desc: 'Share the student’s class, board, and preferred mode (online or home tuition) via form or WhatsApp.',
            },
            {
              step: '02.',
              title: 'Personalized Study Plan',
              desc: 'Teachers assess foundational gaps and assign the right Class 1–10 syllabus schedule.',
            },
            {
              step: '03.',
              title: 'Live & Recorded Learning',
              desc: 'Attend live Google Meet sessions and revisit chapter-wise recorded lectures and PDF handouts anytime.',
            },
            {
              step: '04.',
              title: 'Regular Tests & Feedback',
              desc: 'Attempt timed chapter MCQ quizzes with instant scores so students stay exam-ready.',
            },
          ].map((item) => (
            <div key={item.step} className="pt-5 border-t border-slate-200">
              <p className="font-mono text-sm font-semibold text-royal-600 tabular-nums">
                {item.step}
              </p>
              <h3 className="text-base font-bold text-slate-900 mt-2">{item.title}</h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="bg-slate-50 border-y border-slate-200/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-5">
            <div className="w-full h-full min-h-[280px] rounded-2xl overflow-hidden border border-slate-200 bg-white">
              <BrandImage
                src={ASSETS.aboutTeacher}
                alt="Experienced Indian teacher mentoring a student with mathematics notebook and tablet"
                fallbackLabel="Personalized Academic Mentorship"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Why Families Choose A.K. Home Tuition Classes
            </h2>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed max-w-2xl">
              We combine the warmth and discipline of dedicated local home tuition in Phulwari
              Sharif with the clarity of a modern digital learning portal.
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                {
                  icon: <ShieldCheck className="w-5 h-5 text-emerald-600" />,
                  title: 'Board-Specific Focus',
                  desc: 'Dedicated lesson sequencing aligned to CBSE, ICSE, and Bihar Board exam patterns.',
                },
                {
                  icon: <Video className="w-5 h-5 text-royal-600" />,
                  title: 'Never Miss a Revision',
                  desc: 'Recorded chapter playlists let students pause, revise formulas, and track completion.',
                },
                {
                  icon: <FileText className="w-5 h-5 text-amber-warm-600" />,
                  title: 'Concise Study Notes',
                  desc: 'Clean chapter-wise PDF handouts and practice sheets ready for quick pre-exam review.',
                },
                {
                  icon: <Clock className="w-5 h-5 text-royal-600" />,
                  title: 'Flexible Evening Timings',
                  desc: 'Structured after-school batches that balance school homework and daily practice.',
                },
              ].map((benefit) => (
                <div key={benefit.title} className="flex items-start gap-3">
                  <div className="mt-0.5 shrink-0">{benefit.icon}</div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{benefit.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{benefit.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FUTURE-READY ROADMAP (COMING SOON) */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Future-Ready Expansion Roadmap
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              This prototype showcases the core ₹30,000 MVP workflow. These additional modules are
              planned as future upgrades and are marked Coming Soon.
            </p>
          </div>
          <span className="text-xs font-semibold text-amber-warm-700 whitespace-nowrap">
            Phase 2 · Coming Soon
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {COMING_SOON_MODULES.map((mod) => (
            <div
              key={mod.title}
              className="border border-slate-200 rounded-xl p-5 bg-white flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-medium text-amber-warm-700 mb-1.5">Coming Soon</p>
                <h3 className="text-sm font-bold text-slate-900">{mod.title}</h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{mod.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS (CLEARLY MARKED DEMO CONTENT) */}
      <section className="bg-slate-50 border-y border-slate-200/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold text-slate-500 mb-1.5">
              Sample Feedback · Clearly Marked Demo Content
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Parent & Student Voices
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {DEMO_TESTIMONIALS.map((item) => (
              <blockquote
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <p className="text-sm text-slate-700 leading-relaxed">“{item.quote}”</p>
                <footer className="mt-5 pt-4 border-t border-slate-100">
                  <p className="text-sm font-bold text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{item.role}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Quick answers for parents exploring our classes and this interactive demo.
          </p>
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
          {DEMO_FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span className="text-sm font-semibold text-slate-900">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed animate-fade">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* CONTACT & ENQUIRY SECTION */}
      <section className="bg-slate-50 border-t border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Start with a Free Demo Class
            </h2>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              Reach out directly for batch schedules, home tutor availability in Phulwari Sharif,
              or class-wise fee details.
            </p>

            <div className="mt-8 space-y-4 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-slate-900">Location</p>
                  <p className="text-slate-600">{CONTACT_INFO.location}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-royal-600 shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-slate-900">Phone Numbers</p>
                  <p className="text-slate-600 tabular-nums">
                    {CONTACT_INFO.phonePrimary} · {CONTACT_INFO.phoneAlternate}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-amber-warm-600 shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-slate-900">Email</p>
                  <p className="text-slate-600">{CONTACT_INFO.email}</p>
                </div>
              </div>
            </div>

            <a
              href={buildWhatsAppUrl(
                `Hello ${CONTACT_INFO.brandName}, I want to book a free demo class.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Message on WhatsApp
            </a>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            <h3 className="text-lg font-bold text-slate-900 mb-1">Admission Enquiry Form</h3>
            <p className="text-xs text-slate-500 mb-6">
              Contact for Pricing — share your details and our faculty will follow up.
            </p>
            <EnquiryForm />
          </div>
        </div>
      </section>
    </div>
  );
};
