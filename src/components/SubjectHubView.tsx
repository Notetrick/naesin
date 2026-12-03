import React, { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Download, FolderPlus, Settings } from 'lucide-react';
import { MAIN_CATEGORIES, SUBJECT_MODULES } from '../data/subjects/registry';
import { HANMUN_CARDS, HANMUN_DECKS } from '../data/subjects/hanmun/cards';
import { StudyProgress, SubjectId, UserProfile } from '../types/study';
import { downloadApkSourceZip } from '../utils/downloadSource';
import { ExamDdayInfo } from '../utils/storagePersistence';

interface SubjectHubViewProps {
  activeSubjectId: SubjectId;
  progressBySubject: Record<SubjectId, StudyProgress>;
  examDday?: ExamDdayInfo | null;
  activeProfile?: UserProfile;
  onOpenProfiles?: () => void;
  onOpenSubject: (subjectId: SubjectId) => void;
  onOpenSettings: () => void;
}

export const SubjectHubView: React.FC<SubjectHubViewProps> = ({
  activeSubjectId,
  progressBySubject,
  examDday = null,
  activeProfile,
  onOpenProfiles,
  onOpenSubject,
  onOpenSettings,
}) => {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadApkSourceZip();
    } finally {
      setDownloading(false);
    }
  };

  const totalUnitsLoaded = Object.values(SUBJECT_MODULES).reduce(
    (sum, mod) => sum + mod.units.length,
    0
  );
  const totalQuestionsLoaded = Object.values(SUBJECT_MODULES).reduce(
    (sum, mod) => sum + mod.questions.length,
    0
  );

  return (
    <div className="space-y-8">
      {/* Header Summary Strip */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
              고등학교 내신 전과목 모듈 허브
            </span>
            {activeProfile && onOpenProfiles && (
              <button
                type="button"
                onClick={onOpenProfiles}
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/70 transition-colors cursor-pointer"
              >
                <span>{activeProfile.avatarEmoji || '🧑‍🎓'}</span>
                <span>{activeProfile.name} 님의 공간 (프로필 전환)</span>
              </button>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            학습할 과목을 선택하세요
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            사회(A·B·C·D), 과학(A·B·C·D), 한국사, 한문 4개 대분류 구조로 과목별 개념 노트와 내신 문제를 독립 관리합니다. 새 프린트나 학습 자료를 올릴 때마다 해당 과목 모듈만 즉시 업데이트됩니다.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
          <div className="flex items-stretch gap-2.5 flex-wrap">
            {examDday && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="px-4 py-3 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/80 text-left hover:bg-amber-100/70 dark:hover:bg-amber-900/50 transition-colors cursor-pointer"
              >
                <div className="text-[11px] font-semibold text-amber-900 dark:text-amber-300 truncate max-w-[120px]">
                  {examDday.title}
                </div>
                <div className="mt-0.5 text-base font-mono font-bold text-amber-950 dark:text-amber-100 tabular-nums">
                  {examDday.badgeText}
                </div>
              </button>
            )}

            <div className="grid grid-cols-2 gap-4 px-4 py-3 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs">
              <div>
                <div className="text-slate-500 dark:text-slate-400">수록 단원</div>
                <div className="mt-0.5 text-base font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {totalUnitsLoaded}단원
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">수록 문항</div>
                <div className="mt-0.5 text-base font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {totalQuestionsLoaded}문항
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Settings className="w-4 h-4" />
              설정 · 백업
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              {downloading ? 'ZIP 파일 준비 중...' : 'APK 빌드용 전체 코드 (.zip)'}
            </button>
          </div>
        </div>
      </section>

      {/* 4 Main Category Sections */}
      <div className="space-y-6">
        {MAIN_CATEGORIES.map((category) => (
          <section
            key={category.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-7 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-sm font-bold text-slate-400 dark:text-slate-500 tabular-nums">
                  {category.code}.
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">{category.title}</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{category.subtitle}</p>
            </div>

            <div
              className={`grid gap-4 ${
                category.subjectIds.length > 1
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                  : 'grid-cols-1 md:grid-cols-2'
              }`}
            >
              {category.subjectIds.map((subjectId) => {
                const mod = SUBJECT_MODULES[subjectId];
                const prog = progressBySubject[subjectId];
                const isFlashcardSubject = Boolean(mod.meta.isFlashcardOnly);
                const hasContent = mod.units.length > 0 || isFlashcardSubject;
                const isSelected = activeSubjectId === subjectId;
                const solvedCount = prog ? Object.keys(prog.solvedQuestions).length : 0;
                const completedUnits = prog ? prog.completedUnitIds.length : 0;
                const hanmunKnownCount = prog?.hanmunCardProgress?.knownCardIds?.length ?? 0;

                return (
                  <button
                    key={subjectId}
                    type="button"
                    onClick={() => onOpenSubject(subjectId)}
                    className={`group text-left p-5 rounded-xl border transition-colors flex flex-col justify-between gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-200 ${
                      isSelected
                        ? 'bg-slate-50/90 dark:bg-slate-800/90 border-slate-900 dark:border-slate-300'
                        : hasContent
                          ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 hover:bg-slate-50/50 dark:hover:bg-slate-800/60'
                          : 'bg-slate-50/40 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-900'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-bold text-slate-500 dark:text-slate-400">
                          {mod.meta.shortLabel}
                        </span>
                        {hasContent ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            학습 가능
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-medium text-slate-400 dark:text-slate-500">
                            <FolderPlus className="w-3.5 h-3.5" />
                            자료 대기
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                          <span>{mod.meta.title}</span>
                        </h3>
                        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                          {mod.meta.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                      {isFlashcardSubject ? (
                        <div className="font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                          {HANMUN_DECKS.length}세트 · {HANMUN_CARDS.length}카드
                          <span className="text-slate-400 dark:text-slate-600 mx-1.5">|</span>
                          <span className="text-slate-600 dark:text-slate-400">
                            암기 {hanmunKnownCount}/{HANMUN_CARDS.length}
                          </span>
                        </div>
                      ) : hasContent ? (
                        <div className="font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                          {mod.units.length}단원 · {mod.questions.length}문항
                          <span className="text-slate-400 dark:text-slate-600 mx-1.5">|</span>
                          <span className="text-slate-600 dark:text-slate-400">
                            진도 {completedUnits}/{mod.units.length} · 풀이 {solvedCount}
                          </span>
                        </div>
                      ) : (
                        <div className="font-mono text-[11px] text-slate-400 dark:text-slate-500 truncate">
                          {mod.meta.modulePathHint}
                        </div>
                      )}
                      <ArrowRight className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-slate-900 dark:group-hover:text-slate-100 shrink-0 transition-colors" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
