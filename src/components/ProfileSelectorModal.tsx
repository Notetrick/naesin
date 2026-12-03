import React, { useState } from 'react';
import { Plus, Settings, Trash2, User, X, Check, Sparkles } from 'lucide-react';
import { PersistedAppState, UserProfile } from '../types/study';
import { countProgressTotals } from '../utils/storagePersistence';

interface ProfileSelectorModalProps {
  isOpen: boolean;
  profiles: UserProfile[];
  activeProfileId: string;
  statesByProfileId: Record<string, PersistedAppState>;
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (name: string, avatarColor: string, avatarEmoji: string) => void;
  onUpdateProfile: (profileId: string, name: string, avatarColor: string, avatarEmoji: string) => void;
  onDeleteProfile: (profileId: string) => void;
  onClose: () => void;
}

const AVATAR_COLORS = [
  { id: 'bg-emerald-600', label: '에메랄드', swatch: '#059669' },
  { id: 'bg-blue-600', label: '블루', swatch: '#2563EB' },
  { id: 'bg-purple-600', label: '퍼플', swatch: '#9333EA' },
  { id: 'bg-amber-600', label: '앰버', swatch: '#D97706' },
  { id: 'bg-rose-600', label: '로즈', swatch: '#E11D48' },
  { id: 'bg-indigo-600', label: '인디고', swatch: '#4F46E5' },
];

const EMOJI_OPTIONS = ['🧑‍🎓', '🦊', '🐯', '🐼', '🦁', '🚀', '⭐', '✏️', '📚', '💡', '🏆', '🎯'];

export const ProfileSelectorModal: React.FC<ProfileSelectorModalProps> = ({
  isOpen,
  profiles,
  activeProfileId,
  statesByProfileId,
  onSelectProfile,
  onCreateProfile,
  onUpdateProfile,
  onDeleteProfile,
  onClose,
}) => {
  const [mode, setMode] = useState<'select' | 'manage' | 'create' | 'edit'>('select');
  const [editingProfile, setEditingProfile] = useState<UserProfile | null>(null);

  const [nameInput, setNameInput] = useState('');
  const [selectedColor, setSelectedColor] = useState(AVATAR_COLORS[0].id);
  const [selectedEmoji, setSelectedEmoji] = useState(EMOJI_OPTIONS[0]);

  if (!isOpen) return null;

  const handleStartCreate = () => {
    setNameInput('');
    setSelectedColor(AVATAR_COLORS[profiles.length % AVATAR_COLORS.length].id);
    setSelectedEmoji(EMOJI_OPTIONS[Math.floor(Math.random() * EMOJI_OPTIONS.length)]);
    setMode('create');
  };

  const handleStartEdit = (p: UserProfile) => {
    setEditingProfile(p);
    setNameInput(p.name);
    setSelectedColor(p.avatarColor || AVATAR_COLORS[0].id);
    setSelectedEmoji(p.avatarEmoji || '🧑‍🎓');
    setMode('edit');
  };

  const handleSaveCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    onCreateProfile(trimmed, selectedColor, selectedEmoji);
    setMode('select');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProfile) return;
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    onUpdateProfile(editingProfile.id, trimmed, selectedColor, selectedEmoji);
    setEditingProfile(null);
    setMode('manage');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 print:hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget && mode === 'select') onClose();
      }}
    >
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-8 text-white shadow-2xl relative">
        {mode === 'select' && (
          <>
            <div className="text-center space-y-2">
              <h2 id="profile-modal-title" className="text-2xl sm:text-3xl font-bold tracking-tight">
                누가 학습하고 있나요?
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                프로필별로 문제 풀이 기록, 오답노트, 개념 진도가 독립적으로 저장됩니다.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 py-4">
              {profiles.map((p) => {
                const pState = statesByProfileId[p.id];
                const totals = pState ? countProgressTotals(pState) : { totalScore: 0, solved: 0, reviews: 0 };
                const isCurrent = p.id === activeProfileId;

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectProfile(p.id);
                      onClose();
                    }}
                    className="group flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 hover:border-emerald-500/60 transition-all cursor-pointer relative"
                  >
                    {isCurrent && (
                      <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-emerald-600 text-[10px] font-bold text-white">
                        사용 중
                      </span>
                    )}
                    <div
                      className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl ${p.avatarColor || 'bg-emerald-600'} flex items-center justify-center text-3xl sm:text-4xl shadow-md group-hover:scale-105 transition-transform`}
                    >
                      {p.avatarEmoji || '🧑‍🎓'}
                    </div>
                    <div className="text-center w-full">
                      <div className="text-sm sm:text-base font-bold truncate text-slate-100 group-hover:text-emerald-400 transition-colors">
                        {p.name}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 mt-0.5 tabular-nums">
                        풀이 {totals.solved}문항 · 정리 {totals.reviews}건
                      </div>
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleStartCreate}
                className="group flex flex-col items-center justify-center gap-3 p-4 rounded-xl bg-slate-800/30 hover:bg-slate-800/80 border border-dashed border-slate-700 hover:border-slate-500 transition-all cursor-pointer min-h-[140px]"
              >
                <div className="w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 group-hover:text-white group-hover:scale-105 transition-all">
                  <Plus className="w-6 h-6" />
                </div>
                <div className="text-xs font-semibold text-slate-400 group-hover:text-slate-200">
                  프로필 추가
                </div>
              </button>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setMode('manage')}
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <Settings className="w-4 h-4" />
                프로필 관리 및 편집
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition-colors cursor-pointer"
              >
                닫기
              </button>
            </div>
          </>
        )}

        {mode === 'manage' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">프로필 관리</h3>
                <p className="text-xs text-slate-400">프로필 정보를 수정하거나 삭제할 수 있습니다.</p>
              </div>
              <button
                type="button"
                onClick={() => setMode('select')}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                돌아가기
              </button>
            </div>

            <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
              {profiles.map((p) => {
                const isCurrent = p.id === activeProfileId;
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-800/80 border border-slate-700"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-12 h-12 rounded-xl ${p.avatarColor || 'bg-emerald-600'} flex items-center justify-center text-xl shrink-0`}
                      >
                        {p.avatarEmoji || '🧑‍🎓'}
                      </div>
                      <div>
                        <div className="text-sm font-bold flex items-center gap-2">
                          <span>{p.name}</span>
                          {isCurrent && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-600/80 text-[10px] font-semibold text-white">
                              현재 프로필
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400 font-mono mt-0.5">
                          생성일: {new Date(p.createdAt).toLocaleDateString('ko-KR')}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(p)}
                        className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-semibold text-slate-200 cursor-pointer"
                      >
                        수정
                      </button>
                      {profiles.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteProfile(p.id)}
                          className="px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-xs font-semibold text-rose-200 cursor-pointer"
                        >
                          삭제
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setMode('select')}
                className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-xs font-semibold text-white cursor-pointer"
              >
                완료
              </button>
            </div>
          </div>
        )}

        {(mode === 'create' || mode === 'edit') && (
          <form
            onSubmit={mode === 'create' ? handleSaveCreate : handleSaveEdit}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">
                {mode === 'create' ? '새 프로필 만들기' : '프로필 정보 수정'}
              </h3>
              <button
                type="button"
                onClick={() => setMode(mode === 'create' ? 'select' : 'manage')}
                className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex justify-center py-2">
              <div
                className={`w-24 h-24 rounded-2xl ${selectedColor} flex items-center justify-center text-4xl shadow-lg`}
              >
                {selectedEmoji}
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">프로필 이름</label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  maxLength={16}
                  required
                  placeholder="이름 또는 별명을 입력하세요"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white placeholder:text-slate-500 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">아바타 아이콘 (이모지)</label>
                <div className="grid grid-cols-6 gap-2">
                  {EMOJI_OPTIONS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setSelectedEmoji(em)}
                      className={`h-10 rounded-lg text-xl flex items-center justify-center border transition-colors cursor-pointer ${
                        selectedEmoji === em
                          ? 'border-emerald-500 bg-slate-800 scale-105'
                          : 'border-slate-800 bg-slate-800/40 hover:bg-slate-800'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">배경 테마 색상</label>
                <div className="flex items-center gap-3">
                  {AVATAR_COLORS.map((col) => (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => setSelectedColor(col.id)}
                      className={`w-9 h-9 rounded-xl ${col.id} flex items-center justify-center transition-transform cursor-pointer ${
                        selectedColor === col.id ? 'ring-2 ring-white scale-110' : 'opacity-80 hover:opacity-100'
                      }`}
                    >
                      {selectedColor === col.id && <Check className="w-4 h-4 text-white" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setMode(mode === 'create' ? 'select' : 'manage')}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
              >
                {mode === 'create' ? '프로필 생성' : '저장하기'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
