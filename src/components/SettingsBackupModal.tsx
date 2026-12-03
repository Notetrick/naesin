import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookmarkCheck,
  Calendar,
  Check,
  Copy,
  Download,
  FileCode2,
  FileText,
  FolderUp,
  Layers,
  Moon,
  Printer,
  RotateCcw,
  Settings,
  SlidersHorizontal,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { getSubjectModule } from '../data/subjects/registry';
import {
  AppPreferences,
  FontScaleOption,
  PaperToneOption,
  PersistedAppState,
  PracticePageSizeOption,
  SubjectId,
} from '../types/study';
import { computeExamDday } from '../utils/storagePersistence';
import {
  buildWrongReviewHtml,
  buildWrongReviewText,
  collectWrongReviewItems,
  copyTextReliable,
  decodeBackupCodeOrJson,
  encodeBackupCode,
  encodeBackupJson,
  getQuestionAnswerText,
  mergePersistedStates,
  summarizePersistedState,
  triggerTextDownload,
} from '../utils/backupCodec';

export type SettingsModalTab = 'general' | 'export' | 'import' | 'review-preview';

interface SettingsBackupModalProps {
  isOpen: boolean;
  initialTab: SettingsModalTab;
  activeSubjectId: SubjectId;
  persistedState: PersistedAppState;
  serverBackupActive: boolean;
  preferences: AppPreferences;
  onUpdatePreferences: (updater: (prev: AppPreferences) => AppPreferences) => void;
  onResetPreferences: () => void;
  onResetActiveSubject: () => void;
  onResetAllProgress: () => void;
  onClose: () => void;
  onApplyImportedState: (nextState: PersistedAppState, modeLabel: string) => void;
}

export const SettingsBackupModal: React.FC<SettingsBackupModalProps> = ({
  isOpen,
  initialTab,
  activeSubjectId,
  persistedState,
  serverBackupActive,
  preferences,
  onUpdatePreferences,
  onResetPreferences,
  onResetActiveSubject,
  onResetAllProgress,
  onClose,
  onApplyImportedState,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsModalTab>(initialTab);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedReviewText, setCopiedReviewText] = useState(false);
  const [importInput, setImportInput] = useState('');
  const [importDoneMessage, setImportDoneMessage] = useState<string | null>(null);
  const [previewScope, setPreviewScope] = useState<SubjectId | 'all'>('all');
  const [confirmResetSubject, setConfirmResetSubject] = useState(false);
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setImportDoneMessage(null);
      setCopiedCode(false);
      setCopiedReviewText(false);
      setConfirmResetSubject(false);
      setConfirmResetAll(false);
      setResetNotice(null);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const currentSummary = useMemo(
    () => summarizePersistedState(persistedState),
    [persistedState]
  );

  const backupCode = useMemo(() => {
    if (!isOpen) return '';
    return encodeBackupCode(persistedState);
  }, [isOpen, persistedState]);

  const parsedImport = useMemo(() => {
    const trimmed = importInput.trim();
    if (!trimmed) return null;
    try {
      return { ok: true as const, data: decodeBackupCodeOrJson(trimmed) };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : '코드를 해석할 수 없습니다.',
      };
    }
  }, [importInput]);

  const reviewItems = useMemo(() => {
    if (!isOpen) return [];
    return collectWrongReviewItems(persistedState, previewScope);
  }, [isOpen, persistedState, previewScope]);

  if (!isOpen) return null;

  const activeSubjectMeta = getSubjectModule(activeSubjectId).meta;
  const dateStamp = new Date().toISOString().slice(0, 10);

  const handleCopyCode = async () => {
    const ok = await copyTextReliable(backupCode);
    if (ok) {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2200);
    }
  };

  const handleDownloadJson = () => {
    const json = encodeBackupJson(persistedState);
    triggerTextDownload(
      `naesin-progress-backup-${dateStamp}.json`,
      json,
      'application/json;charset=utf-8'
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImportInput(reader.result);
        setImportDoneMessage(null);
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleApplyMerge = () => {
    if (!parsedImport || !parsedImport.ok) return;
    const merged = mergePersistedStates(persistedState, parsedImport.data.state);
    onApplyImportedState(merged, '기존 기록과 백업을 병합해 복원했습니다.');
    setImportDoneMessage('기존 기록과 병합하여 복원했습니다.');
  };

  const handleApplyOverwrite = () => {
    if (!parsedImport || !parsedImport.ok) return;
    const next = {
      ...parsedImport.data.state,
      updatedAt: Date.now(),
    };
    onApplyImportedState(next, '백업 데이터로 진행상황을 복원했습니다.');
    setImportDoneMessage('백업 내용으로 복원을 완료했습니다.');
  };

  const handleDownloadHtmlPreview = () => {
    const html = buildWrongReviewHtml(persistedState, previewScope);
    triggerTextDownload(
      `naesin-wrong-review-${dateStamp}.html`,
      html,
      'text/html;charset=utf-8'
    );
  };

  const handleDownloadText = () => {
    const text = buildWrongReviewText(persistedState, previewScope);
    triggerTextDownload(
      `naesin-wrong-review-${dateStamp}.txt`,
      text,
      'text/plain;charset=utf-8'
    );
  };

  const handleCopyReviewText = async () => {
    const text = buildWrongReviewText(persistedState, previewScope);
    const ok = await copyTextReliable(text);
    if (ok) {
      setCopiedReviewText(true);
      setTimeout(() => setCopiedReviewText(false), 2200);
    }
  };

  const handlePrintPreview = () => {
    window.print();
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-backup-modal-title"
        className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 print:hidden"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-xl overflow-hidden">
          {/* Header */}
          <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-[#FAF9F6] dark:bg-slate-950">
            <div className="flex items-center gap-2.5">
              <Settings className="w-5 h-5 text-slate-800 dark:text-slate-200" />
              <div>
                <h2
                  id="settings-backup-modal-title"
                  className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100"
                >
                  설정 및 백업
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  학습 화면·동작 설정과 진행상황 백업·오답정리 내보내기를 관리합니다.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="설정 창 닫기"
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Tab Bar */}
          <div className="px-5 sm:px-6 pt-3 pb-0 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto bg-white dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setActiveTab('general')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'general'
                  ? 'border-slate-900 dark:border-slate-100 text-slate-900 dark:text-white'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              일반 · 학습 설정
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('export')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'export'
                  ? 'border-slate-900 dark:border-slate-100 text-slate-900 dark:text-white'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <FileCode2 className="w-4 h-4" />
              백업 내보내기
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('import')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'import'
                  ? 'border-slate-900 dark:border-slate-100 text-slate-900 dark:text-white'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <FolderUp className="w-4 h-4" />
              불러오기
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('review-preview')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'review-preview'
                  ? 'border-slate-900 dark:border-slate-100 text-slate-900 dark:text-white'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <BookmarkCheck className="w-4 h-4" />
              오답정리 프리뷰 ({currentSummary.totalReviews})
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
            {activeTab === 'general' && (() => {
              const ddayPreview = computeExamDday(preferences.examTitle, preferences.examDate);
              const fontScaleOptions: { id: FontScaleOption; label: string; sub: string }[] = [
                { id: 'sm', label: '작게', sub: '한 화면에 많이' },
                { id: 'md', label: '보통', sub: '기본 크기' },
                { id: 'lg', label: '크게', sub: '편안한 읽기' },
              ];
              const paperToneOptions: { id: PaperToneOption; label: string; swatch: string }[] = [
                { id: 'warm', label: '종이 미색', swatch: '#FAF9F6' },
                { id: 'white', label: '화이트', swatch: '#FFFFFF' },
                { id: 'cream', label: '따뜻한 크림', swatch: '#F3EFE6' },
              ];
              const pageSizes: PracticePageSizeOption[] = [5, 10, 15, 20];

              return (
                <div className="space-y-5">
                  {resetNotice && (
                    <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                      <span>{resetNotice}</span>
                    </div>
                  )}

                  {/* 1. Exam D-Day */}
                  <section className="p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAF9F6]/70 dark:bg-slate-800/40 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">시험 디데이 (D-Day)</h3>
                      </div>
                      {ddayPreview ? (
                        <span className="px-2.5 py-1 rounded-md bg-amber-100 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-700 text-xs font-mono font-bold text-amber-950 dark:text-amber-200 tabular-nums">
                          {ddayPreview.title} {ddayPreview.badgeText}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500 dark:text-slate-400">날짜를 지정하면 상단에 표시됩니다</span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_190px_auto] gap-2.5 items-center">
                      <input
                        type="text"
                        value={preferences.examTitle}
                        maxLength={24}
                        onChange={(e) =>
                          onUpdatePreferences((prev) => ({ ...prev, examTitle: e.target.value }))
                        }
                        placeholder="시험명 (예: 2학기 기말고사)"
                        className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-slate-900 dark:focus:border-slate-400"
                      />
                      <input
                        type="date"
                        value={preferences.examDate}
                        onChange={(e) =>
                          onUpdatePreferences((prev) => ({ ...prev, examDate: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-xs sm:text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-slate-900 dark:focus:border-slate-400"
                      />
                      {preferences.examDate && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdatePreferences((prev) => ({ ...prev, examDate: '' }))
                          }
                          className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
                        >
                          지우기
                        </button>
                      )}
                    </div>
                  </section>

                  {/* 2. Display & Comfort */}
                  <section className="p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">화면 · 가독성</h3>
                      <button
                        type="button"
                        onClick={() => {
                          onResetPreferences();
                          setResetNotice('화면 및 학습 설정을 기본값으로 되돌렸습니다.');
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        설정 기본값 복원
                      </button>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">화면 테마</div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdatePreferences((prev) => ({ ...prev, darkMode: false }))
                          }
                          className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                            !preferences.darkMode
                              ? 'border-slate-900 dark:border-slate-100 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                              : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
                          }`}
                        >
                          <Sun className="w-4 h-4 shrink-0" />
                          <div>
                            <div className="text-xs sm:text-sm font-bold">라이트 모드</div>
                            <div className={`text-[11px] ${!preferences.darkMode ? 'text-slate-300 dark:text-slate-600' : 'text-slate-500 dark:text-slate-400'}`}>
                              밝은 종이 노트 화면
                            </div>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdatePreferences((prev) => ({ ...prev, darkMode: true }))
                          }
                          className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                            preferences.darkMode
                              ? 'border-slate-900 dark:border-slate-100 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                              : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
                          }`}
                        >
                          <Moon className="w-4 h-4 shrink-0" />
                          <div>
                            <div className="text-xs sm:text-sm font-bold">다크 모드</div>
                            <div className={`text-[11px] ${preferences.darkMode ? 'text-slate-300 dark:text-slate-600' : 'text-slate-500 dark:text-slate-400'}`}>
                              어두운 밤 눈 편안 모드
                            </div>
                          </div>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">글자 크기</div>
                      <div className="grid grid-cols-3 gap-2">
                        {fontScaleOptions.map((opt) => {
                          const selected = preferences.fontScale === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                onUpdatePreferences((prev) => ({ ...prev, fontScale: opt.id }))
                              }
                              className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                                selected
                                  ? 'border-slate-900 dark:border-slate-100 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                                  : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
                              }`}
                            >
                              <div className="text-xs sm:text-sm font-bold">{opt.label}</div>
                              <div
                                className={`text-[11px] ${
                                  selected ? 'text-slate-300 dark:text-slate-600' : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {opt.sub}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          배경 톤 (라이트 모드)
                        </div>
                        {preferences.darkMode && (
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            다크 모드에서는 딥 슬레이트가 적용됩니다
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {paperToneOptions.map((opt) => {
                          const selected = preferences.paperTone === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                onUpdatePreferences((prev) => ({ ...prev, paperTone: opt.id }))
                              }
                              className={`flex items-center gap-2.5 p-2.5 rounded-lg border transition-colors cursor-pointer ${
                                selected
                                  ? 'border-slate-900 dark:border-slate-200 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-bold'
                                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                className="w-5 h-5 rounded-full border border-slate-300 dark:border-slate-600 shrink-0"
                                style={{ backgroundColor: opt.swatch }}
                              />
                              <span className="text-xs sm:text-sm">{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer select-none">
                      <div>
                        <div className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                          애니메이션 줄이기
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          화면 전환과 카드 스와이프 효과를 간결하게 줄입니다
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={preferences.reduceMotion}
                        onChange={(e) =>
                          onUpdatePreferences((prev) => ({
                            ...prev,
                            reduceMotion: e.target.checked,
                          }))
                        }
                        className="w-4 h-4 accent-slate-900 dark:accent-emerald-400 cursor-pointer shrink-0"
                      />
                    </label>
                  </section>

                  {/* 3. Study Behavior Defaults */}
                  <section className="p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">학습 기본값</h3>

                    <div className="space-y-3 divide-y divide-slate-100 dark:divide-slate-800">
                      <label className="flex items-center justify-between gap-3 cursor-pointer select-none">
                        <div>
                          <div className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                            앱 시작 시 마지막 학습 과목 바로 열기
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            과목 선택 화면 대신 직전에 보던 과목 화면으로 바로 진입합니다
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={preferences.openLastSubjectOnStart}
                          onChange={(e) =>
                            onUpdatePreferences((prev) => ({
                              ...prev,
                              openLastSubjectOnStart: e.target.checked,
                            }))
                          }
                          className="w-4 h-4 accent-slate-900 dark:accent-emerald-400 cursor-pointer shrink-0"
                        />
                      </label>

                      <label className="flex items-center justify-between gap-3 pt-3 cursor-pointer select-none">
                        <div>
                          <div className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                            개념 노트 열 때 빈칸 가리기 기본 켜기
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            과목 이동 시 핵심 빈칸이 가려진 암기 상태로 시작합니다
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={preferences.defaultHideBlanks}
                          onChange={(e) =>
                            onUpdatePreferences((prev) => ({
                              ...prev,
                              defaultHideBlanks: e.target.checked,
                            }))
                          }
                          className="w-4 h-4 accent-slate-900 dark:accent-emerald-400 cursor-pointer shrink-0"
                        />
                      </label>

                      <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div>
                          <div className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                            실전 문제 페이지당 문항 수
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            한 페이지에 표시할 문제 개수를 조절합니다
                          </div>
                        </div>
                        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0">
                          {pageSizes.map((size) => {
                            const active = preferences.practicePageSize === size;
                            return (
                              <button
                                key={size}
                                type="button"
                                onClick={() =>
                                  onUpdatePreferences((prev) => ({
                                    ...prev,
                                    practicePageSize: size,
                                  }))
                                }
                                className={`px-2.5 py-1.5 text-xs font-mono font-semibold rounded-md transition-colors cursor-pointer tabular-nums ${
                                  active
                                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                }`}
                              >
                                {size}문항
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* 4. Data Management & Reset */}
                  <section className="p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">학습 데이터 관리</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {serverBackupActive
                            ? '프리뷰 서버 + 브라우저 이중 자동 저장이 켜져 있습니다.'
                            : '브라우저 + IndexedDB 이중 자동 저장이 켜져 있습니다.'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveTab('export')}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                        >
                          백업 내보내기
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('import')}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                        >
                          복원하기
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
                        <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          현재 과목 초기화 ({activeSubjectMeta.shortLabel})
                        </div>
                        {!confirmResetSubject ? (
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmResetSubject(true);
                              setConfirmResetAll(false);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-rose-200 dark:border-rose-800/70 bg-rose-50 dark:bg-rose-950/60 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            이 과목 기록 비우기
                          </button>
                        ) : (
                          <div className="flex items-center gap-2 flex-wrap">
                            <button
                              type="button"
                              onClick={() => {
                                onResetActiveSubject();
                                setConfirmResetSubject(false);
                                setResetNotice(
                                  `${activeSubjectMeta.title} 학습 기록을 초기화했습니다.`
                                );
                              }}
                              className="px-3 py-1.5 rounded-md bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
                            >
                              초기화 확인
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmResetSubject(false)}
                              className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                            >
                              취소
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
                        <div className="text-xs font-bold text-slate-900 dark:text-slate-100">전체 과목 데이터 초기화</div>
                        {!confirmResetAll ? (
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmResetAll(true);
                              setConfirmResetSubject(false);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-rose-200 dark:border-rose-800/70 bg-rose-50 dark:bg-rose-950/60 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            모든 기록 초기화
                          </button>
                        ) : (
                          <div className="flex items-center gap-2 flex-wrap">
                            <button
                              type="button"
                              onClick={() => {
                                onResetAllProgress();
                                setConfirmResetAll(false);
                                setResetNotice('모든 과목의 학습 기록을 초기화했습니다.');
                              }}
                              className="px-3 py-1.5 rounded-md bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
                            >
                              전체 삭제 확인
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmResetAll(false)}
                              className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                            >
                              취소
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </section>
                </div>
              );
            })()}

            {activeTab === 'export' && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                    <div className="text-xs text-slate-500 dark:text-slate-400">총 풀이 문항</div>
                    <div className="mt-1 text-lg font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      {currentSummary.totalSolved}문항
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                    <div className="text-xs text-slate-500 dark:text-slate-400">오답노트</div>
                    <div className="mt-1 text-lg font-mono font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                      {currentSummary.totalWrong}문항
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/80">
                    <div className="text-xs text-amber-900 dark:text-amber-300">오답정리 메모</div>
                    <div className="mt-1 text-lg font-mono font-bold text-amber-950 dark:text-amber-100 tabular-nums">
                      {currentSummary.totalReviews}건
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                    <div className="text-xs text-slate-500 dark:text-slate-400">완료 단원</div>
                    <div className="mt-1 text-lg font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {currentSummary.totalCompleted}단원
                    </div>
                  </div>
                </div>

                {currentSummary.subjects.length > 0 && (
                  <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-300">과목별 저장 내역</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {currentSummary.subjects.map((item) => (
                        <div
                          key={item.subjectId}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                        >
                          <span className="font-semibold text-slate-900 dark:text-slate-100">{item.title}</span>
                          <span className="font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                            풀이 {item.solved} · 오답 {item.wrong} · 정리 {item.reviews}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        진행상황 백업 코드 (복사해서 보관하세요)
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        프리뷰가 새로고침되거나 다른 기기·APK로 옮길 때 이 코드만 붙여넣으면 오답정리와 풀이 기록이 모두 복원됩니다.
                      </p>
                    </div>
                  </div>

                  <textarea
                    readOnly
                    value={backupCode}
                    rows={4}
                    onClick={(e) => (e.currentTarget as HTMLTextAreaElement).select()}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-xs font-mono text-slate-800 dark:text-slate-200 leading-relaxed focus:outline-none focus:border-slate-900 dark:focus:border-slate-400 select-all"
                  />

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs sm:text-sm font-semibold hover:bg-slate-800 dark:hover:bg-white transition-colors cursor-pointer"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-700" />
                          백업 코드 복사 완료!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          진행상황 코드 복사
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadJson}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      백업 파일 (.json) 다운로드
                    </button>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'import' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      저장해 둔 코드나 백업 파일(.json) 불러오기
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      NAESIN2:... 백업 코드 또는 .json 파일 내용을 붙여넣으면 아래에서 미리보기를 확인한 뒤 복원할 수 있습니다.
                    </p>
                  </div>
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json,.txt,application/json,text/plain"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    >
                      <FolderUp className="w-4 h-4" />
                      백업 파일 선택
                    </button>
                  </div>
                </div>

                <textarea
                  value={importInput}
                  onChange={(e) => {
                    setImportInput(e.target.value);
                    setImportDoneMessage(null);
                  }}
                  rows={5}
                  placeholder="여기에 NAESIN2:... 백업 코드나 백업 JSON 내용을 붙여넣으세요..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-xs font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-slate-900 dark:focus:border-slate-400"
                />

                {parsedImport && !parsedImport.ok && (
                  <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-800 dark:text-rose-200">
                    {parsedImport.error}
                  </div>
                )}

                {parsedImport && parsedImport.ok && (
                  <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-emerald-950 dark:text-emerald-200">
                        백업 데이터 미리보기 확인됨
                      </span>
                      {parsedImport.data.exportedAt && (
                        <span className="text-[11px] font-mono text-emerald-800 dark:text-emerald-300 tabular-nums">
                          백업 시각:{' '}
                          {new Date(parsedImport.data.exportedAt).toLocaleString('ko-KR')}
                        </span>
                      )}
                    </div>

                    <div className="text-xs font-mono text-emerald-900 dark:text-emerald-200 tabular-nums">
                      총 풀이 {parsedImport.data.summary.totalSolved}문항 · 오답노트{' '}
                      {parsedImport.data.summary.totalWrong}문항 · 오답정리 메모{' '}
                      {parsedImport.data.summary.totalReviews}건 · 완료{' '}
                      {parsedImport.data.summary.totalCompleted}단원
                    </div>

                    {parsedImport.data.summary.subjects.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {parsedImport.data.summary.subjects.map((sub) => (
                          <div
                            key={sub.subjectId}
                            className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200/80 dark:border-emerald-800/70"
                          >
                            <span className="font-semibold text-slate-900 dark:text-slate-100">{sub.title}</span>
                            <span className="font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                              풀이 {sub.solved} · 정리 {sub.reviews}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleApplyMerge}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-white transition-colors cursor-pointer"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        기존 기록과 합치기 (추천)
                      </button>
                      <button
                        type="button"
                        onClick={handleApplyOverwrite}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                      >
                        백업으로 덮어쓰기
                      </button>
                    </div>
                  </div>
                )}

                {importDoneMessage && (
                  <div className="p-3.5 rounded-xl bg-emerald-100/70 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-700 text-xs font-semibold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                    {importDoneMessage}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'review-preview' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setPreviewScope('all')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        previewScope === 'all'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      전체 과목 ({currentSummary.totalReviews}건)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewScope(activeSubjectId)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        previewScope === activeSubjectId
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {activeSubjectMeta.shortLabel}만 보기
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={reviewItems.length === 0}
                      onClick={handleDownloadHtmlPreview}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      프리뷰 HTML (.html) 저장
                    </button>
                    <button
                      type="button"
                      disabled={reviewItems.length === 0}
                      onClick={handlePrintPreview}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      인쇄 / PDF 저장
                    </button>
                    <button
                      type="button"
                      disabled={reviewItems.length === 0}
                      onClick={handleDownloadText}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      텍스트 (.txt)
                    </button>
                    <button
                      type="button"
                      disabled={reviewItems.length === 0}
                      onClick={handleCopyReviewText}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      {copiedReviewText ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                          복사됨
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          전체 복사
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {reviewItems.length === 0 ? (
                  <div className="p-8 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-center space-y-2">
                    <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      저장된 오답정리 메모가 아직 없습니다
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      오답노트에서 [오답정리하기]를 눌러 메모를 저장하면 이곳에서 HTML 프리뷰나 PDF, 텍스트로 언제든 내보내 보관할 수 있습니다.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {reviewItems.map((item, idx) => (
                      <article
                        key={`${item.subjectId}-${item.question.id}`}
                        className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 pb-2 border-b border-slate-200/70 dark:border-slate-700">
                          <span className="font-mono font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                            #{idx + 1} · {item.subjectShortLabel} · {item.question.questionNumberLabel}
                          </span>
                          <span className="tabular-nums">
                            {item.unitLabel} ·{' '}
                            {new Date(item.review.updatedAt).toLocaleDateString('ko-KR')}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-relaxed">
                          {item.question.stem}
                        </div>
                        <div className="p-3 rounded-lg bg-amber-50/90 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 space-y-1">
                          <div className="text-[11px] font-bold text-amber-900 dark:text-amber-300">
                            내 오답정리 메모
                          </div>
                          <p className="text-xs sm:text-sm text-slate-900 dark:text-amber-100 whitespace-pre-wrap leading-relaxed">
                            {item.review.memo}
                          </p>
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          <strong className="text-slate-800 dark:text-slate-100">
                            정답: {getQuestionAnswerText(item.question)}
                          </strong>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span>{item.question.explanation}</span>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Dedicated Printable Sheet for window.print() */}
      {activeTab === 'review-preview' && reviewItems.length > 0 && (
        <div className="hidden print:block p-6 space-y-5 bg-white text-slate-900">
          <div className="border-b border-slate-300 pb-3">
            <h1 className="text-xl font-bold">
              {previewScope === 'all'
                ? '내신 마스터 · 전체 과목 오답정리 노트'
                : `내신 마스터 · ${activeSubjectMeta.title} 오답정리 노트`}
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              총 {reviewItems.length}문항 · 출력 시각: {new Date().toLocaleString('ko-KR')}
            </p>
          </div>
          {reviewItems.map((item, idx) => (
            <article
              key={`print-${item.subjectId}-${item.question.id}`}
              className="border border-slate-300 rounded-lg p-4 space-y-2.5 break-inside-avoid"
            >
              <div className="flex justify-between text-xs text-slate-600 border-b border-slate-200 pb-1.5">
                <span>
                  #{idx + 1} · {item.subjectShortLabel} · {item.unitLabel}
                </span>
                <span>
                  {item.question.questionNumberLabel} · {item.question.difficulty}
                </span>
              </div>
              <h2 className="text-sm font-bold leading-relaxed">{item.question.stem}</h2>
              {item.question.bogiItems && (
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded text-xs space-y-1">
                  {item.question.bogiItems.map((b) => (
                    <div key={b.label}>
                      <strong>{b.label}.</strong> {b.text}
                    </div>
                  ))}
                </div>
              )}
              <div className="p-3 bg-amber-50 border border-amber-200 rounded text-xs space-y-1">
                <div className="font-bold text-amber-950">내 오답정리 메모</div>
                <div className="whitespace-pre-wrap leading-relaxed">{item.review.memo}</div>
              </div>
              <div className="text-xs text-slate-700 leading-relaxed">
                <strong>정답: {getQuestionAnswerText(item.question)}</strong>
                <div className="mt-1">{item.question.explanation}</div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
};
