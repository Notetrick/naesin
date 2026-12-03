import { ALL_SUBJECT_LIST, getSubjectModule } from '../data/subjects/registry';
import {
  ExamQuestion,
  PersistedAppState,
  StudyProgress,
  SubjectId,
  WrongReviewEntry,
} from '../types/study';
import {
  countProgressTotals,
  createEmptyProgress,
  normalizePersistedState,
} from './storagePersistence';

const BACKUP_PREFIX = 'NAESIN2:';

export interface SubjectBackupSummaryItem {
  subjectId: SubjectId;
  shortLabel: string;
  title: string;
  solved: number;
  wrong: number;
  reviews: number;
  completed: number;
}

export interface BackupPreviewSummary {
  totalSolved: number;
  totalWrong: number;
  totalReviews: number;
  totalCompleted: number;
  subjects: SubjectBackupSummaryItem[];
}

export interface WrongReviewPreviewItem {
  subjectId: SubjectId;
  subjectShortLabel: string;
  subjectTitle: string;
  unitLabel: string;
  question: ExamQuestion;
  review: WrongReviewEntry;
}

function encodeBase64Utf8(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function decodeBase64Utf8(base64: string): string {
  const clean = base64.replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function compactStateForExport(state: PersistedAppState): Partial<PersistedAppState> {
  const compactProgress: Partial<Record<SubjectId, StudyProgress>> = {};
  for (const mod of ALL_SUBJECT_LIST) {
    const id = mod.meta.id;
    const p = state.progressBySubject[id];
    if (!p) continue;
    const hasData =
      p.revealedBlankIds.length > 0 ||
      p.masteredBlankIds.length > 0 ||
      p.completedUnitIds.length > 0 ||
      Object.keys(p.solvedQuestions).length > 0 ||
      p.wrongQuestionIds.length > 0 ||
      Object.keys(p.wrongReviews ?? {}).length > 0 ||
      Object.keys(p.oxAnswered).length > 0 ||
      (p.historyFlowProgress?.unlockedNodeIds?.length ?? 0) > 0 ||
      (p.hanmunCardProgress?.knownCardIds?.length ?? 0) > 0 ||
      (p.hanmunCardProgress?.unknownCardIds?.length ?? 0) > 0;
    if (hasData) {
      compactProgress[id] = p;
    }
  }

  return {
    activeSubjectId: state.activeSubjectId,
    activeUnitBySubject: state.activeUnitBySubject,
    progressBySubject: compactProgress as Record<SubjectId, StudyProgress>,
    practiceViewBySubject: state.practiceViewBySubject,
    updatedAt: state.updatedAt ?? Date.now(),
  };
}

export function encodeBackupCode(state: PersistedAppState): string {
  const payload = {
    v: 2,
    exportedAt: new Date().toISOString(),
    state: compactStateForExport(state),
  };
  return `${BACKUP_PREFIX}${encodeBase64Utf8(JSON.stringify(payload))}`;
}

export function encodeBackupJson(state: PersistedAppState): string {
  return JSON.stringify(
    {
      version: 2,
      app: 'naesin-master',
      exportedAt: new Date().toISOString(),
      state: compactStateForExport(state),
    },
    null,
    2
  );
}

export function summarizePersistedState(state: PersistedAppState): BackupPreviewSummary {
  const totals = countProgressTotals(state);
  const subjects: SubjectBackupSummaryItem[] = [];

  for (const mod of ALL_SUBJECT_LIST) {
    const p = state.progressBySubject[mod.meta.id];
    if (!p) continue;
    const solved = Object.keys(p.solvedQuestions ?? {}).length;
    const wrong = (p.wrongQuestionIds ?? []).length;
    const reviews = Object.keys(p.wrongReviews ?? {}).length;
    const completed = (p.completedUnitIds ?? []).length;
    if (solved > 0 || wrong > 0 || reviews > 0 || completed > 0) {
      subjects.push({
        subjectId: mod.meta.id,
        shortLabel: mod.meta.shortLabel,
        title: mod.meta.title,
        solved,
        wrong,
        reviews,
        completed,
      });
    }
  }

  return {
    totalSolved: totals.solved,
    totalWrong: totals.wrong,
    totalReviews: totals.reviews,
    totalCompleted: totals.completed,
    subjects,
  };
}

export function decodeBackupCodeOrJson(rawInput: string): {
  state: PersistedAppState;
  exportedAt?: string;
  summary: BackupPreviewSummary;
} {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error('백업 코드나 JSON 내용을 입력해 주세요.');
  }

  let jsonText = trimmed;
  if (trimmed.startsWith(BACKUP_PREFIX)) {
    try {
      jsonText = decodeBase64Utf8(trimmed.slice(BACKUP_PREFIX.length));
    } catch {
      throw new Error('백업 코드 형식이 손상되었거나 올바르지 않습니다.');
    }
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('올바른 백업 코드(NAESIN2:...) 또는 JSON 형식이 아닙니다.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('백업 데이터를 해석할 수 없습니다.');
  }

  const obj = parsed as Record<string, unknown>;
  let exportedAt: string | undefined;
  let candidateState: unknown = obj;

  if (typeof obj.exportedAt === 'string') {
    exportedAt = obj.exportedAt;
  }

  if ('state' in obj && obj.state && typeof obj.state === 'object') {
    candidateState = obj.state;
  } else if (
    !('progressBySubject' in obj) &&
    ('solvedQuestions' in obj || 'wrongReviews' in obj || 'wrongQuestionIds' in obj)
  ) {
    // Support legacy single-subject StudyProgress export
    candidateState = {
      activeSubjectId: 'science-c',
      progressBySubject: { 'science-c': obj },
    };
  }

  if (
    !candidateState ||
    typeof candidateState !== 'object' ||
    !('progressBySubject' in candidateState)
  ) {
    throw new Error('학습 진행상황(progressBySubject) 데이터가 포함되어 있지 않습니다.');
  }

  const normalized = normalizePersistedState(candidateState);
  return {
    state: normalized,
    exportedAt,
    summary: summarizePersistedState(normalized),
  };
}

function mergeSingleProgress(base: StudyProgress, inc: StudyProgress): StudyProgress {
  const unique = <T,>(a: T[], b: T[]) => Array.from(new Set([...a, ...b]));

  const mergedReviews: Record<string, WrongReviewEntry> = {
    ...(base.wrongReviews ?? {}),
  };
  for (const [qId, entry] of Object.entries(inc.wrongReviews ?? {})) {
    const existing = mergedReviews[qId];
    if (!existing || entry.updatedAt >= existing.updatedAt) {
      mergedReviews[qId] = entry;
    }
  }

  return {
    revealedBlankIds: unique(base.revealedBlankIds ?? [], inc.revealedBlankIds ?? []),
    masteredBlankIds: unique(base.masteredBlankIds ?? [], inc.masteredBlankIds ?? []),
    completedUnitIds: unique(base.completedUnitIds ?? [], inc.completedUnitIds ?? []),
    solvedQuestions: { ...(base.solvedQuestions ?? {}), ...(inc.solvedQuestions ?? {}) },
    wrongQuestionIds: unique(base.wrongQuestionIds ?? [], inc.wrongQuestionIds ?? []),
    wrongReviews: mergedReviews,
    oxAnswered: { ...(base.oxAnswered ?? {}), ...(inc.oxAnswered ?? {}) },
    historyFlowProgress: {
      unlockedNodeIds: unique(
        base.historyFlowProgress?.unlockedNodeIds ?? [],
        inc.historyFlowProgress?.unlockedNodeIds ?? []
      ),
      cleanFirstTryIds: unique(
        base.historyFlowProgress?.cleanFirstTryIds ?? [],
        inc.historyFlowProgress?.cleanFirstTryIds ?? []
      ),
      selectedNodeId:
        base.historyFlowProgress?.selectedNodeId ?? inc.historyFlowProgress?.selectedNodeId,
    },
    hanmunCardProgress: (() => {
      const knownCardIds = unique(
        base.hanmunCardProgress?.knownCardIds ?? [],
        inc.hanmunCardProgress?.knownCardIds ?? []
      );
      const knownSet = new Set(knownCardIds);
      const unknownCardIds = unique(
        base.hanmunCardProgress?.unknownCardIds ?? [],
        inc.hanmunCardProgress?.unknownCardIds ?? []
      ).filter((id) => !knownSet.has(id));
      const bestMatchSecondsByDeck: Record<string, number> = {
        ...(base.hanmunCardProgress?.bestMatchSecondsByDeck ?? {}),
      };
      for (const [deckId, sec] of Object.entries(
        inc.hanmunCardProgress?.bestMatchSecondsByDeck ?? {}
      )) {
        if (
          typeof sec === 'number' &&
          (bestMatchSecondsByDeck[deckId] === undefined || sec < bestMatchSecondsByDeck[deckId])
        ) {
          bestMatchSecondsByDeck[deckId] = sec;
        }
      }
      return {
        knownCardIds,
        unknownCardIds,
        selectedDeckId:
          base.hanmunCardProgress?.selectedDeckId ?? inc.hanmunCardProgress?.selectedDeckId,
        bestMatchSecondsByDeck,
      };
    })(),
  };
}

export function mergePersistedStates(
  current: PersistedAppState,
  incoming: PersistedAppState
): PersistedAppState {
  const mergedProgress = {} as Record<SubjectId, StudyProgress>;
  for (const mod of ALL_SUBJECT_LIST) {
    const id = mod.meta.id;
    mergedProgress[id] = mergeSingleProgress(
      current.progressBySubject[id] ?? createEmptyProgress(),
      incoming.progressBySubject[id] ?? createEmptyProgress()
    );
  }

  return normalizePersistedState({
    activeSubjectId: current.activeSubjectId ?? incoming.activeSubjectId,
    activeUnitBySubject: {
      ...(incoming.activeUnitBySubject ?? {}),
      ...(current.activeUnitBySubject ?? {}),
    },
    progressBySubject: mergedProgress,
    practiceViewBySubject: {
      ...(incoming.practiceViewBySubject ?? {}),
      ...(current.practiceViewBySubject ?? {}),
    },
    updatedAt: Date.now(),
  });
}

export function collectWrongReviewItems(
  state: PersistedAppState,
  subjectFilter: SubjectId | 'all'
): WrongReviewPreviewItem[] {
  const items: WrongReviewPreviewItem[] = [];
  const targetSubjects =
    subjectFilter === 'all'
      ? ALL_SUBJECT_LIST
      : [getSubjectModule(subjectFilter)];

  for (const mod of targetSubjects) {
    const reviews = state.progressBySubject[mod.meta.id]?.wrongReviews ?? {};
    const unitMap = new Map(mod.units.map((u) => [u.id, `${u.chapterCode} · ${u.title}`]));
    for (const q of mod.questions) {
      const review = reviews[q.id];
      if (!review) continue;
      items.push({
        subjectId: mod.meta.id,
        subjectShortLabel: mod.meta.shortLabel,
        subjectTitle: mod.meta.title,
        unitLabel: unitMap.get(q.unitId) ?? `${q.unitId}단원`,
        question: q,
        review,
      });
    }
  }

  items.sort((a, b) => b.review.updatedAt.localeCompare(a.review.updatedAt));
  return items;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function getQuestionAnswerText(q: ExamQuestion): string {
  if (q.type === 'multiple-choice' && q.options && q.correctOptionIndex !== undefined) {
    const circle = ['①', '②', '③', '④', '⑤'][q.correctOptionIndex] ?? `${q.correctOptionIndex + 1}.`;
    return `${circle} ${q.options[q.correctOptionIndex] ?? ''}`;
  }
  return q.modelAnswer ?? '';
}

export function buildWrongReviewHtml(
  state: PersistedAppState,
  subjectFilter: SubjectId | 'all'
): string {
  const items = collectWrongReviewItems(state, subjectFilter);
  const nowStr = new Date().toLocaleString('ko-KR');
  const titleText =
    subjectFilter === 'all'
      ? '내신 마스터 · 전체 과목 오답정리 노트'
      : `내신 마스터 · ${getSubjectModule(subjectFilter).meta.title} 오답정리 노트`;

  const cardsHtml = items
    .map((item, idx) => {
      const { question: q, review } = item;
      const bogiHtml = q.bogiItems
        ? `<div class="bogi"><div class="bogi-title">&lt;보 기&gt;</div>${q.bogiItems
            .map((b) => `<div><strong>${escapeHtml(b.label)}.</strong> ${escapeHtml(b.text)}</div>`)
            .join('')}</div>`
        : '';
      const optionsHtml =
        q.type === 'multiple-choice' && q.options
          ? `<ul class="options">${q.options
              .map((opt, oIdx) => {
                const circle = ['①', '②', '③', '④', '⑤'][oIdx] ?? `${oIdx + 1}.`;
                const isAns = q.correctOptionIndex === oIdx;
                return `<li class="${isAns ? 'ans' : ''}">${circle} ${escapeHtml(opt)}</li>`;
              })
              .join('')}</ul>`
          : '';
      const answerText = getQuestionAnswerText(q);
      const dateStr = new Date(review.updatedAt).toLocaleDateString('ko-KR');

      return `
      <article class="card">
        <div class="meta">
          <span>#${idx + 1} · ${escapeHtml(item.subjectShortLabel)} · ${escapeHtml(item.unitLabel)}</span>
          <span>${escapeHtml(q.questionNumberLabel)} · ${escapeHtml(q.difficulty)}${
            q.conceptTag ? ` · ${escapeHtml(q.conceptTag)}` : ''
          }</span>
        </div>
        <h2>${escapeHtml(q.stem)}</h2>
        ${bogiHtml}
        ${optionsHtml}
        <div class="memo-box">
          <div class="memo-head">내 오답정리 메모 (${escapeHtml(dateStr)})</div>
          <div class="memo-body">${escapeHtml(review.memo).replace(/\n/g, '<br/>')}</div>
        </div>
        <div class="expl-box">
          <div class="expl-head">정답 및 해설 · ${escapeHtml(answerText)}</div>
          <div class="expl-body">${escapeHtml(q.explanation)}</div>
        </div>
      </article>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(titleText)}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Noto Sans KR", sans-serif; background: #FAF9F6; color: #0F172A; margin: 0; padding: 28px 16px; line-height: 1.65; }
  .wrap { max-width: 860px; margin: 0 auto; }
  header { background: #fff; border: 1px solid #E2E8F0; border-radius: 12px; padding: 20px 24px; margin-bottom: 20px; }
  h1 { margin: 0 0 6px; font-size: 20px; }
  .sub { font-size: 13px; color: #475569; }
  .card { background: #fff; border: 1px solid #CBD5E1; border-radius: 12px; padding: 20px 22px; margin-bottom: 16px; break-inside: avoid; }
  .meta { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; font-size: 12px; color: #64748B; border-bottom: 1px solid #F1F5F9; padding-bottom: 8px; margin-bottom: 12px; }
  h2 { font-size: 15px; margin: 0 0 12px; line-height: 1.6; }
  .bogi { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px 14px; font-size: 13px; margin-bottom: 12px; }
  .bogi-title { text-align: center; font-weight: 700; font-size: 12px; color: #475569; margin-bottom: 6px; }
  .options { list-style: none; padding: 0; margin: 0 0 14px; font-size: 13.5px; }
  .options li { padding: 6px 10px; border-radius: 6px; margin-bottom: 4px; background: #F8FAFC; }
  .options li.ans { background: #ECFDF5; border: 1px solid #A7F3D0; font-weight: 600; color: #065F46; }
  .memo-box { background: #FFFBEB; border: 1px solid #FDE68A; border-radius: 8px; padding: 12px 14px; margin-bottom: 10px; }
  .memo-head { font-size: 12px; font-weight: 700; color: #78350F; margin-bottom: 4px; }
  .memo-body { font-size: 13.5px; color: #0F172A; }
  .expl-box { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px 14px; }
  .expl-head { font-size: 12px; font-weight: 700; color: #1E293B; margin-bottom: 4px; }
  .expl-body { font-size: 13px; color: #334155; }
  @media print { body { background: #fff; padding: 0; } .card { border-color: #CBD5E1; } }
</style>
</head>
<body>
  <div class="wrap">
    <header>
      <h1>${escapeHtml(titleText)}</h1>
      <div class="sub">총 ${items.length}문항 · 저장 시각: ${escapeHtml(nowStr)}</div>
    </header>
    ${cardsHtml || '<p>저장된 오답정리 메모가 없습니다.</p>'}
  </div>
</body>
</html>`;
}

export function buildWrongReviewText(
  state: PersistedAppState,
  subjectFilter: SubjectId | 'all'
): string {
  const items = collectWrongReviewItems(state, subjectFilter);
  if (items.length === 0) {
    return '저장된 오답정리 메모가 없습니다.';
  }

  const header =
    subjectFilter === 'all'
      ? `[내신 마스터 전체 오답정리 노트 · ${items.length}문항]`
      : `[${getSubjectModule(subjectFilter).meta.title} 오답정리 노트 · ${items.length}문항]`;

  const blocks = items.map((item, idx) => {
    const { question: q, review } = item;
    const lines = [
      `========================================`,
      `${idx + 1}. [${item.subjectShortLabel}] ${item.unitLabel} | ${q.questionNumberLabel} (${q.difficulty})`,
      `문제: ${q.stem}`,
    ];
    if (q.bogiItems?.length) {
      lines.push(`<보기>`);
      q.bogiItems.forEach((b) => lines.push(`  ${b.label}. ${b.text}`));
    }
    if (q.type === 'multiple-choice' && q.options) {
      q.options.forEach((opt, oIdx) => {
        const circle = ['①', '②', '③', '④', '⑤'][oIdx] ?? `${oIdx + 1}.`;
        lines.push(`  ${circle} ${opt}`);
      });
    }
    lines.push(`내 오답정리 메모 (${new Date(review.updatedAt).toLocaleDateString('ko-KR')}):`);
    lines.push(review.memo);
    lines.push(`정답: ${getQuestionAnswerText(q)}`);
    lines.push(`해설: ${q.explanation}`);
    return lines.join('\n');
  });

  return `${header}\n생성 시각: ${new Date().toLocaleString('ko-KR')}\n\n${blocks.join('\n\n')}`;
}

export async function copyTextReliable(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

export function triggerTextDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
