import React from 'react';
import { ArrowRight, FolderOpen, LayoutGrid } from 'lucide-react';
import { SubjectId, SubjectMeta } from '../types/study';

interface EmptySubjectStateProps {
  subjectMeta: SubjectMeta;
  onOpenHub: () => void;
  onSwitchSubject: (subjectId: SubjectId) => void;
}

export const EmptySubjectState: React.FC<EmptySubjectStateProps> = ({
  subjectMeta,
  onOpenHub,
  onSwitchSubject,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 sm:p-12 text-center space-y-6">
      <div className="mx-auto w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300">
        <FolderOpen className="w-6 h-6" />
      </div>

      <div className="space-y-2 max-w-lg mx-auto">
        <div className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
          {subjectMeta.shortLabel} · 모듈 연결 완료
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
          {subjectMeta.title} 학습 자료를 기다리고 있어요
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          아직 이 과목에 업로드된 프린트나 시험 범위 자료가 없습니다. 해당 과목의 프린트 PDF나 내용을 주시면 바로 이 모듈에 단원별 개념 노트, 암기 빈칸, 내신 실전 문제가 채워집니다.
        </p>
      </div>

      <div className="max-w-md mx-auto p-4 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-left text-xs space-y-1.5">
        <div className="font-bold text-slate-800 dark:text-slate-200">독립 과목 데이터 경로</div>
        <div className="font-mono text-slate-600 dark:text-slate-300">{subjectMeta.modulePathHint}/index.ts</div>
        <div className="text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
          과목마다 파일과 학습 진도 저장소가 완전히 분리되어 있어 다른 과목 데이터와 섞이지 않습니다.
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={onOpenHub}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <LayoutGrid className="w-4 h-4" />
          과목 선택 화면으로
        </button>
        <button
          type="button"
          onClick={() => onSwitchSubject('science-c')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-xs sm:text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors cursor-pointer"
        >
          통합과학2 C (250문항) 바로 학습하기
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
