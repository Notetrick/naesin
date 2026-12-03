import React from 'react';
import { LayoutGrid } from 'lucide-react';
import { MAIN_CATEGORIES, SUBJECT_MODULES } from '../data/subjects/registry';
import { MainCategoryId, SubjectId } from '../types/study';

interface SubjectContextBarProps {
  activeSubjectId: SubjectId;
  onSelectSubject: (subjectId: SubjectId) => void;
  onOpenHub: () => void;
}

export const SubjectContextBar: React.FC<SubjectContextBarProps> = ({
  activeSubjectId,
  onSelectSubject,
  onOpenHub,
}) => {
  const activeMod = SUBJECT_MODULES[activeSubjectId];
  const activeCategory =
    MAIN_CATEGORIES.find((c) => c.id === activeMod.meta.categoryId) ?? MAIN_CATEGORIES[0];

  const handleCategoryClick = (categoryId: MainCategoryId) => {
    const cat = MAIN_CATEGORIES.find((c) => c.id === categoryId);
    if (!cat) return;
    if (cat.id === activeCategory.id) return;
    const populatedFirst = cat.subjectIds.find((id) => SUBJECT_MODULES[id].units.length > 0);
    onSelectSubject(populatedFirst ?? cat.subjectIds[0]);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      {/* Left: Category Switcher & Hub Return */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onOpenHub}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          전체 과목
        </button>

        <span className="text-slate-300 dark:text-slate-600 select-none" aria-hidden="true">/</span>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {MAIN_CATEGORIES.map((cat) => {
            const isCurrent = cat.id === activeCategory.id;
            const shortCategoryTitle = cat.title.replace(/\s*\(.*?\)/, '');
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryClick(cat.id)}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  isCurrent
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {shortCategoryTitle}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Sub-subject A/B/C/D Switcher or Active Subject Indicator */}
      <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5">
        {activeCategory.subjectIds.length > 1 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {activeCategory.subjectIds.map((subId) => {
              const mod = SUBJECT_MODULES[subId];
              const isSubActive = subId === activeSubjectId;
              const hasContent = mod.units.length > 0;
              return (
                <button
                  key={subId}
                  type="button"
                  onClick={() => onSelectSubject(subId)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isSubActive
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                      : hasContent
                        ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                        : 'bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-500 border-slate-200 dark:border-slate-800 hover:text-slate-800 dark:hover:text-slate-300'
                  }`}
                >
                  {mod.meta.shortLabel}
                  {hasContent && (
                    <span className={`ml-1.5 font-mono text-[11px] tabular-nums ${isSubActive ? 'text-emerald-300 dark:text-emerald-700' : 'text-emerald-700 dark:text-emerald-400'}`}>
                      ({mod.units.length}강)
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 px-2">
            선택된 과목: <span className="text-slate-900 dark:text-white">{activeMod.meta.title}</span>
          </div>
        )}
      </div>
    </div>
  );
};
