import React, { useState } from 'react';
import { ArrowRight, KeyRound, ShieldCheck, UserCheck } from 'lucide-react';
import { SLMS_TEXT, type SlmsLang } from '../../i18n/slmsTranslations';
import type { StudentProfile } from '../../types/slms';
import { validateLoginCredentials } from '../../utils/slmsMetrics';
import { LanguageSwitcher } from './LanguageSwitcher';

interface SlmsLoginViewProps {
  lang: SlmsLang;
  onChangeLang: (lang: SlmsLang) => void;
  onSuccess: (student: StudentProfile) => void;
}

export const SlmsLoginView: React.FC<SlmsLoginViewProps> = ({
  lang,
  onChangeLang,
  onSuccess,
}) => {
  const t = SLMS_TEXT[lang];
  const [mode, setMode] = useState<'id' | 'hemis'>('id');
  const [studentId, setStudentId] = useState('UNI-2026-0418');
  const [password, setPassword] = useState('demo2026');
  const [hemisCode, setHemisCode] = useState('394241100418');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    const check = validateLoginCredentials({ mode, studentId, password, hemisCode }, lang);
    setErrors(check.errors);
    if (!check.valid) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/slms/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, studentId, password, hemisCode, lang }),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || t.login.errGeneric);
        return;
      }
      onSuccess(data.student);
    } catch {
      setServerError(t.login.errNetwork);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setServerError('');
    setErrors({});
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/slms/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ demo: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || t.login.errGeneric);
        return;
      }
      onSuccess(data.student);
    } catch {
      setServerError(t.login.errNetwork);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col lg:grid lg:grid-cols-12">
      {/* Left Brand & Campus Showcase */}
      <div className="relative lg:col-span-7 min-h-[280px] lg:min-h-screen bg-[#0F172A] overflow-hidden flex flex-col justify-between p-8 lg:p-14">
        <img
          src="/src/assets/images/csu_campus_hero_1796373326040.jpg"
          alt="UniCore university campus"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-right opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-tr from-[#0F172A] via-[#0F172A]/85 to-[#0F172A]/40"
        />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#1D4ED8] flex items-center justify-center text-white border border-white/20 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-white font-display font-bold text-lg leading-tight tracking-tight">
                {t.brandName}
              </p>
              <p className="text-slate-300 text-xs font-mono-tabular">{t.brandSub}</p>
            </div>
          </div>

          <div className="lg:hidden">
            <LanguageSwitcher lang={lang} onChange={onChangeLang} variant="dark" />
          </div>
        </div>

        <div className="relative z-10 max-w-xl my-auto py-8 lg:py-0">
          <p className="text-xs font-medium text-sky-300 mb-3 tracking-wide">{t.login.eyebrow}</p>
          <h1 className="font-display text-3xl lg:text-4xl font-bold text-white leading-tight [text-wrap:balance]">
            {t.login.heroTitle}
          </h1>
          <p className="mt-4 text-slate-200 text-sm lg:text-base leading-relaxed max-w-lg">
            {t.login.heroDesc}
          </p>

          <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-300">
            {t.login.heroTags.map((tag, idx) => (
              <React.Fragment key={tag}>
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span>{tag}</span>
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-400">{t.copyright}</div>
      </div>

      {/* Right Authentication Card */}
      <div className="lg:col-span-5 flex items-center justify-center p-6 sm:p-10 lg:p-14 bg-[#F8FAFC]">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-7 sm:p-8 shadow-sm">
          <div className="flex items-start justify-between gap-3 mb-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">{t.login.heading}</h2>
              <p className="text-sm text-slate-500 mt-1">{t.login.subheading}</p>
            </div>
            <div className="hidden lg:block shrink-0">
              <LanguageSwitcher lang={lang} onChange={onChangeLang} variant="light" />
            </div>
          </div>

          {/* Auth Mode Switcher */}
          <div
            role="tablist"
            aria-label="Kirish usuli"
            className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg mb-6"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'id'}
              onClick={() => {
                setMode('id');
                setErrors({});
                setServerError('');
              }}
              className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                mode === 'id'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.login.tabId}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'hemis'}
              onClick={() => {
                setMode('hemis');
                setErrors({});
                setServerError('');
              }}
              className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                mode === 'hemis'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.login.tabHemis}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {mode === 'id' ? (
              <>
                <div>
                  <label
                    htmlFor="slms-student-id"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.login.studentIdLabel}
                  </label>
                  <input
                    id="slms-student-id"
                    type="text"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder={t.login.studentIdPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]"
                  />
                  {errors.studentId && (
                    <p className="mt-1.5 text-xs text-red-600">{errors.studentId}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="slms-password"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.login.passwordLabel}
                  </label>
                  <input
                    id="slms-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.login.passwordPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]"
                  />
                  {errors.password && (
                    <p className="mt-1.5 text-xs text-red-600">{errors.password}</p>
                  )}
                </div>
              </>
            ) : (
              <div>
                <label
                  htmlFor="slms-hemis-id"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  {t.login.hemisIdLabel}
                </label>
                <input
                  id="slms-hemis-id"
                  type="text"
                  value={hemisCode}
                  onChange={(e) => setHemisCode(e.target.value)}
                  placeholder={t.login.hemisIdPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]"
                />
                {errors.hemisCode && (
                  <p className="mt-1.5 text-xs text-red-600">{errors.hemisCode}</p>
                )}
                <p className="mt-2 text-xs text-slate-500">{t.login.hemisHint}</p>
              </div>
            )}

            {serverError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700"
              >
                {serverError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>{mode === 'id' ? t.login.submitId : t.login.submitHemis}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px bg-slate-200 flex-1" />
            <span className="text-xs text-slate-400">{t.login.orDivider}</span>
            <div className="h-px bg-slate-200 flex-1" />
          </div>

          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <UserCheck className="w-4 h-4 text-[#1D4ED8]" />
            <span>{t.login.demoButton}</span>
          </button>

          <div className="mt-6 pt-5 border-t border-slate-100 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
            <span>{t.supportLine}</span>
            <span>{t.supportEmail}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
