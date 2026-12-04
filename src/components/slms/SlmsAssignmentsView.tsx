import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  FileUp,
  Search,
  Send,
  X,
} from 'lucide-react';
import {
  localizeAssignmentMeta,
  localizeCourseTitle,
  SLMS_TEXT,
  type SlmsLang,
} from '../../i18n/slmsTranslations';
import type { AssignmentItem, AssignmentStatus } from '../../types/slms';
import { filterAssignments, validateAssignmentSubmission } from '../../utils/slmsMetrics';

interface SlmsAssignmentsViewProps {
  lang: SlmsLang;
  assignments: AssignmentItem[];
  activeAssignmentModal: AssignmentItem | null;
  onOpenModal: (item: AssignmentItem | null) => void;
  onSubmitAssignment: (
    assignmentId: string,
    payload: { submissionText: string; submissionUrl: string; fileName: string }
  ) => Promise<void>;
}

const STATUS_FILTERS: Array<'Barchasi' | AssignmentStatus> = [
  'Barchasi',
  'Kutilmoqda',
  'Topshirilgan',
  'Baholangan',
];

export const SlmsAssignmentsView: React.FC<SlmsAssignmentsViewProps> = ({
  lang,
  assignments,
  activeAssignmentModal,
  onOpenModal,
  onSubmitAssignment,
}) => {
  const t = SLMS_TEXT[lang];
  const [statusFilter, setStatusFilter] = useState<'Barchasi' | AssignmentStatus>('Barchasi');
  const [searchQuery, setSearchQuery] = useState('');
  const [submissionText, setSubmissionText] = useState('');
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const filtered = filterAssignments(assignments, statusFilter, searchQuery);

  const openForEdit = (item: AssignmentItem) => {
    setSubmissionText(item.submissionText ?? '');
    setSubmissionUrl(item.submissionUrl ?? '');
    setFileName(item.fileName ?? '');
    setFormError('');
    onOpenModal(item);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAssignmentModal) return;

    const check = validateAssignmentSubmission(
      {
        submissionText,
        submissionUrl,
        fileName,
      },
      lang
    );
    if (!check.valid) {
      setFormError(check.error || t.assignments.emptyTitle);
      return;
    }

    setFormError('');
    setIsSaving(true);
    try {
      await onSubmitAssignment(activeAssignmentModal.id, {
        submissionText,
        submissionUrl,
        fileName,
      });
      onOpenModal(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Error');
    } finally {
      setIsSaving(false);
    }
  };

  const modalLoc = activeAssignmentModal
    ? localizeAssignmentMeta(
        activeAssignmentModal.id,
        {
          title: activeAssignmentModal.title,
          description: activeAssignmentModal.description,
        },
        lang
      )
    : null;

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">
              {t.assignments.title}
            </h1>
            <p className="text-sm text-slate-500 mt-1">{t.assignments.subtitle}</p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label={t.assignments.searchPlaceholder}
              placeholder={t.assignments.searchPlaceholder}
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]"
            />
          </div>
        </div>

        <div
          role="tablist"
          aria-label={t.assignments.title}
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
        >
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              role="tab"
              aria-selected={statusFilter === st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st === 'Barchasi' ? t.assignments.filterAll : t.assignmentStatuses[st]}
            </button>
          ))}
        </div>
      </section>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-800">{t.assignments.emptyTitle}</p>
            <p className="text-xs text-slate-500">{t.assignments.emptySub}</p>
          </div>
        ) : (
          filtered.map((item) => {
            const isGraded = item.status === 'Baholangan';
            const isSubmitted = item.status === 'Topshirilgan';
            const loc = localizeAssignmentMeta(
              item.id,
              {
                title: item.title,
                description: item.description,
                feedback: item.feedback,
              },
              lang
            );
            const courseName = localizeCourseTitle(
              item.courseId,
              item.courseCode,
              item.courseTitle,
              lang
            );

            return (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-2 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono-tabular font-semibold text-[#1D4ED8]">
                      {item.courseCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{courseName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {t.assignments.duePrefix} {item.dueDate}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        isGraded
                          ? 'text-emerald-700'
                          : isSubmitted
                          ? 'text-sky-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {isGraded || isSubmitted ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      {t.assignmentStatuses[item.status]}
                    </span>
                  </div>

                  <h2 className="font-display text-lg font-bold text-slate-900">{loc.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{loc.description}</p>

                  {item.submittedAt && (
                    <div className="pt-2 text-xs text-slate-600 space-y-1">
                      <p>
                        {t.assignments.submittedAtPrefix}{' '}
                        <span className="font-mono-tabular font-medium text-slate-800">
                          {item.submittedAt}
                        </span>
                        {item.fileName && ` · ${t.assignments.filePrefix} ${item.fileName}`}
                      </p>
                      {item.submissionUrl && (
                        <p className="inline-flex items-center gap-1 text-[#1D4ED8]">
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>{item.submissionUrl}</span>
                        </p>
                      )}
                      {loc.feedback && (
                        <p className="text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2 mt-1.5">
                          {t.assignments.feedbackPrefix} {loc.feedback}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-3 shrink-0">
                  <div className="text-left lg:text-right">
                    <p className="text-xs text-slate-500">{t.assignments.scoreLabel}</p>
                    <p className="font-mono-tabular text-lg font-bold text-slate-900">
                      {item.earnedScore !== undefined
                        ? `${item.earnedScore} / `
                        : `${t.assignments.maxShort} `}
                      {item.maxScore}
                    </p>
                  </div>

                  {!isGraded && (
                    <button
                      type="button"
                      onClick={() => openForEdit(item)}
                      className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                        isSubmitted
                          ? 'bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200'
                          : 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
                      }`}
                    >
                      <FileUp className="w-3.5 h-3.5" />
                      <span>
                        {isSubmitted ? t.assignments.btnUpdate : t.assignments.btnSubmit}
                      </span>
                    </button>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>

      {activeAssignmentModal && modalLoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60"
        >
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono-tabular text-[#1D4ED8] font-semibold">
                  {activeAssignmentModal.courseCode} ·{' '}
                  {t.assignments.modalMaxScore(activeAssignmentModal.maxScore)}
                </p>
                <h2
                  id="submit-modal-title"
                  className="font-display text-lg font-bold text-slate-900 mt-0.5"
                >
                  {modalLoc.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onOpenModal(null)}
                aria-label={t.assignments.closeModal}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label
                  htmlFor="submission-text"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  {t.assignments.descLabel}
                </label>
                <textarea
                  id="submission-text"
                  rows={4}
                  value={submissionText}
                  onChange={(e) => setSubmissionText(e.target.value)}
                  placeholder={t.assignments.descPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]"
                />
              </div>

              <div>
                <label
                  htmlFor="submission-url"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  {t.assignments.urlLabel}
                </label>
                <input
                  id="submission-url"
                  type="url"
                  value={submissionUrl}
                  onChange={(e) => setSubmissionUrl(e.target.value)}
                  placeholder={t.assignments.urlPlaceholder}
                  className="w-full px-3.5 py-2 text-sm font-mono-tabular bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]"
                />
              </div>

              <div>
                <label
                  htmlFor="submission-file"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  {t.assignments.fileLabel}
                </label>
                <input
                  id="submission-file"
                  type="file"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setFileName(f.name);
                  }}
                  className="text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-slate-200 file:text-xs file:font-semibold file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-100"
                />
                {fileName && (
                  <p className="mt-1 text-xs font-mono-tabular text-slate-600">
                    {t.assignments.selectedFilePrefix} {fileName}
                  </p>
                )}
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700"
                >
                  {formError}
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => onOpenModal(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  {t.assignments.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSaving ? t.assignments.saving : t.assignments.send}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
