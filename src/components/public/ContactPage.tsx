import React from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { buildWhatsAppUrl, CONTACT_INFO } from '../../data/assets';
import { EnquiryForm } from './EnquiryForm';

export const ContactPage: React.FC = () => {
  return (
    <div className="bg-slate-50 min-h-[75vh] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Contact & Admission Enquiry
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2.5 leading-relaxed">
            Connect with A.K. Home Tuition Classes in Phulwari Sharif, Patna for home tuition
            availability, online batch timings, or fee details (Contact for Pricing).
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-royal-50 text-royal-600 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Primary Phone</p>
                  <a
                    href={`tel:${CONTACT_INFO.phonePrimary.replace(/\s/g, '')}`}
                    className="text-base font-bold text-slate-900 hover:text-royal-700 tabular-nums"
                  >
                    {CONTACT_INFO.phonePrimary}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-royal-50 text-royal-600 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Alternate Phone</p>
                  <a
                    href={`tel:${CONTACT_INFO.phoneAlternate.replace(/\s/g, '')}`}
                    className="text-base font-bold text-slate-900 hover:text-royal-700 tabular-nums"
                  >
                    {CONTACT_INFO.phoneAlternate}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-amber-warm-50 text-amber-warm-600 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Email Address</p>
                  <a
                    href={`mailto:${CONTACT_INFO.email}`}
                    className="text-sm font-bold text-slate-900 hover:text-royal-700 break-all"
                  >
                    {CONTACT_INFO.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Institute Location</p>
                  <p className="text-sm font-bold text-slate-900">{CONTACT_INFO.location}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Serving Phulwari Sharif & nearby areas in Patna, plus live online students.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Enquiry Timings</p>
                  <p className="text-sm font-semibold text-slate-900">Mon – Sat, 9:00 AM – 8:00 PM</p>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href={buildWhatsAppUrl(
                    `Hello ${CONTACT_INFO.brandName}, I would like to know more about classes and fees.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat on WhatsApp ({CONTACT_INFO.phonePrimary})
                </a>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-semibold text-slate-900">Demo Prototype Notice</p>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Submitting the enquiry form stores your demo request locally inside this browser’s
                Admin Dashboard so you can test the full admission workflow live.
              </p>
            </div>
          </div>

          {/* Admission Form */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <h2 className="text-xl font-bold text-slate-900 mb-1">Admission Enquiry Form</h2>
            <p className="text-xs text-slate-500 mb-6">
              Enter student details for a free demo class callback or home tutor check.
            </p>
            <EnquiryForm />
          </div>
        </div>
      </div>
    </div>
  );
};
