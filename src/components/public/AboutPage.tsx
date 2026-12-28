import React from 'react';
import { BookOpen, Compass, Home, Laptop, Target, Users } from 'lucide-react';
import { ASSETS, CONTACT_INFO } from '../../data/assets';
import type { PublicPage } from '../../types/lms';
import { BrandImage } from '../common/UI';

interface AboutPageProps {
  onNavigate: (page: PublicPage) => void;
  onBookDemo: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate, onBookDemo }) => {
  return (
    <div className="bg-white">
      {/* Intro Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-semibold text-royal-700 mb-2">
              About Us · {CONTACT_INFO.location}
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
              Building Strong Academic Foundations for Class 1 to 10
            </h1>
            <p className="text-base text-slate-600 mt-4 leading-relaxed">
              {CONTACT_INFO.brandName} was founded in Phulwari Sharif, Patna to provide dependable,
              concept-driven education for school students across CBSE, ICSE, and Bihar Board.
            </p>
            <p className="text-sm text-slate-600 mt-4 leading-relaxed">
              We bridge the gap between traditional one-on-one home tutoring and structured online
              coaching—giving students live teacher interaction, recorded revision playlists,
              organized study PDFs, and regular chapter tests in one unified platform.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onBookDemo}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg transition-colors cursor-pointer"
              >
                Book Free Demo
              </button>
              <button
                type="button"
                onClick={() => onNavigate('courses')}
                className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
              >
                Explore Courses
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="w-full h-full min-h-[300px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              <BrandImage
                src={ASSETS.aboutTeacher}
                alt="Teacher explaining geometry step by step at A.K. Home Tuition Classes"
                fallbackLabel="Experienced Educators in Patna"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-slate-50 border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white border border-slate-200 rounded-xl p-7">
            <Target className="w-6 h-6 text-royal-600 mb-3" />
            <h2 className="text-xl font-bold text-slate-900">Our Mission</h2>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              To make clear, patient, and affordable academic mentoring accessible to every family
              in Patna and beyond—ensuring students understand the “why” behind every formula,
              diagram, and grammar rule instead of memorizing by rote.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-7">
            <Compass className="w-6 h-6 text-emerald-600 mb-3" />
            <h2 className="text-xl font-bold text-slate-900">Our Vision</h2>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              To grow into a trusted digital and home-tuition learning partner for Bihar’s school
              students, blending personal teacher accountability with simple online tools that keep
              parents informed and students confident.
            </p>
          </div>
        </div>
      </section>

      {/* Teaching Methodology */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="max-w-2xl mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Teaching Methodology</h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Every chapter follows a consistent cycle focused on clarity, regular practice, and
            board exam presentation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: '01.',
              icon: <BookOpen className="w-5 h-5 text-royal-600" />,
              title: 'Concept-First Explanations',
              desc: 'Bilingual (English & Hindi) clarity tailored to the student’s comfort level so foundational topics stick permanently.',
            },
            {
              step: '02.',
              icon: <Users className="w-5 h-5 text-emerald-600" />,
              title: 'Personalized Pace & Doubt Support',
              desc: 'Individual attention to weak areas in Mathematics and Science with extra worksheets where required.',
            },
            {
              step: '03.',
              icon: <Target className="w-5 h-5 text-amber-warm-600" />,
              title: 'Structured Testing & Revision',
              desc: 'Periodic MCQ quizzes, descriptive answer-writing checks, and pre-exam revision checklists.',
            },
          ].map((m) => (
            <div key={m.step} className="pt-5 border-t border-slate-200">
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-sm font-semibold text-slate-500">{m.step}</span>
                {m.icon}
              </div>
              <h3 className="text-base font-bold text-slate-900">{m.title}</h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Online & Home Tuition Services */}
      <section className="bg-slate-50 border-t border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-8">
            Online & Home Tuition Services
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-7">
              <Home className="w-6 h-6 text-emerald-600 mb-3" />
              <h3 className="text-lg font-bold text-slate-900">
                In-Person Home Tuition (Phulwari Sharif, Patna)
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Dedicated teachers visit your home for distraction-free guidance across Class 1 to
                10. Ideal for primary learners and students needing close daily supervision.
              </p>
              <ul className="mt-4 space-y-2 text-sm text-slate-700">
                <li>· One-on-one or sibling study sessions</li>
                <li>· Direct feedback with parents after classes</li>
                <li>· Full support for homework and school unit tests</li>
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-7">
              <Laptop className="w-6 h-6 text-royal-600 mb-3" />
              <h3 className="text-lg font-bold text-slate-900">
                Live Online Classes & Digital LMS
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Interactive live Google Meet classes paired with our student portal for recorded
                lectures, chapter PDFs, and timed MCQ practice tests from anywhere.
              </p>
              <ul className="mt-4 space-y-2 text-sm text-slate-700">
                <li>· Attend safely from home on laptop, tablet, or phone</li>
                <li>· Replay recorded lessons before school exams</li>
                <li>· Downloadable notes and online progress tracking</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
