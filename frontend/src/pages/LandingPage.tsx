import { Link } from 'react-router-dom';
import { QrCode, Wrench, ShieldCheck, BadgeCheck, History, Sparkles } from 'lucide-react';
import { useI18n } from '../i18n';

export default function LandingPage() {
  const { t } = useI18n();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-violet-700 via-purple-600 to-fuchsia-600 text-white">
        {/* Decorative glows */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-fuchsia-400/30 rounded-full blur-3xl" />
        <div className="absolute top-40 -left-24 w-72 h-72 bg-violet-400/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/3 w-64 h-64 bg-indigo-400/20 rounded-full blur-3xl" />

        <div className="max-w-lg mx-auto px-5 pt-16 pb-20 relative">
          <div className="text-center">
            {/* Logo badge */}
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/25 rounded-full px-4 py-2 mb-7 shadow-lg">
              <span className="text-xl">🚗</span>
              <span className="font-extrabold text-lg tracking-widest">AutoPass</span>
              <Sparkles className="w-4 h-4 text-primary-200" />
            </div>

            <div className="text-xs font-bold tracking-[0.3em] text-primary-200 mb-4">
              {t.app_tagline}
            </div>

            <h1 className="text-[2.6rem] leading-[1.1] font-black mb-2">
              {t.hero_title_1}
            </h1>
            <h1 className="text-[2.6rem] leading-[1.1] font-black mb-6 text-transparent bg-clip-text bg-gradient-to-r from-primary-200 to-fuchsia-200">
              {t.hero_title_2}
            </h1>

            <p className="text-lg text-primary-100 mb-10 max-w-md mx-auto font-medium">
              {t.hero_subtitle}
            </p>

            <div className="flex flex-col gap-4 justify-center">
              <Link
                to="/scan"
                className="group bg-white text-primary-700 font-bold py-4 px-8 rounded-2xl text-lg shadow-xl
                           hover:bg-primary-50 active:scale-[0.98] transition-all min-h-[60px]
                           flex items-center justify-center gap-3"
              >
                <QrCode className="w-6 h-6" />
                {t.scan_qr}
              </Link>
              <Link
                to="/login"
                className="bg-white/10 backdrop-blur border border-white/30 text-white font-semibold py-4 px-8 rounded-2xl
                           text-lg hover:bg-white/20 active:scale-[0.98] transition-all min-h-[60px]
                           flex items-center justify-center gap-3"
              >
                <Wrench className="w-5 h-5" />
                {t.garage_login}
              </Link>
            </div>
          </div>

          {/* Floating art cards */}
          <div className="relative mt-14">
            {/* QR sticker mockup */}
            <div className="bg-white rounded-2xl p-4 shadow-2xl max-w-[230px] mx-auto rotate-2 hover:rotate-0 transition-transform duration-300 text-gray-900">
              <div className="text-center">
                <div className="text-[8px] font-bold text-gray-500 tracking-widest mb-1">
                  ABC AUTO SERVICE
                </div>
                <div className="text-[11px] font-black mb-1">
                  TOYOTA AQUA
                </div>
                <div className="text-[9px] font-semibold text-primary-500 mb-3">
                  WP CAB-1234
                </div>
                {/* Fake QR pattern */}
                <div className="bg-white border-2 border-gray-200 rounded-lg p-2 mb-3 w-28 h-28 mx-auto">
                  <svg viewBox="0 0 21 21" className="w-full h-full text-gray-900" fill="currentColor">
                    <rect x="0" y="0" width="7" height="7" rx="1" />
                    <rect x="14" y="0" width="7" height="7" rx="1" />
                    <rect x="0" y="14" width="7" height="7" rx="1" />
                    <rect x="9" y="9" width="3" height="3" />
                    <rect x="15" y="8" width="2" height="2" />
                    <rect x="13" y="12" width="2" height="2" />
                    <rect x="17" y="16" width="3" height="2" />
                    <rect x="8" y="15" width="4" height="2" />
                    <rect x="17" y="4" width="3" height="3" />
                    <rect x="9" y="4" width="6" height="2" />
                    <rect x="2" y="9" width="4" height="3" />
                    <rect x="13" y="17" width="2" height="3" />
                    <rect x="4" y="19" width="3" height="1" />
                  </svg>
                </div>
                <div className="flex items-center justify-center gap-1 text-[7px] font-medium text-gray-400">
                  <QrCode className="w-2.5 h-2.5" />
                  Scan for Digital Service History
                </div>
              </div>
            </div>

            {/* Mini history badge */}
            <div className="absolute -bottom-5 -left-2 bg-white rounded-2xl shadow-xl px-4 py-3 flex items-center gap-3 -rotate-3 text-gray-900">
              <div className="w-9 h-9 rounded-xl bg-green-100 text-green-600 flex items-center justify-center">
                <BadgeCheck className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-[10px] font-bold">24 SERVICES</div>
                <div className="text-[9px] text-gray-500">All verified</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom curve */}
        <svg className="block w-full text-gray-50" viewBox="0 0 1440 50" fill="currentColor" preserveAspectRatio="none">
          <path d="M0,30 C360,70 1080,0 1440,40 L1440,50 L0,50 Z" />
        </svg>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-14 px-5">
        <div className="max-w-lg mx-auto">
          <div className="text-center mb-10">
            <span className="inline-block text-xs font-bold tracking-[0.25em] text-primary-500 mb-3">
              HOW IT WORKS
            </span>
            <h2 className="text-3xl font-black text-gray-900">Simple in Three Steps</h2>
          </div>

          <div className="space-y-4">
            {[
              { num: '01', title: t.step_1_title, desc: t.step_1_desc, icon: QrCode },
              { num: '02', title: t.step_2_title, desc: t.step_2_desc, icon: Wrench },
              { num: '03', title: t.step_3_title, desc: t.step_3_desc, icon: History },
            ].map((step, i) => (
              <div
                key={step.num}
                className="relative flex gap-4 items-start bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-0.5 transition-all"
              >
                <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/30">
                  <step.icon className="w-6 h-6" />
                </div>
                <div className="flex-1 pt-0.5">
                  <div className="text-xs font-bold text-primary-500 mb-1">STEP {step.num}</div>
                  <h3 className="font-bold text-lg text-gray-900 mb-1">{step.title}</h3>
                  <p className="text-gray-600 text-[15px] leading-relaxed">{step.desc}</p>
                </div>
                {i < 2 && (
                  <div className="hidden sm:block absolute -bottom-5 left-[4.5rem] text-gray-300">
                    ↓
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For Garages */}
      <section className="py-14 px-5 bg-white">
        <div className="max-w-lg mx-auto text-center">
          <span className="inline-block text-xs font-bold tracking-[0.25em] text-primary-500 mb-3">
            FOR GARAGES
          </span>
          <h2 className="text-3xl font-black text-gray-900 mb-2">{t.for_garages_title}</h2>
          <p className="text-gray-500 mb-8 text-[15px]">{t.for_garages_subtitle}</p>

          <div className="bg-gradient-to-br from-gray-50 to-primary-50 rounded-3xl p-6 shadow-inner border border-primary-100">
            <div className="space-y-2">
              {[
                { label: 'SCAN', icon: QrCode, color: 'bg-primary-100 text-primary-600' },
                { label: 'SELECT SERVICE', icon: Wrench, color: 'bg-primary-100 text-primary-600' },
                { label: 'ENTER MILEAGE', icon: History, color: 'bg-primary-100 text-primary-600' },
                { label: 'SAVE', icon: ShieldCheck, color: 'bg-green-100 text-green-600' },
              ].map((step, i) => (
                <div key={step.label}>
                  <div className={`${step.color} font-bold py-3.5 px-4 rounded-xl text-[15px] flex items-center justify-center gap-2`}>
                    <step.icon className="w-5 h-5" />
                    {step.label}
                  </div>
                  {i < 3 && <div className="text-primary-300 text-lg py-0.5">↓</div>}
                </div>
              ))}
            </div>
          </div>

          <p className="text-gray-500 mt-6 text-sm">
            {t.for_garages_desc}
          </p>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-14 px-5 bg-gray-50">
        <div className="max-w-lg mx-auto text-center">
          <span className="inline-block text-xs font-bold tracking-[0.25em] text-primary-500 mb-3">
            WHY AutoPass
          </span>
          <h2 className="text-3xl font-black text-gray-900 mb-10">{t.trust_title}</h2>

          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: BadgeCheck, label: 'Verified Records', color: 'text-green-600 bg-green-100' },
              { icon: History, label: 'Customer Reported', color: 'text-yellow-600 bg-yellow-100' },
              { icon: QrCode, label: 'Permanent ID', color: 'text-primary-600 bg-primary-100' },
              { icon: ShieldCheck, label: 'Audit Trail', color: 'text-fuchsia-600 bg-fuchsia-100' },
            ].map((item) => (
              <div key={item.label} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <div className={`w-11 h-11 rounded-xl ${item.color} flex items-center justify-center mx-auto mb-3`}>
                  <item.icon className="w-6 h-6" />
                </div>
                <div className="text-sm font-bold text-gray-800">{item.label}</div>
              </div>
            ))}
          </div>

          <p className="text-gray-500 mt-8 text-sm leading-relaxed max-w-md mx-auto">
            {t.trust_desc}
          </p>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-14 px-5 bg-gradient-to-br from-violet-700 via-purple-600 to-fuchsia-600 text-white">
        <div className="max-w-lg mx-auto text-center">
          <h2 className="text-3xl font-black mb-6 leading-tight">
            Start Your Vehicle's Digital Passport
          </h2>
          <div className="flex flex-col gap-3 justify-center">
            <Link
              to="/scan"
              className="bg-white text-primary-700 font-bold py-4 px-8 rounded-2xl text-lg shadow-xl
                         hover:bg-primary-50 active:scale-[0.98] transition-all min-h-[60px]
                         flex items-center justify-center gap-3"
            >
              <QrCode className="w-6 h-6" />
              {t.scan_qr}
            </Link>
            <Link
              to="/login"
              className="bg-white/10 backdrop-blur border border-white/30 text-white font-semibold py-4 px-8 rounded-2xl
                         text-lg hover:bg-white/20 active:scale-[0.98] transition-all min-h-[60px]
                         flex items-center justify-center gap-3"
            >
              <Wrench className="w-5 h-5" />
              {t.garage_login}
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-5 bg-gray-900 text-gray-400 text-sm text-center">
        <p>AutoPass - Digital Vehicle Service Passport © 2026</p>
        <p className="mt-1 text-gray-500">Built for Sri Lankan garages</p>
        <Link to="/admin" className="inline-block mt-4 text-gray-600 hover:text-gray-300 text-xs transition-colors">
          Admin Login
        </Link>
      </footer>
    </div>
  );
}