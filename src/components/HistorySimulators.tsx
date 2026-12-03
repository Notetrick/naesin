import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, RotateCcw, Scale, Globe2, ArrowRight } from 'lucide-react';
import { UnitId } from '../types/study';

interface HistorySimulatorsProps {
  activeUnitId: UnitId;
}

type HistoryTab = 'timeline' | 'governments' | 'unification';

const unitToDefaultTab = (unitId: UnitId): HistoryTab => {
  const id = String(unitId);
  if (id === 'h-13' || id === 'h-14' || id === 'h-15') return 'timeline';
  if (id === 'h-16' || id === 'h-17' || id === 'h-18' || id === 'h-19' || id === 'h-20' || id === 'h-21' || id === 'h-22') {
    return 'governments';
  }
  return 'unification';
};

export const HistorySimulators: React.FC<HistorySimulatorsProps> = ({ activeUnitId }) => {
  const [activeTab, setActiveTab] = useState<HistoryTab>(() => unitToDefaultTab(activeUnitId));

  useEffect(() => {
    setActiveTab(unitToDefaultTab(activeUnitId));
  }, [activeUnitId]);

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
            한국사2 (주제13~25) 인터랙티브 연표·비교 탐구실
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            내신 1등급 빈출 순서 배열 퀴즈와 개헌·역대 정부·남북 합의문·영토 갈등을 직접 비교하며 정리하세요.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {[
            { id: 'timeline', label: '연표·순서 배열 훈련' },
            { id: 'governments', label: '개헌·역대 정부 비교' },
            { id: 'unification', label: '남북 합의·동아시아 갈등' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as HistoryTab)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'timeline' && <TimelineAndOrderLab />}
      {activeTab === 'governments' && <ConstitutionAndGovLab />}
      {activeTab === 'unification' && <UnificationAndEastAsiaLab />}
    </div>
  );
};

/* ============================================================================
 * 1. 연표 탐색기 + 빈출 사건 순서 배열 퀴즈
 * ============================================================================ */
interface TimelineEvent {
  date: string;
  era: 'liberation' | 'war-50s' | 'park-80s' | 'modern';
  title: string;
  detail: string;
  trap: string;
}

const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    date: '1945. 8. 15.',
    era: 'liberation',
    title: '8·15 광복 · 조선 건국 준비 위원회',
    detail: '여운형·안재홍 중심 좌우 합작 결성, 38도선 경계 미군(직접)·소련군(간접) 분할 점령',
    trap: '미군정은 건준·임시 정부 모두 부인하고 직접 통치함',
  },
  {
    date: '1945. 12.',
    era: 'liberation',
    title: '모스크바 3국 외상 회의',
    detail: '임시 민주 정부 수립, 미소 공동 위원회 설치, 최고 5년 4개국 신탁 통치 논의',
    trap: '좌익은 초기 반대 → 총체 지지(찬탁) 선회 / 우익은 반탁 고수',
  },
  {
    date: '1946. 6.~10.',
    era: 'liberation',
    title: '정읍 발언 · 좌우 합작 위원회',
    detail: '1차 미소공위 결렬 후 이승만 정읍 발언(6월) → 여운형·김규식 좌우 합작 7원칙(10월, 유상 매입·무상 분배)',
    trap: '김구·이승만은 좌우 합작 위원회에 참여하지 않음',
  },
  {
    date: '1948. 4.~5.',
    era: 'liberation',
    title: '제주 4·3 사건 · 남북 협상 · 5·10 총선거',
    detail: '유엔 소총회 단독 선거 결의(1948.2) → 김구·김규식 평양 남북 협상(4월) → 5·10 총선(임기 2년 제헌 국회)',
    trap: '남북 협상은 5·10 총선 및 제헌 국회 출범 「이전」 사건',
  },
  {
    date: '1948. 8. 15.',
    era: 'liberation',
    title: '대한민국 정부 수립 (북: 9. 9.)',
    detail: '제헌 헌법 공포(7.17) → 반민법·반민 특위(9월) → 여수·순천 사건(10월) → 농지 개혁법(1949.6, 유상 매수·유상 분배·3정보)',
    trap: '대한민국 농지 개혁은 친일파 토지도 무상 몰수하지 않음',
  },
  {
    date: '1950. 6.~1953. 7.',
    era: 'war-50s',
    title: '6·25 전쟁과 정전 협정',
    detail: '애치슨 선언(1950.1) → 남침 → 낙동강 → 인천 상륙(9월) → 중국군 참전·1·4 후퇴 → 발췌 개헌(1952) → 반공 포로 석방 → 정전 협정 → 한미 상호 방위 조약(1953.10)',
    trap: '발췌 개헌(1952)은 전쟁 수행 중 임시 수도 부산에서 통과됨',
  },
  {
    date: '1954~1960',
    era: 'war-50s',
    title: '사사오입 개헌 · 진보당 사건 · 4·19 혁명',
    detail: '사사오입(1954, 초대 대통령 중임 제한 철폐) → 진보당 사건(1958)·경향신문 폐간(1959) → 3·15 부정 선거·김주열 → 4·19 혁명 → 장면 내각(내각 책임제)',
    trap: '경제 개발 5개년 계획을 먼저 수립한 것은 장면 내각(실행은 박정희)',
  },
  {
    date: '1961~1979',
    era: 'park-80s',
    title: '박정희 정부와 유신 체제',
    detail: '5·16(1961) → 6·3 시위(1964)·한일 협정(1965)·베트남 파병 → 3선 개헌(1969) → 전태일·새마을(1970) → 7·4 성명·유신 헌법(1972) → 1차 석유 파동(1973) → 3·1 구국 선언(1976) → YH·부마·10·26(1979)',
    trap: '3선 개헌(1969)은 직선제 유지 / 통일 주체 국민 회의 간선제는 유신(1972)',
  },
  {
    date: '1979~1987',
    era: 'park-80s',
    title: '신군부와 5·18 · 6월 민주 항쟁',
    detail: '12·12 사태(1979) → 서울의 봄·5·18 광주(1980) → 전두환(7년 단임 간선제·과외 금지·3저 호황) → 박종철·4·13 호헌·이한열 → 6·10 대회·6·29 선언(5년 단임 직선제)',
    trap: '과외 금지·본고사 폐지(1980)는 전두환(국보위), 고교 평준화(1973)는 박정희',
  },
  {
    date: '1988~2022',
    era: 'modern',
    title: '민주화 이후 · 외환 위기 · 남북 교류',
    detail: '노태우(3당 합당·유엔 동시 가입·남북 기본 합의서 1991) → 김영삼(금융 실명제·지방 자치 전면·OECD·IMF 신청 1997) → 김대중(평화적 정권 교체·금 모으기·6·15 선언 2000) → 노무현(개성 공단·10·4 선언 2007) → 문재인(판문점 선언 2018)',
    trap: '나진·선봉 특구 지정은 1991년! 1992년이 아님',
  },
];

interface OrderPuzzle {
  id: string;
  title: string;
  items: { id: string; label: string; year: string }[];
}

const ORDER_PUZZLES: OrderPuzzle[] = [
  {
    id: 'puz-1',
    title: '미션 1 · 광복~정부 수립 (1945~1949)',
    items: [
      { id: 'a', label: '모스크바 3국 외상 회의 결정', year: '1945.12' },
      { id: 'b', label: '이승만의 정읍 발언', year: '1946.06' },
      { id: 'c', label: '김구·김규식 평양 남북 협상', year: '1948.04' },
      { id: 'd', label: '5·10 총선거 및 제헌 국회 구성', year: '1948.05' },
      { id: 'e', label: '농지 개혁법 제정', year: '1949.06' },
    ],
  },
  {
    id: 'puz-2',
    title: '미션 2 · 6·25 전쟁과 이승만~박정희 (1950~1979)',
    items: [
      { id: 'a', label: '인천 상륙 작전 및 서울 수복', year: '1950.09' },
      { id: 'b', label: '부산 정치 파동 및 발췌 개헌', year: '1952.07' },
      { id: 'c', label: '3·15 부정 선거와 4·19 혁명', year: '1960.04' },
      { id: 'd', label: '대통령 3선 개헌 통과', year: '1969.09' },
      { id: 'e', label: 'YH 무역 사건 → 부마 민주 항쟁', year: '1979.08~10' },
    ],
  },
  {
    id: 'puz-3',
    title: '미션 3 · 6월 항쟁~현대 남북 관계 (1987~2018)',
    items: [
      { id: 'a', label: '4·13 호헌 조치와 6월 민주 항쟁', year: '1987.06' },
      { id: 'b', label: '남북 유엔 동시 가입 · 남북 기본 합의서', year: '1991' },
      { id: 'c', label: '김영삼 정부의 금융 실명제 실시', year: '1993.08' },
      { id: 'd', label: '최초 남북 정상 회담 (6·15 선언)', year: '2000.06' },
      { id: 'e', label: '판문점 선언 및 최초 북미 정상 회담', year: '2018' },
    ],
  },
];

const SHUFFLED_INDEX_MAP: Record<string, number[]> = {
  'puz-1': [2, 0, 4, 1, 3],
  'puz-2': [3, 1, 4, 0, 2],
  'puz-3': [1, 4, 0, 3, 2],
};

const TimelineAndOrderLab: React.FC = () => {
  const [eraFilter, setEraFilter] = useState<'all' | TimelineEvent['era']>('all');
  const [puzzleIdx, setPuzzleIdx] = useState<number>(0);
  const [pickedIds, setPickedIds] = useState<string[]>([]);

  const puzzle = ORDER_PUZZLES[puzzleIdx];
  const displayOrder = SHUFFLED_INDEX_MAP[puzzle.id] ?? [0, 1, 2, 3, 4];
  const orderedDisplayItems = displayOrder.map((i) => puzzle.items[i]);

  const handleTogglePick = (itemId: string) => {
    setPickedIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const isComplete = pickedIds.length === puzzle.items.length;
  const isAllCorrect =
    isComplete && puzzle.items.every((item, idx) => pickedIds[idx] === item.id);

  const filteredEvents =
    eraFilter === 'all'
      ? TIMELINE_EVENTS
      : TIMELINE_EVENTS.filter((ev) => ev.era === eraFilter);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 cols: Chronological Timeline Explorer */}
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-orange-700 dark:text-orange-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">시대별 핵심 연표 & 내신 함정 노트</h2>
          </div>
          <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
            {[
              { id: 'all', label: '전체' },
              { id: 'liberation', label: '광복·정부수립' },
              { id: 'war-50s', label: '6·25·1950s' },
              { id: 'park-80s', label: '1961~1987' },
              { id: 'modern', label: '1988~현대' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setEraFilter(f.id as 'all' | TimelineEvent['era'])}
                className={`px-2.5 py-1 rounded font-semibold cursor-pointer ${
                  eraFilter === f.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredEvents.map((ev) => (
            <div
              key={ev.date + ev.title}
              className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold text-orange-800 dark:text-orange-400 tabular-nums">
                  {ev.date}
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{ev.title}</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{ev.detail}</p>
              <div className="text-xs text-amber-900 dark:text-amber-200 bg-amber-50/80 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 rounded-md px-2.5 py-1.5">
                <strong>출제 함정:</strong> {ev.trap}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right 5 cols: Chronological Ordering Drill */}
      <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">사건 순서 배열 실전 훈련</h3>
            <button
              type="button"
              onClick={() => setPickedIds([])}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              다시 풀기
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            섞여 있는 사건 카드를 <strong>일어난 순서대로(①→⑤)</strong> 클릭해 보세요.
          </p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {ORDER_PUZZLES.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPuzzleIdx(idx);
                  setPickedIds([]);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
                  puzzleIdx === idx
                    ? 'bg-orange-50 dark:bg-orange-950/50 border-orange-300 dark:border-orange-700 text-orange-950 dark:text-orange-200'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                미션 {idx + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-700 dark:text-slate-300">{puzzle.title}</div>
          {orderedDisplayItems.map((item) => {
            const pickOrder = pickedIds.indexOf(item.id);
            const isPicked = pickOrder !== -1;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTogglePick(item.id)}
                className={`w-full p-3 rounded-lg border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  isPicked
                    ? 'bg-orange-50 dark:bg-orange-950/50 border-orange-300 dark:border-orange-700 text-slate-900 dark:text-slate-100'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span className="text-xs sm:text-sm font-medium">{item.label}</span>
                <span className="shrink-0 text-xs font-mono font-bold tabular-nums px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                  {isPicked ? `${pickOrder + 1}번째` : '선택'}
                </span>
              </button>
            );
          })}
        </div>

        {isComplete && (
          <div
            className={`p-4 rounded-xl border text-xs leading-relaxed space-y-2 ${
              isAllCorrect
                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-950 dark:text-rose-200'
            }`}
          >
            <div className="flex items-center gap-1.5 font-bold text-sm">
              <CheckCircle2 className="w-4 h-4" />
              {isAllCorrect
                ? '정확합니다! 시간 순서를 완벽하게 파악했습니다.'
                : '순서가 일부 어긋났습니다. 아래 정답 연표를 확인하고 다시 도전해 보세요.'}
            </div>
            <div className="space-y-1 pt-1">
              {puzzle.items.map((it, idx) => (
                <div key={it.id} className="font-mono tabular-nums">
                  {idx + 1}. [{it.year}] {it.label}
                </div>
              ))}
            </div>
            {puzzleIdx < ORDER_PUZZLES.length - 1 && isAllCorrect && (
              <button
                type="button"
                onClick={() => {
                  setPuzzleIdx(puzzleIdx + 1);
                  setPickedIds([]);
                }}
                className="inline-flex items-center gap-1.5 mt-1 px-3 py-1.5 rounded-lg bg-emerald-800 dark:bg-emerald-600 text-white font-semibold cursor-pointer hover:bg-emerald-700 dark:hover:bg-emerald-500"
              >
                다음 미션으로
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. 헌정사 개헌 · 역대 정부 핵심 비교기
 * ============================================================================ */
interface GovProfile {
  id: string;
  name: string;
  period: string;
  electionMethod: string;
  termRule: string;
  politics: string;
  economySociety: string;
  trap: string;
}

const GOV_PROFILES: GovProfile[] = [
  {
    id: 'syngman',
    name: '이승만 정부 (1948~1960)',
    period: '제헌 ~ 4·19 혁명',
    electionMethod: '국회 간선(1948) → 국민 직선(1952 발췌 개헌)',
    termRule: '4년 중임 → 초대 대통령 중임 제한 철폐(1954 사사오입)',
    politics: '반민 특위 방해·해체, 부산 정치 파동, 진보당 사건(1958), 경향신문 폐간(1959), 3·15 부정 선거 → 4·19 혁명 하야',
    economySociety: '농지 개혁법(1949, 유상 매수·유상 분배·3정보), 귀속 재산 처리법, 미국 원조 기반 삼백 산업(제분·제당·면방직)',
    trap: '발췌 개헌(직선제)은 6·25 전쟁 중(1952), 사사오입(중임 제한 철폐)은 정전 이후(1954)',
  },
  {
    id: 'jangmyun',
    name: '허정 과도 · 장면 내각 (1960~1961)',
    period: '4·19 혁명 ~ 5·16 군사 정변',
    electionMethod: '국회 내각 책임제 (대통령 윤보선·총리 장면)',
    termRule: '양원제 국회(민의원·참의원), 내각 책임제',
    politics: '시민의 부정 선거 처벌 요구·평화 통일 운동 분출, 민주당 신구파 갈등 속 5·16 군사 정변으로 붕괴',
    economySociety: '경제 개발 5개년 계획 최초 수립, 지방 자치제 실시, 공무원 공개 채용제, 국토 건설 사업',
    trap: '경제 개발 5개년 계획을 실행한 것은 박정희 정부지만, 계획안을 먼저 만든 것은 장면 내각',
  },
  {
    id: 'park',
    name: '박정희 정부 (1961~1979)',
    period: '5·16 군사 정변 ~ 10·26 사태',
    electionMethod: '국민 직선(1963·69) → 통일 주체 국민 회의 간선(1972 유신)',
    termRule: '4년(2기) → 3선 개헌(3기, 1969) → 유신(6년·무제한 중임)',
    politics: '6·3 시위·한일 협정(1965), 베트남 파병, 7·4 성명(1972), 긴급 조치·3·1 구국 선언, YH·부마 항쟁 → 10·26',
    economySociety: '1~4차 경제 개발 5개년 계획, 경공업(1960s)→중화학 공업(1970s), 경부고속국도·새마을 운동·전태일(1970), 고교 평준화',
    trap: '3선 개헌(1969)까지 직선제였고, 간선제 전환 + 국회 1/3 추천권은 1972년 유신 헌법',
  },
  {
    id: 'chun',
    name: '전두환 정부 (1980~1988)',
    period: '12·12·5·18 ~ 6월 항쟁',
    electionMethod: '대통령 선거인단 간선제 (1980 개헌)',
    termRule: '7년 단임제',
    politics: '12·12 사태, 5·17 비상계엄·5·18 광주 진압, 국보위·삼청 교육대·보도 지침, 유화 정책(통금 해제·프로 야구), 4·13 호헌 → 6월 항쟁·6·29 선언',
    economySociety: '중화학 중복 투자 조정, 3저 호황(1986~88, 첫 무역 흑자), 7·30 교육 개혁(과외 금지·본고사 폐지·졸업 정원제)',
    trap: '현행 5년 단임 직선제 개헌(1987)과 구분! 전두환 정부 헌법은 「7년 단임 간선제」',
  },
  {
    id: 'roh-tw',
    name: '노태우 정부 (1988~1993)',
    period: '9차 개헌 이후 첫 정부',
    electionMethod: '국민 직선제 (1987년 9차 개헌)',
    termRule: '5년 단임제 (현행 헌법 동일)',
    politics: '여소야대 청문회 → 3당 합당(민주 자유당, 1990), 북방 외교(소련·중국 수교), 남북 유엔 동시 가입·남북 기본 합의서(1991)',
    economySociety: '지방 의회 선거 부활(1991), 6·29 이후 시민 단체(경실련 등) 본격 등장',
    trap: '지방 의회만 부활(1991)한 것은 노태우, 자치단체장까지 전면 실시는 김영삼(1995)',
  },
  {
    id: 'kys',
    name: '김영삼 정부 (1993~1998)',
    period: '문민정부',
    electionMethod: '국민 직선제',
    termRule: '5년 단임제',
    politics: '군내 사조직 하나회 해체, 지방 자치제 전면 실시(1995), 역사 바로 세우기(조선 총독부 철거·전두환 노태우 처벌), 북핵 위기·김일성 사망으로 정상 회담 무산',
    economySociety: '금융 실명제(1993), OECD 가입(1996), 임기 말 1997년 외환 위기(IMF 구제 금융 신청)',
    trap: '외환 위기 「발생」은 김영삼 정부 말(1997.11~12), 「극복·조기 상환」은 김대중 정부',
  },
  {
    id: 'kdj',
    name: '김대중 정부 (1998~2003)',
    period: '국민의 정부 · 최초 여야 정권 교체',
    electionMethod: '국민 직선제',
    termRule: '5년 단임제',
    politics: '헌정 사상 최초 평화적 여야 정권 교체, 국가 인권 위원회 설립, 햇볕 정책·제1차 남북 정상 회담(6·15 선언, 2000)',
    economySociety: '기업·금융 구조 조정, 노사정 위원회(정리 해고제), 금 모으기 운동·IMF 조기 상환(2001), 국민 기초 생활 보장법, 비정규직 증가',
    trap: '최초 남북 정상 회담(2000)은 김대중, 최초 이산가족 고향 방문단 교환(1985)은 전두환 정부',
  },
  {
    id: 'roh-mh-after',
    name: '노무현 ~ 윤석열 정부 (2003~ )',
    period: '21세기 민주주의 성숙기',
    electionMethod: '국민 직선제',
    termRule: '5년 단임제',
    politics: '노무현(과거사 정리·세종시·한미 FTA 타결·10·4 선언) → 이명박(4대강·금강산 중단) → 박근혜(세월호·개성 공단 중단·촛불 탄핵 파면) → 문재인(판문점 선언·최초 북미 정상 회담) → 윤석열(여야 정권 교체)',
    economySociety: '호주제 폐지(2005 결정·2008 시행), 2008 세계 금융 위기 극복, 2018 GNI 3만 달러·고령 사회 진입, 양극화·저출산 과제',
    trap: '친일 반민족 행위 진상 규명 특별법(2004)과 호주제 폐지(2005)는 노무현 정부 시기',
  },
];

const ConstitutionAndGovLab: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('park');
  const current = GOV_PROFILES.find((g) => g.id === selectedId) ?? GOV_PROFILES[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 space-y-2">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <Scale className="w-4 h-4 text-orange-700 dark:text-orange-400" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">역대 정부·헌정사 선택</h2>
        </div>
        <div className="space-y-1.5">
          {GOV_PROFILES.map((gov) => (
            <button
              key={gov.id}
              type="button"
              onClick={() => setSelectedId(gov.id)}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                selectedId === gov.id
                  ? 'bg-orange-50 dark:bg-orange-950/50 border-orange-300 dark:border-orange-700 text-orange-950 dark:text-orange-200'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <div className="text-xs sm:text-sm font-bold">{gov.name}</div>
              <div className={`text-[11px] mt-0.5 ${selectedId === gov.id ? 'text-orange-800/80 dark:text-orange-300/80' : 'text-slate-500 dark:text-slate-400'}`}>
                {gov.period}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="text-xs font-mono font-bold text-orange-800 dark:text-orange-400">{current.period}</div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-1">{current.name}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">대통령 선출 방식</div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
              {current.electionMethod}
            </div>
          </div>
          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">임기 및 개헌·권력 구조</div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
              {current.termRule}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-lg bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
            <div className="text-xs font-bold text-orange-800 dark:text-orange-400 mb-1">정치·민주화·통일 정책</div>
            <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">{current.politics}</p>
          </div>
          <div className="p-4 rounded-lg bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
            <div className="text-xs font-bold text-sky-800 dark:text-sky-400 mb-1">경제·사회·교육·문화 변화</div>
            <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">{current.economySociety}</p>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-amber-50/80 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 text-xs sm:text-sm text-amber-950 dark:text-amber-200 leading-relaxed">
          <strong>내신 단골 함정 포인트:</strong> {current.trap}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. 남북 합의문 & 동아시아 갈등 비교기
 * ============================================================================ */
const UnificationAndEastAsiaLab: React.FC = () => {
  const [subMode, setSubMode] = useState<'south-north' | 'east-asia'>('south-north');
  const [selectedDocIdx, setSelectedDocIdx] = useState<number>(1);

  const docs = [
    {
      year: '1972. 7. 4.',
      title: '7·4 남북 공동 성명',
      gov: '박정희 정부',
      titleTag: '분단 이후 최초 통일 원칙 합의',
      clauses: ['자주·평화·민족적 대단결의 통일 3대 원칙 합의', '남북 조절 위원회 설치·운영 합의'],
      context: '닉슨 독트린·미중 화해 배경 속 남북 적십자 회담과 병행 추진되었으나, 남북 모두(유신 헌법·사회주의 헌법) 독재 체제 강화에 이용하는 한계가 있었습니다.',
    },
    {
      year: '1991. 12.',
      title: '남북 기본 합의서',
      gov: '노태우 정부',
      titleTag: '정부 간 최초의 공식 합의 문서',
      clauses: ['서로 상대방의 체제 인정 및 존중', '상호 불가침 및 다방면의 교류·협력 합의 (한반도 비핵화 공동 선언 별도 채택)'],
      context: '1991년 9월 남북한 유엔(UN) 동시 가입 직후 총리급 고위급 회담을 통해 채택되었습니다.',
    },
    {
      year: '2000. 6. 15.',
      title: '6·15 남북 공동 선언',
      gov: '김대중 정부',
      titleTag: '분단 이후 최초 남북 정상 회담',
      clauses: ['우리 민족끼리 힘을 합쳐 자주적 통일 해결', '남측 연합제안과 북측 낮은 단계 연방제안의 공통성 인정', '이산가족 상봉 정례화, 경의선 연결, 경제 협력 추진'],
      context: '정주영 소 떼 방북·금강산 관광(1998)으로 이어진 햇볕 정책의 결실로 평양에서 개최되었습니다.',
    },
    {
      year: '2007. 10. 4.',
      title: '10·4 남북 정상 선언',
      gov: '노무현 정부',
      titleTag: '제2차 남북 정상 회담',
      clauses: ['서해 평화 협력 특별 지대 설치 및 개성 공단 2단계 확대', '남북 경제 협력 사업 전면 확대 및 종전 선언 추진'],
      context: '노무현 정부 시기 개성 공단 가동과 경의선·동해선 철도·도로 연결 및 6자 회담의 흐름 속에서 발표되었습니다.',
    },
    {
      year: '2018. 4. 27.',
      title: '판문점 선언 (· 9월 평양 공동 선언)',
      gov: '문재인 정부',
      titleTag: '정전 협정 65주년·최초 북미 정상 회담 연계',
      clauses: ['완전한 비핵화를 통한 핵 없는 한반도 실현 목표 확인', '정전 협정의 평화 협정 전환 및 항구적 평화 체제 구축 합의'],
      context: '평창 동계 올림픽 단일팀 성사 이후 제3차 남북 정상 회담을 통해 발표되어, 2018년 6월 싱가포르 최초 북미 정상 회담으로 이어졌습니다.',
    },
  ];

  const doc = docs[selectedDocIdx];

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
          <Globe2 className="w-4 h-4 text-orange-700 dark:text-orange-400" />
          탐구 주제 선택
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => setSubMode('south-north')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              subMode === 'south-north'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            역대 남북 합의문 비교 (주제24)
          </button>
          <button
            type="button"
            onClick={() => setSubMode('east-asia')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              subMode === 'east-asia'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            동아시아 역사·영토 갈등 비교 (주제25)
          </button>
        </div>
      </div>

      {subMode === 'south-north' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 space-y-2">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 pb-2 border-b border-slate-100 dark:border-slate-800">
              합의 문건 선택
            </div>
            {docs.map((d, idx) => (
              <button
                key={d.title}
                type="button"
                onClick={() => setSelectedDocIdx(idx)}
                className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                  selectedDocIdx === idx
                    ? 'bg-orange-50 dark:bg-orange-950/50 border-orange-300 dark:border-orange-700 text-orange-950 dark:text-orange-200'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono font-bold tabular-nums text-orange-800 dark:text-orange-400">
                  <span>{d.year}</span>
                  <span className="font-sans text-slate-500 dark:text-slate-400">{d.gov}</span>
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1">{d.title}</div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5">
            <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="text-xs font-mono font-bold text-orange-800 dark:text-orange-400 tabular-nums">
                {doc.year} · {doc.gov} · {doc.titleTag}
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-1">{doc.title}</h2>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-300">핵심 합의 조항</div>
              <ul className="space-y-2">
                {doc.clauses.map((c) => (
                  <li
                    key={c}
                    className="p-3 rounded-lg bg-orange-50/40 dark:bg-orange-950/30 border border-orange-200/70 dark:border-orange-800/60 text-sm text-slate-800 dark:text-slate-200"
                  >
                    • {c}
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <strong>역사적 배경과 의미:</strong> {doc.context}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-4">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">1. 영토 갈등 정밀 비교 (쿠릴 vs 센카쿠)</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                프린트 112쪽 연습문제 2-(1) 함정 완벽 대비!
              </p>
            </div>
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">러시아 vs 일본 · 북방 4도 (쿠릴 열도 남부) & 사할린 남부</div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                • 사할린 남부는 러일 전쟁(1905)으로 일본이 차지했다가 <strong>제2차 세계 대전 후 소련이 차지함</strong><br />
                • 쿠릴 열도 남부 4개 섬(북방 4도) 역시 2차 대전 후 소련 차지 → 현재 <strong>러시아 실효 지배</strong>, 일본 반환 요구
              </p>
            </div>
            <div className="p-4 rounded-lg bg-orange-50/50 dark:bg-orange-950/35 border border-orange-200 dark:border-orange-800/70 space-y-1.5">
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">중국(대만) vs 일본 · 센카쿠 열도 (댜오위다오)</div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                • 청일 전쟁(1894~95) 이후 일본이 자국 영토에 편입<br />
                • 태평양 전쟁 패전 후 <strong>미국이 점령했다가 1972년 오키나와와 함께 일본에 반환</strong><br />
                • 현재 일본이 실효 지배 중이며 중국·타이완이 영유권 주장
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-4">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">2. 역사 갈등 & 동아시아 평화 연대 노력</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                중국 동북공정 · 일본 교과서 왜곡과 정부·민간 해결 노력
              </p>
            </div>
            <div className="space-y-2.5 text-xs leading-relaxed">
              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div className="font-bold text-slate-900 dark:text-slate-100 mb-1">중국 · 동북공정</div>
                <div className="text-slate-600 dark:text-slate-300">
                  현재 중국 국경 안의 모든 역사를 중국사로 보는 &lsquo;통일적 다민족 국가론&rsquo;을 바탕으로 고조선·고구려·발해 역사를 중국 지방 정권 역사로 왜곡
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div className="font-bold text-slate-900 dark:text-slate-100 mb-1">일본 · 역사 왜곡과 야스쿠니 신사 참배</div>
                <div className="text-slate-600 dark:text-slate-300">
                  역사 교과서 검정을 통해 침략 전쟁과 식민 지배를 미화하고 일본군 &lsquo;위안부&rsquo; 강제 동원 사실을 부정·축소
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70">
                <div className="font-bold text-emerald-950 dark:text-emerald-200 mb-1">정부·민간의 해결 노력</div>
                <div className="text-emerald-900 dark:text-emerald-300">
                  • 정부: 아세안+3(ASEAN+3), 동아시아 정상 회의, 한·중·일 정상 회의<br />
                  • 민간: 한·중·일 공동 역사 교재 편찬(『미래를 여는 역사』), 일본군 &lsquo;위안부&rsquo;·난징 대학살 진상 규명 연대, 문화·청소년 교류
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
