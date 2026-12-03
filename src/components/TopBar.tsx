import React from 'react';
import { Moon, Settings, Sun } from 'lucide-react';
import { StudyMode, UserProfile } from '../types/study';
import { ExamDdayInfo } from '../utils/storagePersistence';

interface TopBarProps {
  activeMode: StudyMode;
  onSelectMode: (mode: StudyMode) => void;
  showHistoryFlowTab: boolean;
  isHanmunOnly?: boolean;
  wrongCount: number;
  wrongReviewCount: number;
  hasQuestions: boolean;
  examDday?: ExamDdayInfo | null;
  activeProfile?: UserProfile;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenProfiles?: () => void;
  onStartFullMock: () => void;
  onOpenSettings: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeMode,
  onSelectMode,
  showHistoryFlowTab,
  isHanmunOnly = false,
  wrongCount,
  wrongReviewCount,
  hasQuestions,
  examDday = null,
  activeProfile,
  darkMode,
  onToggleDarkMode,
  onOpenProfiles,
  onStartFullMock,
  onOpenSettings,
}) => {
  const navItems: { id: StudyMode; label: string }[] = isHanmunOnly
    ? [
        { id: 'subjects', label: '과목 선택' },
        { id: 'hanmun-cards', label: '클래스카드 암기' },
      ]
    : [
        { id: 'subjects', label: '과목 선택' },
        { id: 'concepts', label: '개념 노트' },
        { id: 'simulators', label: '실험·탐구' },
        ...(showHistoryFlowTab ? [{ id: 'history-flow' as StudyMode, label: '사건 흐름 트리' }] : []),
        { id: 'practice', label: '실전 문제' },
        { id: 'wrong-notes', label: wrongCount > 0 ? `오답노트 (${wrongCount})` : '오답노트' },
        {
          id: 'wrong-review',
          label: wrongReviewCount > 0 ? `오답정리 (${wrongReviewCount})` : '오답정리',
        },
      ];

  return (
    <header className="sticky top-0 z-30 w-full max-w-full overflow-x-clip bg-[var(--app-bg)]/95 backdrop-blur-sm border-b border-slate-200/80 dark:border-slate-800 print:hidden">
      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        <button
          type="button"
          onClick={() => onSelectMode('subjects')}
          className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
        >
          내신 마스터
        </button>

        <nav aria-label="학습 메뉴" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = activeMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectMode(item.id)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 ${
                  isActive
                    ? 'text-slate-900 dark:text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-slate-900 dark:bg-slate-100"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-0">
          {activeProfile && onOpenProfiles && (
            <button
              type="button"
              onClick={onOpenProfiles}
              title={`현재 프로필: ${activeProfile.name} (클릭하여 프로필 전환)`}
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            >
              <span className={`w-5 h-5 rounded-md ${activeProfile.avatarColor || 'bg-emerald-600'} flex items-center justify-center text-xs text-white`}>
                {activeProfile.avatarEmoji || '🧑‍🎓'}
              </span>
              <span className="max-w-[46px] sm:max-w-[70px] truncate">{activeProfile.name}</span>
            </button>
          )}

          {examDday && (
            <button
              type="button"
              onClick={onOpenSettings}
              title={`${examDday.title} (${examDday.date})`}
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono font-bold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                examDday.daysLeft <= 7 && examDday.daysLeft >= 0
                  ? 'border-amber-300 dark:border-amber-700/80 bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/60'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span className="font-sans font-semibold text-[11px] max-w-[76px] truncate">
                {examDday.title}
              </span>
              <span>{examDday.badgeText}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? '라이트 모드로 전환' : '다크 모드로 전환'}
            title={darkMode ? '라이트 모드로 전환' : '다크 모드로 전환'}
            className="inline-flex items-center justify-center p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-amber-300 hover:text-slate-900 dark:hover:text-amber-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors duration-150 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-200"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="설정"
            className="inline-flex items-center gap-1.5 p-2 sm:px-3 sm:py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-200"
          >
            <Settings className="w-4 h-4" />
            <span className="hidden sm:inline">설정</span>
          </button>

          {!isHanmunOnly && (
            <button
              type="button"
              disabled={!hasQuestions}
              onClick={onStartFullMock}
              className={`px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-200 ${
                hasQuestions
                  ? 'text-white dark:text-slate-900 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white cursor-pointer'
                  : 'text-slate-400 dark:text-slate-600 bg-slate-200 dark:bg-slate-800 cursor-not-allowed'
              }`}
            >
              전범위 모의
            </button>
          )}
        </div>
      </div>

      {/* Mobile compact navigation */}
      <nav
        aria-label="모바일 학습 메뉴"
        className="md:hidden w-full max-w-full flex items-center justify-start sm:justify-around gap-1 border-t border-slate-200/70 dark:border-slate-800 px-2 py-1.5 bg-[var(--app-bg)] overflow-x-auto overscroll-x-contain"
      >
        {navItems.map((item) => {
          const isActive = activeMode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectMode(item.id)}
              className={`px-2 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 rounded-md transition-colors ${
                isActive
                  ? 'text-slate-900 dark:text-white bg-slate-200/70 dark:bg-slate-800 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
