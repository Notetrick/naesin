import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BarChart3,
  BookmarkCheck,
  CheckCircle2,
  FileText,
  FolderUp,
  Layers,
  ListChecks,
  NotebookPen,
  Pencil,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  CurriculumUnit,
  ExamQuestion,
  PracticeScrollAnchor,
  PracticeViewState,
  QuestionDifficulty,
  StudyProgress,
  SubjectMeta,
  UnitId,
} from '../types/study';

interface ExamPracticeViewProps {
  mode: 'practice' | 'wrong-notes' | 'wrong-review';
  subjectMeta: SubjectMeta;
  units: CurriculumUnit[];
  questions: ExamQuestion[];
  activeUnitId: UnitId;
  practiceState: PracticeViewState;
  onUpdatePracticeState: (updater: (prev: PracticeViewState) => PracticeViewState) => void;
  savedScrollAnchor?: PracticeScrollAnchor;
  onClearScrollAnchor?: () => void;
  progress: StudyProgress;
  onRecordAnswer: (
    questionId: string,
    isCorrect: boolean,
    selectedIndex?: number,
    essayText?: string,
    earnedScore?: number
  ) => void;
  onClearWrongQuestion: (questionId: string) => void;
  onSaveWrongReview: (questionId: string, memo: string) => void;
  onDeleteWrongReview: (questionId: string) => void;
  onOpenWrongNotesTab: () => void;
  onOpenWrongReviewTab: () => void;
  onReturnToConcepts: () => void;
  onOpenReviewPreview?: () => void;
  onOpenImportBackup?: () => void;
  pageSize?: number;
}

const QuestionDiagram: React.FC<{ diagramId: ExamQuestion['diagramId'] }> = ({
  diagramId,
}) => {
  if (!diagramId) return null;

  if (diagramId === 'pyramid-calc') {
    return (
      <div className="my-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-col items-center">
        <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-3">
          [자료] 영양 단계 A~D의 에너지양 (단위: 상대값)
        </div>
        <div className="w-full max-w-sm space-y-1.5 flex flex-col items-center">
          <div className="w-[28%] py-1.5 px-2 bg-slate-800 dark:bg-slate-950 text-white text-xs font-mono font-semibold rounded text-center tabular-nums">
            D: 30
          </div>
          <div className="w-[46%] py-1.5 px-2 bg-slate-600 dark:bg-slate-700 text-white text-xs font-mono font-semibold rounded text-center tabular-nums">
            C: 150
          </div>
          <div className="w-[68%] py-1.5 px-2 bg-slate-300 dark:bg-slate-600 text-slate-900 dark:text-slate-100 text-xs font-mono font-semibold rounded text-center tabular-nums">
            B: 1,000
          </div>
          <div className="w-[92%] py-2 px-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-100 text-xs font-mono font-bold rounded text-center tabular-nums">
            A: 10,000
          </div>
        </div>
      </div>
    );
  }

  if (diagramId === 'lynx-hare-graph') {
    return (
      <div className="my-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
        <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
          [자료] 눈신토끼와 스라소니의 개체수 변동 (1850~1930년)
        </div>
        <svg viewBox="0 0 460 150" className="w-full max-w-md mx-auto h-auto">
          <line x1="40" y1="15" x2="40" y2="125" className="stroke-slate-700 dark:stroke-slate-400" strokeWidth="1.2" />
          <line x1="420" y1="15" x2="420" y2="125" className="stroke-slate-700 dark:stroke-slate-400" strokeWidth="1.2" />
          <line x1="40" y1="125" x2="420" y2="125" className="stroke-slate-700 dark:stroke-slate-400" strokeWidth="1.2" />
          <text x="6" y="22" fontSize="9" className="fill-emerald-600 dark:fill-emerald-400" fontWeight="700">160</text>
          <text x="12" y="75" fontSize="9" className="fill-emerald-600 dark:fill-emerald-400">80</text>
          <text x="20" y="125" fontSize="9" className="fill-emerald-600 dark:fill-emerald-400">0</text>
          <text x="425" y="22" fontSize="9" className="fill-amber-600 dark:fill-amber-400" fontWeight="700">12</text>
          <text x="425" y="75" fontSize="9" className="fill-amber-600 dark:fill-amber-400">6</text>
          <text x="425" y="125" fontSize="9" className="fill-amber-600 dark:fill-amber-400">0</text>
          <polyline
            fill="none"
            className="stroke-emerald-600 dark:stroke-emerald-400"
            strokeWidth="2"
            points="45,95 75,45 105,110 140,35 170,105 205,28 240,108 280,40 315,105 355,48 395,98"
          />
          <polyline
            fill="none"
            className="stroke-amber-600 dark:stroke-amber-400"
            strokeWidth="2"
            strokeDasharray="5 3"
            points="55,105 88,52 122,112 156,42 190,108 222,36 258,110 296,46 334,108 372,54 410,100"
          />
          <text x="45" y="140" fontSize="9" className="fill-slate-600 dark:fill-slate-400">1850</text>
          <text x="220" y="140" fontSize="9" className="fill-slate-600 dark:fill-slate-400">1890</text>
          <text x="390" y="140" fontSize="9" className="fill-slate-600 dark:fill-slate-400">1930(년)</text>
        </svg>
        <div className="text-[11px] text-slate-600 dark:text-slate-400 text-center mt-1">
          ── 실선: 눈신토끼(×1000마리, 좌측 축) · - - 점선: 스라소니(×1000마리, 우측 축)
        </div>
      </div>
    );
  }

  if (diagramId === 'well-plate-test') {
    return (
      <div className="my-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
        <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-3 text-center">
          [자료] 감염병 진단 실험 웰 플레이트 결과
        </div>
        <div className="max-w-xs mx-auto grid grid-cols-2 gap-3 text-center">
          {[
            { id: 'A', label: '음성 표준 시료', result: '색 변화 없음', red: false },
            { id: 'B', label: '양성 표준 시료', result: '붉게 변함', red: true },
            { id: 'C', label: '사람 ㉠ 시료', result: '붉게 변함', red: true },
            { id: 'D', label: '사람 ㉡ 시료', result: '색 변화 없음', red: false },
          ].map((w) => (
            <div key={w.id} className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex flex-col items-center">
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">홈 {w.id}</span>
              <div
                className={`my-1.5 w-10 h-10 rounded-full border-2 ${
                  w.red ? 'bg-rose-500 border-rose-700 dark:border-rose-400' : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600'
                }`}
              />
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">{w.label}</span>
              <span className={`text-[11px] font-medium ${w.red ? 'text-rose-700 dark:text-rose-400' : 'text-slate-600 dark:text-slate-400'}`}>
                ({w.result})
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (diagramId === 'pcr-vs-antigen') {
    return (
      <div className="my-4 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
              <th className="py-2 px-3">진단법</th>
              <th className="py-2 px-3">검출 대상</th>
              <th className="py-2 px-3">민감도 / 특징</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700 text-slate-700 dark:text-slate-300">
            <tr>
              <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100">신속항원검사</td>
              <td className="py-2 px-3">바이러스 단백질</td>
              <td className="py-2 px-3">간편·시간/비용 적음 (소량 시 미검출 가능)</td>
            </tr>
            <tr>
              <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100">유전자증폭검사</td>
              <td className="py-2 px-3">특정 유전자(핵산)</td>
              <td className="py-2 px-3">조기·정밀 최종 진단 (시간/비용 많이 듦)</td>
            </tr>
            <tr>
              <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100">나노바이오센서</td>
              <td className="py-2 px-3">효소·항체 + 나노기술</td>
              <td className="py-2 px-3">아주 적은 양의 병원체도 검출</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (diagramId === 'neutral-ions-graph') {
    return (
      <div className="my-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
        <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
          [자료] 일정량의 묽은 염산(HCl, 2N)에 NaOH 수용액을 넣을 때의 이온 수 변화
        </div>
        <svg viewBox="0 0 400 165" className="w-full max-w-md mx-auto h-auto">
          <line x1="40" y1="15" x2="40" y2="140" className="stroke-slate-700 dark:stroke-slate-400" strokeWidth="1.2" />
          <line x1="40" y1="140" x2="375" y2="140" className="stroke-slate-700 dark:stroke-slate-400" strokeWidth="1.2" />
          <line x1="195" y1="20" x2="195" y2="140" className="stroke-slate-400 dark:stroke-slate-500" strokeDasharray="3 3" />
          <text x="180" y="155" fontSize="9" fontWeight="700" className="fill-slate-900 dark:fill-slate-100">중화점(2N)</text>
          <text x="10" y="68" fontSize="9" className="fill-slate-600 dark:fill-slate-300">2N</text>
          <line x1="40" y1="65" x2="355" y2="65" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2" />
          <text x="358" y="68" fontSize="9" fontWeight="700" className="fill-sky-600 dark:fill-sky-400">Cl⁻</text>
          <line x1="40" y1="140" x2="355" y2="25" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2" />
          <text x="358" y="28" fontSize="9" fontWeight="700" className="fill-emerald-600 dark:fill-emerald-400">Na⁺</text>
          <polyline points="40,65 195,140 355,140" fill="none" className="stroke-red-600 dark:stroke-rose-400" strokeWidth="2" />
          <text x="90" y="85" fontSize="9" fontWeight="700" className="fill-red-600 dark:fill-rose-400">H⁺</text>
          <polyline points="40,140 195,140 355,65" fill="none" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" strokeDasharray="4 3" />
          <text x="305" y="102" fontSize="9" fontWeight="700" className="fill-amber-600 dark:fill-amber-400">OH⁻</text>
        </svg>
      </div>
    );
  }

  if (diagramId === 'neutral-temp-graph') {
    return (
      <div className="my-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
        <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
          [자료] 같은 농도의 HCl과 NaOH 수용액 부피별 혼합 최고 온도
        </div>
        <svg viewBox="0 0 400 155" className="w-full max-w-md mx-auto h-auto">
          <line x1="45" y1="15" x2="45" y2="120" className="stroke-slate-700 dark:stroke-slate-400" strokeWidth="1.2" />
          <line x1="45" y1="120" x2="365" y2="120" className="stroke-slate-700 dark:stroke-slate-400" strokeWidth="1.2" />
          <text x="12" y="34" fontSize="9" className="fill-slate-600 dark:fill-slate-300">29℃</text>
          <text x="12" y="64" fontSize="9" className="fill-slate-600 dark:fill-slate-300">27℃</text>
          <text x="12" y="94" fontSize="9" className="fill-slate-600 dark:fill-slate-300">25℃</text>
          <polyline points="80,90 140,60 200,30 260,60 320,90" fill="none" className="stroke-red-600 dark:stroke-rose-400" strokeWidth="2.2" />
          {[
            { x: 80, y: 90, label: 'A(2+10)' },
            { x: 140, y: 60, label: 'B(4+8)' },
            { x: 200, y: 30, label: 'C(6+6)' },
            { x: 260, y: 60, label: 'D(8+4)' },
            { x: 320, y: 90, label: 'E(10+2)' },
          ].map((pt) => (
            <g key={pt.label}>
              <circle cx={pt.x} cy={pt.y} r="4" className="fill-red-600 dark:fill-rose-400" />
              <text x={pt.x - 16} y="138" fontSize="9" className="fill-slate-700 dark:fill-slate-300">{pt.label}</text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (diagramId === 'well-plate-neutral') {
    return (
      <div className="my-4 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        <div className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200">
          [자료] 탐구 2: 홈판 A~E 혼합 실험 결과
        </div>
        <table className="w-full text-center text-xs border-collapse tabular-nums">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
              <th className="py-2 px-2">홈판</th>
              <th className="py-2 px-2">A</th>
              <th className="py-2 px-2">B</th>
              <th className="py-2 px-2">C</th>
              <th className="py-2 px-2">D</th>
              <th className="py-2 px-2">E</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700 text-slate-700 dark:text-slate-300">
            <tr>
              <td className="py-1.5 px-2 font-semibold bg-slate-50/50 dark:bg-slate-800/40">HCl (mL)</td>
              <td>2</td><td>4</td><td>6</td><td>8</td><td>10</td>
            </tr>
            <tr>
              <td className="py-1.5 px-2 font-semibold bg-slate-50/50 dark:bg-slate-800/40">NaOH (mL)</td>
              <td>10</td><td>8</td><td>6</td><td>4</td><td>2</td>
            </tr>
            <tr>
              <td className="py-1.5 px-2 font-semibold bg-slate-50/50 dark:bg-slate-800/40">최고 온도(℃)</td>
              <td>25</td><td>27</td><td className="font-bold text-rose-700 dark:text-rose-400">29</td><td>27</td><td>25</td>
            </tr>
            <tr>
              <td className="py-1.5 px-2 font-semibold bg-slate-50/50 dark:bg-slate-800/40">BTB 색</td>
              <td>파란색</td><td>파란색</td><td className="font-bold text-emerald-700 dark:text-emerald-400">초록색</td><td>노란색</td><td>노란색</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (diagramId === 'energy-exchange-table') {
    return (
      <div className="my-4 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        <div className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200">
          [자료] 물질 변화와 에너지 출입 대표 사례 비교
        </div>
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
              <th className="py-2 px-3">구분</th>
              <th className="py-2 px-3">열에너지 방출 (주변 온도 ↑)</th>
              <th className="py-2 px-3">열에너지 흡수 (주변 온도 ↓)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700 text-slate-700 dark:text-slate-300">
            <tr>
              <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100">물리 변화</td>
              <td className="py-2 px-3">수증기 응결(소나기 전), 과수원 물 냉해 예방</td>
              <td className="py-2 px-3">물 기화(도로 물뿌리기), 얼음주머니 융해</td>
            </tr>
            <tr>
              <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100">화학 변화</td>
              <td className="py-2 px-3">나무 연소, 중화 반응, 일회용 손난로(철 산화)</td>
              <td className="py-2 px-3">질산암모늄+수산화바륨, 물 전기분해, 제빵소다 열분해</td>
            </tr>
            <tr>
              <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100">생명·지구</td>
              <td className="py-2 px-3">세포호흡, 태풍 발달(수증기 응결열)</td>
              <td className="py-2 px-3">식물 광합성(빛에너지 흡수), 해수 증발</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (diagramId === 'heat-budget-chart') {
    return (
      <div className="my-4 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        <div className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200">
          [자료] 지구 열수지 출입량 비교 (태양 복사 입사량 = 100 단위)
        </div>
        <table className="w-full text-left text-xs border-collapse tabular-nums">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
              <th className="py-2 px-3">영역</th>
              <th className="py-2 px-3">흡수량</th>
              <th className="py-2 px-3">방출량</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700 text-slate-700 dark:text-slate-300">
            <tr>
              <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100">우주</td>
              <td className="py-2 px-3">반사(30) + 지구 복사(70) = 100</td>
              <td className="py-2 px-3">태양 복사 입사(100) = 100</td>
            </tr>
            <tr>
              <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100">대기</td>
              <td className="py-2 px-3">태양 흡수(23) + 지표 방출 흡수(133) = 156</td>
              <td className="py-2 px-3">우주 방출(58) + 지표 재복사(98) = 156</td>
            </tr>
            <tr>
              <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100">지표</td>
              <td className="py-2 px-3">태양 흡수(47) + 대기 재복사(98) = 145</td>
              <td className="py-2 px-3">우주 직접 손실(12) + 대기로 방출(133) = 145</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (diagramId === 'greenhouse-gas-pie') {
    const gases = [
      { name: '이산화 탄소(CO₂)', pct: 75, color: 'bg-sky-700 dark:bg-sky-500' },
      { name: '메테인(CH₄)', pct: 18, color: 'bg-amber-600 dark:bg-amber-500' },
      { name: '산화 이질소(N₂O)', pct: 4, color: 'bg-rose-600 dark:bg-rose-500' },
      { name: '기타(오존 등)', pct: 3, color: 'bg-slate-500 dark:bg-slate-400' },
    ];
    return (
      <div className="my-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2.5">
        <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          [자료] 지구 온난화에 기여하는 주요 온실 기체 비율 (수증기 제외 인위적 기여 기준)
        </div>
        <div className="space-y-2">
          {gases.map((g) => (
            <div key={g.name} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-800 dark:text-slate-200">{g.name}</span>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">{g.pct}%</span>
              </div>
              <div className="h-2.5 w-full rounded bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div className={`h-full ${g.color}`} style={{ width: `${g.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (diagramId === 'enso-cross-section') {
    return (
      <div className="my-4 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        <div className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200">
          [자료] 평상시 vs 엘니뇨 시기 적도 태평양 해양·대기 비교
        </div>
        <table className="w-full text-center text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
              <th className="py-2 px-3 text-left">비교 항목</th>
              <th className="py-2 px-3">평상시</th>
              <th className="py-2 px-3">엘니뇨 시기 (무역풍 약화)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700 text-slate-700 dark:text-slate-300">
            <tr>
              <td className="py-1.5 px-3 text-left font-semibold text-slate-900 dark:text-slate-100">동서 해수면 경사</td>
              <td className="py-1.5 px-3">급하다</td>
              <td className="py-1.5 px-3 font-semibold text-rose-700 dark:text-rose-400">완만하다</td>
            </tr>
            <tr>
              <td className="py-1.5 px-3 text-left font-semibold text-slate-900 dark:text-slate-100">동태평양 수온 약층 깊이</td>
              <td className="py-1.5 px-3">얕다 (용승 활발)</td>
              <td className="py-1.5 px-3 font-semibold text-rose-700 dark:text-rose-400">깊다 (용승 약화)</td>
            </tr>
            <tr>
              <td className="py-1.5 px-3 text-left font-semibold text-slate-900 dark:text-slate-100">동태평양 어획량</td>
              <td className="py-1.5 px-3">많다</td>
              <td className="py-1.5 px-3 font-semibold text-rose-700 dark:text-rose-400">적다</td>
            </tr>
            <tr>
              <td className="py-1.5 px-3 text-left font-semibold text-slate-900 dark:text-slate-100">서태평양 / 동태평양 기압</td>
              <td className="py-1.5 px-3">저기압(강수 많음) / 고기압(건조)</td>
              <td className="py-1.5 px-3">기압 ↑(가뭄·산불) / 기압 ↓(폭우·홍수)</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (diagramId === 'desert-belt-map') {
    return (
      <div className="my-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2">
        <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          [자료] 위도별 대기 대순환과 주요 사막 분포 (30°N·30°S 부근)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="p-2.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <div className="font-bold text-sky-900 dark:text-sky-300">위도 0° (적도)</div>
            <div className="text-slate-600 dark:text-slate-300 mt-0.5">상승 기류 · 저압대 → 구름과 비가 많음 (열대 우림)</div>
          </div>
          <div className="p-2.5 rounded bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70">
            <div className="font-bold text-amber-950 dark:text-amber-200">위도 30° 부근</div>
            <div className="text-amber-900 dark:text-amber-200/90 mt-0.5">연중 하강 기류 · 고압대 → 증발량 &gt; 강수량 (사하라·아라비아·빅토리아 사막)</div>
          </div>
          <div className="p-2.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <div className="font-bold text-slate-900 dark:text-slate-100">사막화 가속 요인</div>
            <div className="text-slate-600 dark:text-slate-300 mt-0.5">자연적(가뭄·기온 상승) + 인위적(과잉 방목·경작지 확대·삼림 파괴)</div>
          </div>
        </div>
      </div>
    );
  }

  if (diagramId === 'science-a-efficiency-table') {
    return (
      <div className="my-4 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        <div className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200">
          [자료] 전기 자동차 (가), (나) 및 엔진 A, B 에너지 효율 비교
        </div>
        <table className="w-full text-center text-xs border-collapse tabular-nums">
          <thead>
            <tr className="bg-slate-50/70 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
              <th className="py-2 px-3 text-left">구분</th>
              <th className="py-2 px-3">자동차 (가)</th>
              <th className="py-2 px-3">자동차 (나)</th>
              <th className="py-2 px-3">엔진 A</th>
              <th className="py-2 px-3">엔진 B</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700 text-slate-700 dark:text-slate-300">
            <tr>
              <td className="py-2 px-3 text-left font-semibold text-slate-900 dark:text-slate-100">공급된 에너지</td>
              <td className="py-2 px-3">600 J</td>
              <td className="py-2 px-3">500 J</td>
              <td className="py-2 px-3">150 kJ</td>
              <td className="py-2 px-3">( ㉡ ) kJ</td>
            </tr>
            <tr>
              <td className="py-2 px-3 text-left font-semibold text-slate-900 dark:text-slate-100">유용하게 사용한 일(에너지)</td>
              <td className="py-2 px-3">300 J</td>
              <td className="py-2 px-3">400 J</td>
              <td className="py-2 px-3">30 kJ</td>
              <td className="py-2 px-3">45 kJ</td>
            </tr>
            <tr>
              <td className="py-2 px-3 text-left font-semibold text-slate-900 dark:text-slate-100">에너지 효율(%)</td>
              <td className="py-2 px-3 font-mono">?</td>
              <td className="py-2 px-3 font-mono">?</td>
              <td className="py-2 px-3 font-mono">( ㉠ ) %</td>
              <td className="py-2 px-3 font-mono">25 %</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (diagramId === 'science-a-car-flow') {
    return (
      <div className="my-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2.5">
        <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          [자료] 전기 자동차의 에너지 전환 및 손실 비율 (프린트 8쪽 14번)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-center">
          <div className="p-2.5 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70">
            <div className="font-bold text-sky-900 dark:text-sky-200">배터리 전기 에너지</div>
            <div className="font-mono font-bold text-sky-800 dark:text-sky-300 mt-1">100% 기준</div>
            <div className="text-[11px] text-sky-700 dark:text-sky-300/80 mt-0.5">(충전 시 약 10% 소모)</div>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70">
            <div className="font-bold text-emerald-900 dark:text-emerald-200">바퀴 구동(유용)</div>
            <div className="font-mono font-bold text-emerald-800 dark:text-emerald-300 mt-1">87% ~ 91%</div>
            <div className="text-[11px] text-emerald-700 dark:text-emerald-300/80 mt-0.5">가장 큰 비율 차지</div>
          </div>
          <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70">
            <div className="font-bold text-amber-900 dark:text-amber-200">재사용되는 에너지</div>
            <div className="font-mono font-bold text-amber-800 dark:text-amber-300 mt-1">약 22%</div>
            <div className="text-[11px] text-amber-700 dark:text-amber-300/80 mt-0.5">운행 중 버려지는 에너지 회수</div>
          </div>
          <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70">
            <div className="font-bold text-rose-900 dark:text-rose-200">냉각·전자장치·진동</div>
            <div className="font-mono font-bold text-rose-800 dark:text-rose-300 mt-1">21% ~ 25%</div>
            <div className="text-[11px] text-rose-700 dark:text-rose-300/80 mt-0.5">열·소리 등으로 소모</div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export const ExamPracticeView: React.FC<ExamPracticeViewProps> = ({
  mode,
  subjectMeta,
  units,
  questions,
  activeUnitId,
  practiceState,
  onUpdatePracticeState,
  savedScrollAnchor,
  onClearScrollAnchor,
  progress,
  onRecordAnswer,
  onClearWrongQuestion,
  onSaveWrongReview,
  onDeleteWrongReview,
  onOpenWrongNotesTab,
  onOpenWrongReviewTab,
  onReturnToConcepts,
  onOpenReviewPreview,
  onOpenImportBackup,
  pageSize = 10,
}) => {
  const [localScope, setLocalScope] = useState<'unit' | 'all'>('unit');
  const [localDifficultyFilter, setLocalDifficultyFilter] = useState<'전체' | QuestionDifficulty>(
    '전체'
  );
  const [conceptFilter, setConceptFilter] = useState<string>('전체');
  const [summaryChartTab, setSummaryChartTab] = useState<'concept' | 'difficulty'>('concept');
  const [localUnsolvedOnly, setLocalUnsolvedOnly] = useState<boolean>(false);
  const [localCurrentPage, setLocalCurrentPage] = useState<number>(1);
  const [essayInputs, setEssayInputs] = useState<Record<string, string>>({});
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [memoDrafts, setMemoDrafts] = useState<Record<string, string>>({});
  const [justSavedReviewId, setJustSavedReviewId] = useState<string | null>(null);
  const [sessionAnsweredWhileUnsolved, setSessionAnsweredWhileUnsolved] = useState<string[]>([]);
  const [masteryOnly, setMasteryOnly] = useState<boolean>(false);
  const [viewLayout, setViewLayout] = useState<'list' | 'focus'>('list');
  const [focusIndex, setFocusIndex] = useState<number>(0);
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);

  const isPracticeMode = mode === 'practice';
  const hasMasteryQuestions = useMemo(
    () => questions.some((q) => q.conceptTag?.includes('총합')),
    [questions]
  );
  const masteryCount = useMemo(
    () => questions.filter((q) => q.conceptTag?.includes('총합')).length,
    [questions]
  );
  const scope = isPracticeMode ? practiceState.scope : localScope;
  const difficultyFilter = isPracticeMode ? practiceState.difficultyFilter : localDifficultyFilter;
  const unsolvedOnly = isPracticeMode ? practiceState.unsolvedOnly : localUnsolvedOnly;
  const currentPage = isPracticeMode ? practiceState.currentPage : localCurrentPage;

  const hasRestoredScrollRef = useRef(false);

  useEffect(() => {
    setSessionAnsweredWhileUnsolved([]);
    setFocusIndex(0);
  }, [activeUnitId, mode]);

  useEffect(() => {
    setFocusIndex(0);
  }, [scope, difficultyFilter, conceptFilter, masteryOnly, unsolvedOnly]);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 500);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useLayoutEffect(() => {
    if (!isPracticeMode || hasRestoredScrollRef.current) return;
    hasRestoredScrollRef.current = true;

    const restoreScroll = () => {
      if (!savedScrollAnchor) {
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      if (savedScrollAnchor.questionId) {
        const cardEl = Array.from(
          document.querySelectorAll<HTMLElement>('[data-question-id]')
        ).find((el) => el.dataset.questionId === savedScrollAnchor.questionId);
        if (cardEl && savedScrollAnchor.offsetTop !== undefined) {
          const targetTop =
            window.scrollY + cardEl.getBoundingClientRect().top - savedScrollAnchor.offsetTop;
          window.scrollTo({ top: Math.max(0, targetTop), behavior: 'auto' });
          return;
        }
      }
      window.scrollTo({ top: Math.max(0, savedScrollAnchor.scrollY), behavior: 'auto' });
    };

    restoreScroll();
    const rafId = window.requestAnimationFrame(restoreScroll);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPracticeMode, savedScrollAnchor]);

  const setScope = (next: 'unit' | 'all') => {
    setSessionAnsweredWhileUnsolved([]);
    if (isPracticeMode) {
      onClearScrollAnchor?.();
      onUpdatePracticeState((prev) => ({ ...prev, scope: next }));
    } else {
      setLocalScope(next);
    }
  };

  const setDifficultyFilter = (
    updater:
      | '전체'
      | QuestionDifficulty
      | ((prev: '전체' | QuestionDifficulty) => '전체' | QuestionDifficulty)
  ) => {
    setSessionAnsweredWhileUnsolved([]);
    if (isPracticeMode) {
      onClearScrollAnchor?.();
      onUpdatePracticeState((prev) => ({
        ...prev,
        difficultyFilter:
          typeof updater === 'function' ? updater(prev.difficultyFilter) : updater,
      }));
    } else {
      setLocalDifficultyFilter(updater);
    }
  };

  const setUnsolvedOnly = (updater: boolean | ((prev: boolean) => boolean)) => {
    setSessionAnsweredWhileUnsolved([]);
    if (isPracticeMode) {
      onClearScrollAnchor?.();
      onUpdatePracticeState((prev) => ({
        ...prev,
        unsolvedOnly: typeof updater === 'function' ? updater(prev.unsolvedOnly) : updater,
      }));
    } else {
      setLocalUnsolvedOnly(updater);
    }
  };

  const setCurrentPage = (updater: number | ((prev: number) => number)) => {
    if (isPracticeMode) {
      onClearScrollAnchor?.();
      onUpdatePracticeState((prev) => ({
        ...prev,
        currentPage: typeof updater === 'function' ? updater(prev.currentPage) : updater,
      }));
    } else {
      setLocalCurrentPage(updater);
    }
  };

  const PAGE_SIZE = pageSize;
  const wrongReviewsMap = progress.wrongReviews ?? {};

  const activeUnit = useMemo(
    () => units.find((u) => u.id === activeUnitId),
    [units, activeUnitId]
  );
  const activeUnitLabel = activeUnit?.chapterCode ?? `${activeUnitId}단원`;

  const unitLabelMap = useMemo(() => {
    const map = new Map<UnitId, string>();
    units.forEach((u) => {
      const shortTitle = u.title.replace(/^\d+\.\s*/, '').replace(/^주제\d+\.\s*/, '');
      map.set(u.id, `${u.chapterCode} · ${shortTitle}`);
    });
    return map;
  }, [units]);

  const getQuestionConceptLabel = (q: ExamQuestion) =>
    q.conceptTag ?? unitLabelMap.get(q.unitId) ?? `${q.unitId}단원`;

  const allWrongQuestions = useMemo(
    () => questions.filter((q) => progress.wrongQuestionIds.includes(q.id)),
    [questions, progress.wrongQuestionIds]
  );

  const allReviewedQuestions = useMemo(() => {
    return questions
      .filter((q) => Boolean(wrongReviewsMap[q.id]))
      .sort((a, b) => {
        const tA = wrongReviewsMap[a.id]?.updatedAt ?? '';
        const tB = wrongReviewsMap[b.id]?.updatedAt ?? '';
        return tB.localeCompare(tA);
      });
  }, [questions, wrongReviewsMap]);

  const wrongConceptStats = useMemo(() => {
    const counts = new Map<string, { label: string; count: number }>();
    allWrongQuestions.forEach((q) => {
      const label = getQuestionConceptLabel(q);
      const prev = counts.get(label);
      counts.set(label, { label, count: (prev?.count ?? 0) + 1 });
    });
    return Array.from(counts.values()).sort((a, b) => b.count - a.count);
  }, [allWrongQuestions, unitLabelMap]);

  const wrongDifficultyStats = useMemo(() => {
    const order: QuestionDifficulty[] = ['기초', '심화', '킬러', '서술형'];
    return order
      .map((diff) => ({
        label: diff,
        count: allWrongQuestions.filter((q) => q.difficulty === diff).length,
      }))
      .filter((item) => item.count > 0);
  }, [allWrongQuestions]);

  const reviewedConceptOptions = useMemo(() => {
    const labels = new Set<string>();
    allReviewedQuestions.forEach((q) => labels.add(getQuestionConceptLabel(q)));
    return Array.from(labels);
  }, [allReviewedQuestions, unitLabelMap]);

  const filteredQuestions = useMemo(() => {
    let list = questions;

    if (mode === 'wrong-notes') {
      list = list.filter((q) => progress.wrongQuestionIds.includes(q.id));
      if (conceptFilter !== '전체') {
        list = list.filter((q) => getQuestionConceptLabel(q) === conceptFilter);
      }
    } else if (mode === 'wrong-review') {
      list = allReviewedQuestions;
      if (conceptFilter !== '전체') {
        list = list.filter((q) => getQuestionConceptLabel(q) === conceptFilter);
      }
    } else if (scope === 'unit') {
      list = list.filter((q) => q.unitId === activeUnitId);
    }

    if (difficultyFilter !== '전체') {
      list = list.filter((q) => q.difficulty === difficultyFilter);
    }

    if (masteryOnly && mode === 'practice') {
      list = list.filter((q) => q.conceptTag?.includes('총합'));
    }

    if (unsolvedOnly && mode === 'practice') {
      list = list.filter(
        (q) =>
          !progress.solvedQuestions[q.id] ||
          sessionAnsweredWhileUnsolved.includes(q.id)
      );
    }

    return list;
  }, [
    questions,
    mode,
    scope,
    activeUnitId,
    conceptFilter,
    difficultyFilter,
    masteryOnly,
    unsolvedOnly,
    sessionAnsweredWhileUnsolved,
    progress.wrongQuestionIds,
    progress.solvedQuestions,
    allReviewedQuestions,
    unitLabelMap,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedQuestions = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredQuestions.slice(start, start + PAGE_SIZE);
  }, [filteredQuestions, safePage, PAGE_SIZE]);

  const safeFocusIndex = Math.min(
    focusIndex,
    Math.max(0, filteredQuestions.length - 1)
  );
  const activeFocusQuestion = filteredQuestions[safeFocusIndex] ?? null;

  useEffect(() => {
    if (viewLayout !== 'focus' || !activeFocusQuestion) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setFocusIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setFocusIndex((prev) => Math.min(filteredQuestions.length - 1, prev + 1));
      } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
        if (
          activeFocusQuestion.type === 'multiple-choice' &&
          activeFocusQuestion.options
        ) {
          const idx = Number(e.key) - 1;
          if (idx >= 0 && idx < activeFocusQuestion.options.length) {
            e.preventDefault();
            handleSelectOption(activeFocusQuestion, idx);
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const unitQuestionCount = useMemo(
    () => questions.filter((q) => q.unitId === activeUnitId).length,
    [questions, activeUnitId]
  );

  const handleGradeEssay = (question: ExamQuestion) => {
    const rawText = (essayInputs[question.id] ?? '').trim();
    if (!rawText) return;

    const normalized = rawText.replace(/\s+/g, '').toLowerCase();
    const keywords = question.requiredKeywords ?? [];
    let earnedScore = 0;

    keywords.forEach((kw) => {
      const candidates = [kw.word, ...(kw.synonyms ?? [])];
      const matched = candidates.some((c) =>
        normalized.includes(c.replace(/\s+/g, '').toLowerCase())
      );
      if (matched) {
        earnedScore += kw.points;
      }
    });

    const isCorrect = earnedScore >= 7;
    if (unsolvedOnly && mode === 'practice') {
      setSessionAnsweredWhileUnsolved((prev) =>
        prev.includes(question.id) ? prev : [...prev, question.id]
      );
    }
    onRecordAnswer(question.id, isCorrect, undefined, rawText, earnedScore);
  };

  const handleSelectOption = (question: ExamQuestion, optionIdx: number) => {
    const isCorrect = optionIdx === question.correctOptionIndex;
    if (unsolvedOnly && mode === 'practice') {
      setSessionAnsweredWhileUnsolved((prev) =>
        prev.includes(question.id) ? prev : [...prev, question.id]
      );
    }
    onRecordAnswer(question.id, isCorrect, optionIdx);
  };

  const handleOpenReviewEditor = (questionId: string) => {
    const existingMemo = wrongReviewsMap[questionId]?.memo ?? '';
    setMemoDrafts((prev) => ({
      ...prev,
      [questionId]: prev[questionId] ?? existingMemo,
    }));
    setEditingReviewId(questionId);
    setJustSavedReviewId(null);
  };

  const handleSaveMemoClick = (questionId: string) => {
    const text = (memoDrafts[questionId] ?? '').trim();
    if (!text) return;
    onSaveWrongReview(questionId, text);
    setEditingReviewId(null);
    setJustSavedReviewId(questionId);
  };

  if (mode === 'wrong-notes' && allWrongQuestions.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-10 text-center space-y-4">
        <div className="mx-auto w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">오답노트가 비어 있습니다</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
          아직 틀린 문제가 없거나, 오답노트에 저장된 모든 문항을 다시 풀어 완벽히 해결했습니다.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onReturnToConcepts}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white transition-colors cursor-pointer"
          >
            개념 노트로 돌아가기
            <ArrowRight className="w-4 h-4" />
          </button>
          {allReviewedQuestions.length > 0 && (
            <button
              type="button"
              onClick={onOpenWrongReviewTab}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              저장된 오답정리 보기 ({allReviewedQuestions.length})
            </button>
          )}
          {onOpenImportBackup && (
            <button
              type="button"
              onClick={onOpenImportBackup}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <FolderUp className="w-4 h-4" />
              백업 코드 불러오기
            </button>
          )}
        </div>
      </div>
    );
  }

  if (mode === 'wrong-review' && allReviewedQuestions.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-10 text-center space-y-4">
        <div className="mx-auto w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 flex items-center justify-center text-amber-700 dark:text-amber-400">
          <NotebookPen className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">저장된 오답정리가 아직 없습니다</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto leading-relaxed">
          <strong>오답노트</strong>에서 틀린 문제의 <strong>[오답정리하기]</strong> 버튼을 누르고 나만의 메모를 적어 저장하면, 이곳에서 언제든 문제·해설·내 메모를 한 번에 다시 볼 수 있습니다.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenWrongNotesTab}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white transition-colors cursor-pointer"
          >
            오답노트로 이동 ({allWrongQuestions.length})
            <ArrowRight className="w-4 h-4" />
          </button>
          {onOpenImportBackup && (
            <button
              type="button"
              onClick={onOpenImportBackup}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-950 dark:text-amber-200 text-sm font-semibold hover:bg-amber-100 dark:hover:bg-amber-900/60 transition-colors cursor-pointer"
            >
              <FolderUp className="w-4 h-4" />
              저장된 백업 코드로 복구
            </button>
          )}
          <button
            type="button"
            onClick={onReturnToConcepts}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            개념 노트로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  const maxConceptCount = Math.max(1, ...wrongConceptStats.map((c) => c.count));
  const maxDifficultyCount = Math.max(1, ...wrongDifficultyStats.map((d) => d.count));
  const topMissedConcept = wrongConceptStats[0];

  return (
    <div className="space-y-6">
      {/* Wrong Notes Visual Summary Bar Chart */}
      {mode === 'wrong-notes' && allWrongQuestions.length > 0 && (
        <section
          aria-label="취약 개념 오답 통계 차트"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-rose-700 dark:text-rose-400" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                  취약 개념 한눈에 보기 (오답 막대 그래프)
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                가장 많이 틀린 개념부터 순서대로 정렬했습니다. 막대를 클릭하면 해당 개념 문항만 집중 복습할 수 있습니다.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setSummaryChartTab('concept')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  summaryChartTab === 'concept'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                개념·단원별 ({wrongConceptStats.length})
              </button>
              <button
                type="button"
                onClick={() => setSummaryChartTab('difficulty')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  summaryChartTab === 'difficulty'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                난이도별 ({wrongDifficultyStats.length})
              </button>
            </div>
          </div>

          {topMissedConcept && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-lg bg-rose-50/60 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70">
              <div className="text-xs sm:text-sm text-rose-950 dark:text-rose-200">
                <span className="font-bold">최우선 복습 취약 개념:</span>{' '}
                <strong className="text-rose-900 dark:text-rose-100">{topMissedConcept.label}</strong>
                <span className="text-rose-800 dark:text-rose-300 ml-2 font-mono tabular-nums">
                  ({topMissedConcept.count}문항 · 전체 오답의{' '}
                  {Math.round((topMissedConcept.count / allWrongQuestions.length) * 100)}%)
                </span>
              </div>
              {conceptFilter !== '전체' || difficultyFilter !== '전체' ? (
                <button
                  type="button"
                  onClick={() => {
                    setConceptFilter('전체');
                    setDifficultyFilter('전체');
                    setCurrentPage(1);
                  }}
                  className="px-3 py-1.5 rounded-md border border-rose-300 dark:border-rose-700 bg-white dark:bg-slate-900 text-xs font-semibold text-rose-900 dark:text-rose-200 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                >
                  필터 해제 (전체 {allWrongQuestions.length}문항)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setConceptFilter(topMissedConcept.label);
                    setCurrentPage(1);
                  }}
                  className="px-3 py-1.5 rounded-md bg-rose-700 text-white text-xs font-semibold hover:bg-rose-800 transition-colors cursor-pointer"
                >
                  최다 오답 개념만 풀기
                </button>
              )}
            </div>
          )}

          {summaryChartTab === 'concept' ? (
            <div className="space-y-2.5">
              {wrongConceptStats.map((item, idx) => {
                const widthPct = Math.max(8, Math.round((item.count / maxConceptCount) * 100));
                const sharePct = Math.round((item.count / allWrongQuestions.length) * 100);
                const isSelected = conceptFilter === item.label;
                const isTop = idx === 0;

                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setConceptFilter((prev) => (prev === item.label ? '전체' : item.label));
                      setCurrentPage(1);
                    }}
                    className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 border-slate-900 text-white dark:bg-slate-100 dark:border-slate-100 dark:text-slate-900'
                        : 'bg-slate-50/70 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:bg-slate-100/80 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 text-xs sm:text-sm mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`font-mono font-bold tabular-nums shrink-0 ${
                            isSelected
                              ? 'text-rose-300 dark:text-rose-600'
                              : isTop
                                ? 'text-rose-700 dark:text-rose-400'
                                : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="font-semibold truncate">{item.label}</span>
                        {isTop && (
                          <span
                            className={`text-[11px] font-semibold shrink-0 ${
                              isSelected ? 'text-amber-300 dark:text-amber-600' : 'text-rose-700 dark:text-rose-400'
                            }`}
                          >
                            · 최다 오답
                          </span>
                        )}
                      </div>
                      <span
                        className={`font-mono font-bold tabular-nums shrink-0 text-xs ${
                          isSelected ? 'text-slate-200 dark:text-slate-700' : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {item.count}문항 ({sharePct}%)
                      </span>
                    </div>
                    <div
                      className={`h-3 w-full rounded overflow-hidden ${
                        isSelected ? 'bg-slate-700 dark:bg-slate-300' : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    >
                      <div
                        className={`h-full rounded transition-all duration-200 ${
                          isSelected
                            ? 'bg-rose-400 dark:bg-rose-600'
                            : isTop
                              ? 'bg-rose-600 dark:bg-rose-500'
                              : 'bg-slate-700 dark:bg-slate-400'
                        }`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2.5">
              {wrongDifficultyStats.map((item) => {
                const widthPct = Math.max(8, Math.round((item.count / maxDifficultyCount) * 100));
                const sharePct = Math.round((item.count / allWrongQuestions.length) * 100);
                const isSelected = difficultyFilter === item.label;

                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setDifficultyFilter((prev) =>
                        prev === item.label ? '전체' : (item.label as QuestionDifficulty)
                      );
                      setCurrentPage(1);
                    }}
                    className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 border-slate-900 text-white dark:bg-slate-100 dark:border-slate-100 dark:text-slate-900'
                        : 'bg-slate-50/70 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:bg-slate-100/80 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 text-xs sm:text-sm mb-2">
                      <span className="font-semibold">난이도 · {item.label}</span>
                      <span
                        className={`font-mono font-bold tabular-nums text-xs ${
                          isSelected ? 'text-slate-200 dark:text-slate-700' : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {item.count}문항 ({sharePct}%)
                      </span>
                    </div>
                    <div
                      className={`h-3 w-full rounded overflow-hidden ${
                        isSelected ? 'bg-slate-700 dark:bg-slate-300' : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    >
                      <div
                        className={`h-full rounded transition-all duration-200 ${
                          isSelected
                            ? 'bg-amber-400 dark:bg-amber-600'
                            : item.label === '킬러' || item.label === '서술형'
                              ? 'bg-amber-600 dark:bg-amber-500'
                              : 'bg-slate-700 dark:bg-slate-400'
                        }`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
              {mode === 'wrong-notes'
                ? `${subjectMeta.title} 오답노트 집중 복습 (${filteredQuestions.length}문항)`
                : mode === 'wrong-review'
                  ? `${subjectMeta.title} 나만의 오답정리 노트 (${filteredQuestions.length}문항)`
                  : scope === 'all'
                    ? `${subjectMeta.title} 전범위 내신 실전 문제집`
                    : `${subjectMeta.shortLabel} · ${activeUnitLabel} 내신 실전 문제`}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {mode === 'wrong-notes'
                ? conceptFilter !== '전체'
                  ? `선택한 개념 "${conceptFilter}" 오답을 집중 복습 중입니다.`
                  : '틀렸던 문항을 다시 풀거나 [오답정리하기]를 눌러 내 메모를 적어 오답정리 탭에 저장하세요.'
                : mode === 'wrong-review'
                  ? '내가 직접 메모를 적어 정리해 둔 문항들입니다. 시험 직전 핵심 약점만 빠르게 복습하세요.'
                  : '기초 개념 확인부터 자료 해석 1등급 킬러, 키워드 자동 채점 서술형까지 모두 풀어보세요.'}
            </p>
          </div>

          {mode === 'wrong-notes' && (
            <button
              type="button"
              onClick={onOpenWrongReviewTab}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-xs font-semibold text-amber-950 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/60 transition-colors cursor-pointer shrink-0"
            >
              <BookmarkCheck className="w-4 h-4 text-amber-700 dark:text-amber-400" />
              저장된 오답정리 보기 ({allReviewedQuestions.length})
            </button>
          )}

          {mode === 'wrong-review' && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {onOpenReviewPreview && (
                <button
                  type="button"
                  onClick={onOpenReviewPreview}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  프리뷰 · 파일로 저장
                </button>
              )}
              <button
                type="button"
                onClick={onOpenWrongNotesTab}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                오답노트로 가기 ({allWrongQuestions.length})
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {mode === 'practice' && (
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setScope('unit');
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  scope === 'unit'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {activeUnitLabel}만 풀기 ({unitQuestionCount}문항)
              </button>
              <button
                type="button"
                onClick={() => {
                  setScope('all');
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  scope === 'all'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                전범위 ({questions.length}문항)
              </button>
            </div>
          )}
        </div>

        {mode === 'wrong-review' && reviewedConceptOptions.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-2">정리 개념:</span>
            {(['전체', ...reviewedConceptOptions] as const).map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setConceptFilter(label);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                  conceptFilter === label
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {/* Difficulty Filter + Unsolved Toggle + Page Count */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-2">유형/난이도:</span>
            {(['전체', '기초', '심화', '킬러', '서술형'] as const).map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => {
                  setDifficultyFilter(diff);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                  difficultyFilter === diff
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {mode === 'practice' && (
              <>
                {hasMasteryQuestions && (
                  <button
                    type="button"
                    onClick={() => {
                      setMasteryOnly((v) => !v);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                      masteryOnly
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-amber-50/80 text-amber-900 border-amber-200 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/70 dark:hover:bg-amber-950/70'
                    }`}
                  >
                    {masteryOnly
                      ? `총합 마스터만 보는 중 (${masteryCount})`
                      : `총합 마스터 문제만 (${masteryCount})`}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setUnsolvedOnly((v) => !v);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                    unsolvedOnly
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700'
                  }`}
                >
                  {unsolvedOnly ? '안 푼 문제만 보는 중' : '안 푼 문제만 보기'}
                </button>
                {unsolvedOnly && sessionAnsweredWhileUnsolved.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSessionAnsweredWhileUnsolved([]);
                      setCurrentPage(1);
                    }}
                    className="px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                  >
                    방금 푼 {sessionAnsweredWhileUnsolved.length}문제 목록에서 빼기
                  </button>
                )}
              </>
            )}
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setViewLayout('list')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  viewLayout === 'list'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <ListChecks className="w-3.5 h-3.5" />
                목록 보기
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewLayout('focus');
                  setFocusIndex((safePage - 1) * PAGE_SIZE);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  viewLayout === 'focus'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                1문항 집중
              </button>
            </div>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              총 {filteredQuestions.length}문항
            </span>
          </div>
        </div>
      </div>

      {/* Question Cards */}
      {(() => {
        const renderQuestionCard = (q: ExamQuestion) => {
          const solved = progress.solvedQuestions[q.id];
          const isSolved = Boolean(solved);
          const currentEssayText = essayInputs[q.id] ?? solved?.essayText ?? '';
          const savedReview = wrongReviewsMap[q.id];
          const isEditingReview = editingReviewId === q.id;
          const draftMemo = memoDrafts[q.id] ?? savedReview?.memo ?? '';

          return (
            <article
              key={q.id}
              data-question-id={q.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 sm:p-7 space-y-5"
            >
              {/* Question Metadata Line (no pills!) */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2 font-medium">
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                    {q.questionNumberLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>난이도: {q.difficulty}</span>
                  {q.conceptTag && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-600 dark:text-slate-300">{q.conceptTag}</span>
                    </>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {isSolved && (
                    <span
                      className={`font-semibold tabular-nums ${
                        solved.isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {q.type === 'essay'
                        ? `채점 점수: ${solved.earnedScore ?? 0} / 10점`
                        : solved.isCorrect
                          ? '정답'
                          : '오답'}
                    </span>
                  )}
                  {mode === 'wrong-notes' && isSolved && solved.isCorrect && (
                    <button
                      type="button"
                      onClick={() => onClearWrongQuestion(q.id)}
                      className="px-2.5 py-1 rounded border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/60 cursor-pointer"
                    >
                      오답 완료 처리
                    </button>
                  )}
                  {mode === 'wrong-notes' && (
                    <button
                      type="button"
                      onClick={() =>
                        isEditingReview ? setEditingReviewId(null) : handleOpenReviewEditor(q.id)
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded border font-semibold transition-colors cursor-pointer ${
                        savedReview
                          ? 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/60'
                          : 'border-slate-900 bg-slate-900 text-white hover:bg-slate-800 dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white'
                      }`}
                    >
                      <NotebookPen className="w-3.5 h-3.5" />
                      {isEditingReview
                        ? '메모 창 닫기'
                        : savedReview
                          ? '오답정리 메모 수정'
                          : '오답정리하기'}
                    </button>
                  )}
                </div>
              </div>

              {/* Stem */}
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-relaxed">{q.stem}</h2>

              {/* Optional Diagram */}
              <QuestionDiagram diagramId={q.diagramId} />

              {/* Optional <보기> Box */}
              {q.bogiItems && (
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-200 text-center pb-1 border-b border-slate-200/80 dark:border-slate-700">
                    &lt;보 기&gt;
                  </div>
                  <div className="space-y-1.5 text-sm text-slate-800 dark:text-slate-200 pt-1">
                    {q.bogiItems.map((item) => (
                      <div key={item.label} className="flex items-start gap-2">
                        <span className="font-semibold text-slate-900 dark:text-slate-100 shrink-0">
                          {item.label}.
                        </span>
                        <span>{item.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Multiple Choice Options */}
              {q.type === 'multiple-choice' && q.options && (
                <div className="space-y-2">
                  {q.options.map((opt, idx) => {
                    const isSelected = solved?.selectedIndex === idx;
                    const isRightAnswer = q.correctOptionIndex === idx;
                    const circleNum = ['①', '②', '③', '④', '⑤'][idx] ?? `${idx + 1}.`;

                    let optionStyle =
                      'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600';
                    if (isSolved) {
                      if (isRightAnswer) {
                        optionStyle = 'bg-emerald-50/80 dark:bg-emerald-950/50 border-emerald-400 dark:border-emerald-600 text-emerald-950 dark:text-emerald-200 font-semibold';
                      } else if (isSelected && !isRightAnswer) {
                        optionStyle = 'bg-rose-50/80 dark:bg-rose-950/50 border-rose-400 dark:border-rose-600 text-rose-950 dark:text-rose-200';
                      } else {
                        optionStyle = 'bg-slate-50/40 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/70 text-slate-500 dark:text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectOption(q, idx)}
                        className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors cursor-pointer flex items-start justify-between gap-3 ${optionStyle}`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="font-mono font-semibold shrink-0">{circleNum}</span>
                          <span>{opt}</span>
                        </div>
                        {isSolved && isRightAnswer && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                        )}
                        {isSolved && isSelected && !isRightAnswer && (
                          <XCircle className="w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Essay Input & Keyword Rubric */}
              {q.type === 'essay' && (
                <div className="space-y-3">
                  <textarea
                    rows={4}
                    value={currentEssayText}
                    onChange={(e) =>
                      setEssayInputs((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    placeholder="핵심 과학 용어와 인과관계를 포함해 서술형 답안을 작성해 보세요..."
                    className="w-full p-3.5 rounded-lg border border-slate-300 dark:border-slate-600 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-slate-900 dark:focus:border-slate-400 bg-slate-50/30 dark:bg-slate-800/60"
                  />
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      작성 후 채점하기를 누르면 필수 채점 키워드 포함 여부를 분석합니다.
                    </span>
                    <button
                      type="button"
                      disabled={!currentEssayText.trim()}
                      onClick={() => handleGradeEssay(q)}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                        currentEssayText.trim()
                          ? 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white cursor-pointer'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      키워드 채점 및 모범답안 확인
                    </button>
                  </div>
                </div>
              )}

              {/* Explanation Panel (shown when solved, or always available in wrong-review) */}
              {(isSolved || mode === 'wrong-review') && (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  {isSolved &&
                    q.type === 'multiple-choice' &&
                    solved.selectedIndex !== undefined &&
                    q.optionExplanations?.[solved.selectedIndex] && (
                      <div
                        className={`p-3.5 rounded-lg border text-xs sm:text-sm leading-relaxed ${
                          solved.isCorrect
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/70 text-emerald-950 dark:text-emerald-200'
                            : 'bg-rose-50/70 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/70 text-rose-950 dark:text-rose-200'
                        }`}
                      >
                        <strong className="mr-1.5">선택 선지 피드백:</strong>
                        {q.optionExplanations[solved.selectedIndex]}
                      </div>
                    )}

                  {isSolved && q.type === 'essay' && q.requiredKeywords && (
                    <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-slate-100">
                        <span>키워드 채점 결과</span>
                        <span className="font-mono tabular-nums">
                          {solved.earnedScore ?? 0} / 10점
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs">
                        {q.requiredKeywords.map((kw) => {
                          const normalized = (solved.essayText ?? '')
                            .replace(/\s+/g, '')
                            .toLowerCase();
                          const hit = [kw.word, ...(kw.synonyms ?? [])].some((c) =>
                            normalized.includes(c.replace(/\s+/g, '').toLowerCase())
                          );
                          return (
                            <span
                              key={kw.word}
                              className={`px-2.5 py-1 rounded border font-medium ${
                                hit
                                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {hit ? '포함됨: ' : '미포함: '}
                              {kw.word} (+{kw.points}점)
                            </span>
                          );
                        })}
                      </div>
                      {q.modelAnswer && (
                        <div className="pt-2 border-t border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                          <strong className="text-slate-900 dark:text-slate-100 block mb-1">만점 모범 답안:</strong>
                          {q.modelAnswer}
                        </div>
                      )}
                    </div>
                  )}

                  {!isSolved && mode === 'wrong-review' && q.type === 'multiple-choice' && q.options && q.correctOptionIndex !== undefined && (
                    <div className="p-3.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 text-xs sm:text-sm text-emerald-950 dark:text-emerald-200">
                      <strong className="mr-1.5">정답:</strong>
                      {['①', '②', '③', '④', '⑤'][q.correctOptionIndex]} {q.options[q.correctOptionIndex]}
                    </div>
                  )}

                  {!isSolved && mode === 'wrong-review' && q.type === 'essay' && q.modelAnswer && (
                    <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                      <strong className="text-slate-900 dark:text-slate-100 block mb-1">만점 모범 답안:</strong>
                      {q.modelAnswer}
                    </div>
                  )}

                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    <strong className="text-slate-900 dark:text-slate-100 mr-1.5">상세 해설:</strong>
                    {q.explanation}
                  </div>
                </div>
              )}

              {/* Inline 오답정리 Memo Editor & Saved Memo Display */}
              {(isEditingReview ||
                ((savedReview || justSavedReviewId === q.id) &&
                  (mode !== 'practice' || isSolved))) && (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  {isEditingReview ? (
                    <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-amber-950 dark:text-amber-200 flex items-center gap-1.5">
                          <NotebookPen className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                          나만의 오답정리 메모 작성
                        </span>
                        <span className="text-[11px] text-amber-800 dark:text-amber-300">
                          저장하면 상단 [오답정리] 탭에서 언제든 다시 볼 수 있습니다.
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        value={draftMemo}
                        onChange={(e) =>
                          setMemoDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        placeholder="예) 왜 틀렸는지, 헷갈린 개념 비교, 꼭 외워둘 공식이나 키워드를 직접 적어 보세요..."
                        className="w-full p-3 rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-slate-900 dark:focus:border-amber-400"
                      />
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingReviewId(null)}
                          className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                        >
                          취소
                        </button>
                        <button
                          type="button"
                          disabled={!draftMemo.trim()}
                          onClick={() => handleSaveMemoClick(q.id)}
                          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                            draftMemo.trim()
                              ? 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white cursor-pointer'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          오답정리 탭에 저장
                        </button>
                      </div>
                    </div>
                  ) : (
                    savedReview && (
                      <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs font-bold text-amber-950 dark:text-amber-200">
                            <BookmarkCheck className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                            <span>내 오답정리 메모</span>
                            <span className="font-mono font-normal text-[11px] text-amber-800 dark:text-amber-300 tabular-nums">
                              ({new Date(savedReview.updatedAt).toLocaleDateString('ko-KR')})
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {mode === 'wrong-notes' && (
                              <button
                                type="button"
                                onClick={onOpenWrongReviewTab}
                                className="px-2.5 py-1 rounded border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-xs font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-100/60 dark:hover:bg-amber-950/60 cursor-pointer"
                              >
                                오답정리 탭에서 보기 →
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleOpenReviewEditor(q.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                              수정
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteWrongReview(q.id);
                                if (justSavedReviewId === q.id) setJustSavedReviewId(null);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              삭제
                            </button>
                          </div>
                        </div>
                        <p className="text-sm text-slate-900 dark:text-slate-100 whitespace-pre-wrap leading-relaxed bg-white/80 dark:bg-slate-900/90 p-3 rounded-lg border border-amber-200/70 dark:border-amber-800/50">
                          {savedReview.memo}
                        </p>
                        {justSavedReviewId === q.id && mode === 'wrong-notes' && (
                          <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                            오답정리 탭에 저장되었습니다.
                          </div>
                        )}
                      </div>
                    )
                  )}
                </div>
              )}
            </article>
          );
        };

        if (filteredQuestions.length === 0) {
          return (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-8 text-center text-sm text-slate-600 dark:text-slate-300">
              선택한 조건에 해당하는 문항이 없습니다. 필터를 변경해 보세요.
            </div>
          );
        }

        if (viewLayout === 'focus' && activeFocusQuestion) {
          const focusProgressPct = Math.round(
            ((safeFocusIndex + 1) / filteredQuestions.length) * 100
          );

          return (
            <div className="space-y-4">
              {/* Compact Focus Progress Strip */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl px-4 py-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                  <span>
                    {activeFocusQuestion.questionNumberLabel} · {activeFocusQuestion.difficulty}
                    {activeFocusQuestion.conceptTag ? ` · ${activeFocusQuestion.conceptTag}` : ''}
                  </span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {safeFocusIndex + 1} / {filteredQuestions.length} 문항
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full bg-slate-900 dark:bg-slate-100 transition-all duration-200"
                    style={{ width: `${focusProgressPct}%` }}
                  />
                </div>
              </div>

              {/* Tablet+ Left & Right Side Rails + Active Question Card */}
              <div className="flex items-stretch gap-2.5 sm:gap-4">
                <button
                  type="button"
                  disabled={safeFocusIndex === 0}
                  onClick={() => setFocusIndex((prev) => Math.max(0, prev - 1))}
                  aria-label="이전 문항"
                  className="hidden sm:flex w-16 md:w-20 lg:w-24 shrink-0 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 active:scale-[0.98] disabled:opacity-35 disabled:cursor-not-allowed transition-all flex-col items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <ArrowLeft className="w-6 h-6" />
                  <span className="text-xs font-bold">이전</span>
                </button>

                <div className="flex-1 min-w-0">
                  {renderQuestionCard(activeFocusQuestion)}
                </div>

                <button
                  type="button"
                  disabled={safeFocusIndex >= filteredQuestions.length - 1}
                  onClick={() =>
                    setFocusIndex((prev) =>
                      Math.min(filteredQuestions.length - 1, prev + 1)
                    )
                  }
                  aria-label="다음 문항"
                  className="hidden sm:flex w-16 md:w-20 lg:w-24 shrink-0 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white active:scale-[0.98] disabled:opacity-35 disabled:cursor-not-allowed transition-all flex-col items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <ArrowRight className="w-6 h-6" />
                  <span className="text-xs font-bold">다음</span>
                </button>
              </div>

              {/* Mobile Bottom Prev/Next Navigation */}
              <div className="flex sm:hidden items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={safeFocusIndex === 0}
                  onClick={() => setFocusIndex((prev) => Math.max(0, prev - 1))}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  이전 문항
                </button>
                <button
                  type="button"
                  disabled={safeFocusIndex >= filteredQuestions.length - 1}
                  onClick={() =>
                    setFocusIndex((prev) =>
                      Math.min(filteredQuestions.length - 1, prev + 1)
                    )
                  }
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  다음 문항
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        }

        return (
          <div className="space-y-6">
            {paginatedQuestions.map(renderQuestionCard)}
          </div>
        );
      })()}

      {/* Pagination Bar (List Layout) */}
      {viewLayout === 'list' && totalPages > 1 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums">
            페이지 {safePage} / {totalPages} · {(safePage - 1) * PAGE_SIZE + 1}~
            {Math.min(safePage * PAGE_SIZE, filteredQuestions.length)}번 문항
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => {
                setCurrentPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              이전
            </button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 2)
              .map((pageNum, idx, arr) => {
                const prev = arr[idx - 1];
                const showEllipsis = prev && pageNum - prev > 1;
                return (
                  <React.Fragment key={pageNum}>
                    {showEllipsis && (
                      <span className="px-1.5 text-xs text-slate-400 dark:text-slate-500">…</span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentPage(pageNum);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`min-w-[32px] h-8 px-2 rounded-lg border text-xs font-mono font-semibold tabular-nums transition-colors cursor-pointer ${
                        safePage === pageNum
                          ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700'
                      }`}
                    >
                      {pageNum}
                    </button>
                  </React.Fragment>
                );
              })}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => {
                setCurrentPage((p) => Math.min(totalPages, p + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              다음
            </button>
          </div>
        </div>
      )}

      {/* Floating Scroll-To-Top Button in List Mode */}
      {viewLayout === 'list' && showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="맨 위로 이동"
          className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-lg hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white transition-colors cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
          <span>맨 위로</span>
        </button>
      )}
    </div>
  );
};
