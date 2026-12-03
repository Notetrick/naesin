import React, { useEffect, useState } from 'react';
import {
  Play,
  RotateCcw,
  StepForward,
  AlertTriangle,
  CheckCircle2,
  Droplets,
  FlaskConical,
  ArrowRight,
} from 'lucide-react';
import { SubjectId, SubjectMeta, UnitId } from '../types/study';
import { ScienceBSimulators } from './ScienceBSimulators';
import { ScienceDSimulators } from './ScienceDSimulators';
import { HistorySimulators } from './HistorySimulators';

interface SimulatorLabViewProps {
  subjectMeta: SubjectMeta;
  activeUnitId: UnitId;
  onSwitchSubject: (subjectId: SubjectId) => void;
  onReturnToConcepts: () => void;
}

type SimKey = 'pyramid' | 'equilibrium' | 'wellplate' | 'diagnostics';

const unitToDefaultSim = (unitId: UnitId): SimKey => {
  const numeric = Number(unitId);
  if (numeric === 7) return 'pyramid';
  if (numeric === 8 || numeric === 9) return 'equilibrium';
  if (numeric === 10) return 'wellplate';
  return 'diagnostics';
};

export const SimulatorLabView: React.FC<SimulatorLabViewProps> = ({
  subjectMeta,
  activeUnitId,
  onSwitchSubject,
  onReturnToConcepts,
}) => {
  const [activeSim, setActiveSim] = useState<SimKey>(() => unitToDefaultSim(activeUnitId));

  useEffect(() => {
    setActiveSim(unitToDefaultSim(activeUnitId));
  }, [activeUnitId]);

  if (!subjectMeta.hasSimulators) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-8 sm:p-12 text-center space-y-5">
        <div className="mx-auto w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300">
          <FlaskConical className="w-6 h-6" />
        </div>
        <div className="space-y-2 max-w-lg mx-auto">
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {subjectMeta.title}에는 아직 등록된 탐구 시뮬레이터가 없습니다
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            현재 인터랙티브 탐구 시뮬레이터는 <strong>통합과학2 B</strong>, <strong>통합과학2 C</strong>, <strong>통합과학2 D</strong>, <strong>한국사</strong>에 탑재되어 있습니다. 추후 이 과목의 탐구 활동을 추가하면 이곳에 바로 연결됩니다.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onReturnToConcepts}
            className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            현재 과목 홈으로
          </button>
          <button
            type="button"
            onClick={() => onSwitchSubject('science-b')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            통합과학2 B 실험실 열기
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onSwitchSubject('science-d')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            통합과학2 D 실험실 열기
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onSwitchSubject('history')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            한국사 탐구실 열기
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onSwitchSubject('science-c')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-xs sm:text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors cursor-pointer"
          >
            통합과학2 C 실험실 열기
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  if (subjectMeta.id === 'science-b') {
    return <ScienceBSimulators activeUnitId={activeUnitId} />;
  }

  if (subjectMeta.id === 'science-d') {
    return <ScienceDSimulators activeUnitId={activeUnitId} />;
  }

  if (subjectMeta.id === 'history') {
    return <HistorySimulators activeUnitId={activeUnitId} />;
  }

  return (
    <div className="space-y-6">
      {/* Simulator Selector Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
            {subjectMeta.title} 인터랙티브 과학 실험실
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            변인을 직접 조절하며 생태계 평형과 감염병 진단·미래 과학 원리를 실험으로 확인하세요.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {[
            { id: 'pyramid', label: '7강 생태피라미드' },
            { id: 'equilibrium', label: '8강 평형·주기' },
            { id: 'wellplate', label: '10강 웰 플레이트 탐구' },
            { id: 'diagnostics', label: '10~11강 진단·미래과학' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSim(tab.id as SimKey)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeSim === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeSim === 'pyramid' && <PyramidSimulator />}
      {activeSim === 'equilibrium' && <EquilibriumSimulator />}
      {activeSim === 'wellplate' && <WellPlateSimulator />}
      {activeSim === 'diagnostics' && <DiagnosticsAndFutureSimulator />}
    </div>
  );
};

/* ============================================================================
 * 1. 7강 생태피라미드 & 에너지 효율 시뮬레이터
 * ============================================================================ */
const PyramidSimulator: React.FC = () => {
  const [producerEnergy, setProducerEnergy] = useState<number>(20000);
  const [efficiency, setEfficiency] = useState<number>(10);
  const [metricMode, setMetricMode] = useState<'energy' | 'biomass' | 'count'>('energy');
  const [invertTreeException, setInvertTreeException] = useState<boolean>(false);

  const e0 = producerEnergy;
  const e1 = Math.round(e0 * (efficiency / 100));
  const e2 = Math.round(e1 * (efficiency / 100));
  const e3 = Math.round(e2 * (efficiency / 100));

  const tiers = [
    {
      name: '3차 소비자 (매 / 상어)',
      energy: e3,
      heatLoss: Math.round(e3 * 0.85),
      biomass: Math.max(1, Math.round(e3 * 0.05)),
      count: invertTreeException ? 25 : Math.max(1, Math.round(e3 / 20)),
      widthPct: Math.max(14, Math.min(34, (e3 / e0) * 400 + 14)),
      barColor: 'bg-emerald-800 text-white',
    },
    {
      name: '2차 소비자 (비둘기 / 정어리)',
      energy: e2,
      heatLoss: e2 - e3,
      biomass: Math.max(5, Math.round(e2 * 0.06)),
      count: invertTreeException ? 340 : Math.max(4, Math.round(e2 / 12)),
      widthPct: Math.max(28, Math.min(54, (e2 / e0) * 180 + 28)),
      barColor: 'bg-emerald-600 text-white',
    },
    {
      name: '1차 소비자 (곤충 / 크릴)',
      energy: e1,
      heatLoss: e1 - e2,
      biomass: Math.max(25, Math.round(e1 * 0.08)),
      count: invertTreeException ? 18500 : Math.max(20, Math.round(e1 / 5)),
      widthPct: invertTreeException && metricMode === 'count' ? 92 : Math.max(48, Math.min(76, (e1 / e0) * 100 + 45)),
      barColor: 'bg-emerald-200 text-emerald-950',
    },
    {
      name: '생산자 (식물 / 식물플랑크톤)',
      energy: e0,
      heatLoss: e0 - e1,
      biomass: Math.round(e0 * 0.1),
      count: invertTreeException ? 1 : Math.round(e0 / 2),
      widthPct: invertTreeException && metricMode === 'count' ? 18 : 96,
      barColor: 'bg-emerald-100 text-emerald-950 border border-emerald-300',
    },
  ];

  const formatMetric = (t: (typeof tiers)[number]) => {
    if (metricMode === 'energy') return `${t.energy.toLocaleString()} kcal`;
    if (metricMode === 'biomass') return `${t.biomass.toLocaleString()} kg`;
    return `${t.count.toLocaleString()} 마리(그루)`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left 65% Stage */}
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              영양 단계별 피라미드 시각화 ({metricMode === 'energy' ? '에너지양' : metricMode === 'biomass' ? '생체량' : '개체수'})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {invertTreeException && metricMode === 'count'
                ? '예외 사례 활성: 거대한 나무 1그루에 수많은 진딧물이 서식하여 개체수 피라미드가 역전됨'
                : '하위 단계에서 열에너지 방출 후 나머지 일부만 상위 영양 단계로 전달됩니다.'}
            </p>
          </div>
        </div>

        <div className="my-8 flex flex-col items-center space-y-3">
          {tiers.map((t, idx) => (
            <div key={t.name} className="w-full flex flex-col items-center">
              {idx > 0 && (
                <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 my-0.5">
                  ↑ 전달 ({efficiency}%) · 생명활동 및 열에너지 방출
                </div>
              )}
              <div
                style={{ width: `${t.widthPct}%` }}
                className={`min-w-[200px] px-4 py-3.5 rounded-lg flex items-center justify-between gap-3 transition-all duration-200 ${t.barColor}`}
              >
                <span className="text-xs font-bold truncate">{t.name}</span>
                <span className="text-xs sm:text-sm font-mono font-semibold tabular-nums whitespace-nowrap">
                  {formatMetric(t)}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-slate-500 dark:text-slate-400">생산자 유입 에너지</div>
            <div className="mt-1 font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {e0.toLocaleString()} kcal
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-slate-500 dark:text-slate-400">1→2차 방출 열에너지</div>
            <div className="mt-1 font-mono font-bold text-rose-700 dark:text-rose-400 tabular-nums">
              {(e1 - e2).toLocaleString()} kcal
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-slate-500 dark:text-slate-400">3차 도달 비율</div>
            <div className="mt-1 font-mono font-bold text-emerald-800 dark:text-emerald-400 tabular-nums">
              {((e3 / e0) * 100).toFixed(2)}%
            </div>
          </div>
        </div>
      </div>

      {/* Right 35% Control & Concept Deck */}
      <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-6">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">실험 변인 조절</h3>

          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                <span>피라미드 지표 선택</span>
              </div>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                {[
                  { id: 'energy', label: '에너지양' },
                  { id: 'biomass', label: '생체량' },
                  { id: 'count', label: '개체수' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMetricMode(m.id as 'energy' | 'biomass' | 'count')}
                    className={`py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      metricMode === m.id
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium mb-1.5">
                <label htmlFor="producer-energy" className="text-slate-700 dark:text-slate-300 font-semibold">
                  생산자 저장 에너지 (광합성)
                </label>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {producerEnergy.toLocaleString()} kcal
                </span>
              </div>
              <input
                id="producer-energy"
                type="range"
                min={10000}
                max={40000}
                step={2000}
                value={producerEnergy}
                onChange={(e) => setProducerEnergy(Number(e.target.value))}
                className="w-full accent-emerald-700 dark:accent-emerald-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium mb-1.5">
                <label htmlFor="transfer-efficiency" className="text-slate-700 dark:text-slate-300 font-semibold">
                  영양 단계별 에너지 전달 효율
                </label>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {efficiency}%
                </span>
              </div>
              <input
                id="transfer-efficiency"
                type="range"
                min={5}
                max={20}
                step={1}
                value={efficiency}
                onChange={(e) => setEfficiency(Number(e.target.value))}
                className="w-full accent-emerald-700 dark:accent-emerald-400 cursor-pointer"
              />
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setInvertTreeException((prev) => !prev);
                  if (!invertTreeException) setMetricMode('count');
                }}
                className={`w-full px-3.5 py-2.5 rounded-lg border text-xs font-semibold text-left flex items-center justify-between transition-colors cursor-pointer ${
                  invertTreeException
                    ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-950 dark:text-amber-200'
                    : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>심화 예외: 큰 나무 1그루 + 진딧물 수만 마리</span>
                <span>{invertTreeException ? '적용 중' : '적용하기'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <div className="font-bold text-slate-900 dark:text-slate-100 text-xs">실시간 원리 해설</div>
          <p>
            현재 생산자가 저장한 <strong className="tabular-nums">{e0.toLocaleString()} kcal</strong> 중{' '}
            <strong className="tabular-nums">{efficiency}%</strong>인{' '}
            <strong className="tabular-nums">{e1.toLocaleString()} kcal</strong>만 1차 소비자에게 전달됩니다.
            나머지 <strong className="tabular-nums">{(e0 - e1).toLocaleString()} kcal</strong>는 생산자의 생명활동과{' '}
            <strong>열에너지</strong>로 방출됩니다.
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            * 큰 나무 예외를 켜면 개체수 피라미드는 역전되지만, 에너지 피라미드 모드로 바꾸면 여전히 정삼각형 피라미드를 유지함을 확인할 수 있습니다.
          </p>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. 8강 생태계 평형 회복 & 눈신토끼-스라소니 10년 주기 시뮬레이터
 * ============================================================================ */
const EquilibriumSimulator: React.FC = () => {
  const [subMode, setSubMode] = useState<'recovery' | 'cycle'>('recovery');
  const [step, setStep] = useState<number>(0);
  const [webComplexity, setWebComplexity] = useState<'complex' | 'simple'>('complex');
  const [yearIndex, setYearIndex] = useState<number>(4);

  const recoveryStages =
    webComplexity === 'complex'
      ? [
          {
            label: '0단계: 생태계 평형 상태',
            producer: 80,
            primary: 55,
            secondary: 30,
            desc: '생산자, 1차 소비자, 2차 소비자가 안정된 먹이그물 속에서 개체수 균형을 이루고 있습니다.',
          },
          {
            label: '1단계: 교란 발생 (1차 소비자 일시 증가)',
            producer: 80,
            primary: 88,
            secondary: 30,
            desc: '일시적 환경 변화로 1차 소비자의 개체수가 갑자기 증가해 생태계 평형이 깨졌습니다.',
          },
          {
            label: '2단계: 생산자 감소 · 2차 소비자 증가',
            producer: 48,
            primary: 82,
            secondary: 58,
            desc: '1차 소비자가 많이 먹어서 생산자는 감소하고, 먹이(1차 소비자)가 많아져서 2차 소비자는 증가합니다.',
          },
          {
            label: '3단계: 1차 소비자 감소',
            producer: 54,
            primary: 46,
            secondary: 56,
            desc: '증가한 2차 소비자가 1차 소비자를 많이 잡아먹으면서 1차 소비자의 개체수가 줄어듭니다.',
          },
          {
            label: '4단계: 2차 소비자 감소 · 생산자 증가',
            producer: 76,
            primary: 52,
            secondary: 32,
            desc: '먹이(1차 소비자)가 줄어 2차 소비자가 감소하고, 덜 잡아먹힌 생산자는 다시 증가합니다.',
          },
          {
            label: '5단계: 생태계 평형 회복 완료',
            producer: 80,
            primary: 55,
            secondary: 30,
            desc: '먹이 관계의 연쇄 조절 작용으로 시간이 지나 원래의 안정된 생태계 평형을 회복했습니다.',
          },
        ]
      : [
          {
            label: '0단계: 단순 먹이사슬 상태',
            producer: 80,
            primary: 55,
            secondary: 30,
            desc: '먹이 관계가 단순하여 대체 먹이가 없는 상태입니다.',
          },
          {
            label: '1단계: 교란 발생 (1차 소비자 급감/절멸)',
            producer: 82,
            primary: 8,
            secondary: 30,
            desc: '단순한 생태계에서 1차 소비자에 병해충이나 급격한 교란이 발생했습니다.',
          },
          {
            label: '2단계: 대체 먹이 부재로 2차 소비자 급감',
            producer: 96,
            primary: 4,
            secondary: 6,
            desc: '먹이그물이 단순해 다른 대체 먹이를 찾지 못한 2차 소비자도 연쇄적으로 급감합니다.',
          },
          {
            label: '3단계: 평형 회복 실패 · 생태계 붕괴 위험',
            producer: 98,
            primary: 2,
            secondary: 2,
            desc: '먹이 관계가 잘 형성되어 있지 않으면 일시적 변화에도 평형을 회복하지 못하고 파괴될 수 있습니다.',
          },
        ];

  const currentStage = recoveryStages[Math.min(step, recoveryStages.length - 1)];

  // 1850~1930 approximate cyclic dataset matching p.14 graph
  const cyclePoints = [
    { year: 1850, hare: 50, lynx: 3.5, note: '1단계: 눈신토끼 증가 시작' },
    { year: 1855, hare: 85, lynx: 5.2, note: '2단계: 먹이 증가로 스라소니 증가' },
    { year: 1860, hare: 65, lynx: 8.8, note: '2→3단계: 스라소니 정점 도달, 토끼 감소 전환' },
    { year: 1865, hare: 20, lynx: 4.0, note: '3→4단계: 토끼 급감 후 먹이 부족으로 스라소니 감소' },
    { year: 1872, hare: 92, lynx: 5.0, note: '5→1단계: 포식자 감소로 눈신토끼 다시 대폭 증가' },
    { year: 1877, hare: 55, lynx: 7.5, note: '2→3단계: 스라소니 증가 및 토끼 감소' },
    { year: 1885, hare: 118, lynx: 6.8, note: '1단계 정점: 눈신토끼 정점이 스라소니보다 먼저 나타남' },
    { year: 1890, hare: 30, lynx: 9.2, note: '3단계: 높은 포식 압력으로 눈신토끼 급감' },
    { year: 1898, hare: 88, lynx: 4.5, note: '5단계: 스라소니 감소 후 눈신토끼 회복' },
    { year: 1905, hare: 110, lynx: 8.4, note: '약 10년 주기의 반복적 포식-피식 변동' },
    { year: 1915, hare: 82, lynx: 7.1, note: '주기적 변동 유지' },
    { year: 1925, hare: 78, lynx: 5.8, note: '안정적인 생태계 평형 속 주기적 진동' },
  ];

  const activePoint = cyclePoints[yearIndex];

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm font-bold text-slate-900 dark:text-slate-100">8강 시뮬레이션 선택</div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => setSubMode('recovery')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              subMode === 'recovery'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            생태계 평형 회복 과정 (15쪽)
          </button>
          <button
            type="button"
            onClick={() => setSubMode('cycle')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              subMode === 'cycle'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            눈신토끼·스라소니 10년 주기 (14쪽)
          </button>
        </div>
      </div>

      {subMode === 'recovery' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 flex flex-col justify-between">
            <div className="pb-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">{currentStage.label}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  각 영양 단계의 막대 폭이 현재 개체수·생체량 상태를 나타냅니다.
                </p>
              </div>
              <span className="text-xs font-mono font-semibold text-emerald-800 dark:text-emerald-400 tabular-nums">
                STEP {step} / {recoveryStages.length - 1}
              </span>
            </div>

            <div className="my-8 flex flex-col items-center space-y-4">
              {[
                { label: '2차 소비자', val: currentStage.secondary, cls: 'bg-emerald-800 text-white' },
                { label: '1차 소비자', val: currentStage.primary, cls: 'bg-emerald-500 text-white' },
                { label: '생산자', val: currentStage.producer, cls: 'bg-emerald-100 text-emerald-950 border border-emerald-300' },
              ].map((row) => (
                <div key={row.label} className="w-full flex flex-col items-center">
                  <div
                    style={{ width: `${Math.max(18, row.val)}%` }}
                    className={`min-w-[140px] py-4 px-4 rounded-lg flex items-center justify-between transition-all duration-300 ${row.cls}`}
                  >
                    <span className="text-xs sm:text-sm font-bold">{row.label}</span>
                    <span className="text-xs font-mono font-semibold tabular-nums">
                      상대량 {row.val}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
              {currentStage.desc}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-6">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">먹이그물 복잡도 & 단계 진행</h3>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg mb-5">
                <button
                  type="button"
                  onClick={() => {
                    setWebComplexity('complex');
                    setStep(0);
                  }}
                  className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    webComplexity === 'complex'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  복잡한 먹이그물 (안정)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setWebComplexity('simple');
                    setStep(0);
                  }}
                  className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    webComplexity === 'simple'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  단순한 먹이사슬 (취약)
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setStep((s) => (s < recoveryStages.length - 1 ? s + 1 : 0))
                  }
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs sm:text-sm font-semibold hover:bg-slate-800 dark:hover:bg-white transition-colors cursor-pointer"
                >
                  <StepForward className="w-4 h-4" />
                  {step < recoveryStages.length - 1 ? '다음 단계 진행' : '처음부터 다시 보기'}
                </button>
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  aria-label="초기화"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">단계별 타임라인 바로가기</div>
              <div className="space-y-1.5">
                {recoveryStages.map((st, idx) => (
                  <button
                    key={st.label}
                    type="button"
                    onClick={() => setStep(idx)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs border transition-colors cursor-pointer ${
                      step === idx
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-950 dark:text-emerald-200 font-semibold'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 flex flex-col justify-between">
            <div className="pb-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  눈신토끼 vs 스라소니 개체수 주기 그래프 (1850~1925년)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  좌측 축(눈신토끼 ×1000)과 우측 축(스라소니 ×1000)의 단위 차이에 주목하세요!
                </p>
              </div>
            </div>

            <div className="my-4">
              <svg viewBox="0 0 540 240" className="w-full h-auto" role="img" aria-label="눈신토끼와 스라소니 주기적 변동 그래프">
                {/* Grid lines */}
                {[40, 80, 120, 160].map((y) => (
                  <line key={y} x1="50" y1={y} x2="490" y2={y} className="stroke-slate-200 dark:stroke-slate-700" strokeDasharray="3 3" />
                ))}
                {/* Axes */}
                <line x1="50" y1="20" x2="50" y2="195" className="stroke-slate-700 dark:stroke-slate-400" strokeWidth="1.5" />
                <line x1="490" y1="20" x2="490" y2="195" className="stroke-slate-700 dark:stroke-slate-400" strokeWidth="1.5" />
                <line x1="50" y1="195" x2="490" y2="195" className="stroke-slate-700 dark:stroke-slate-400" strokeWidth="1.5" />

                {/* Axis Labels */}
                <text x="8" y="24" fontSize="10" className="fill-emerald-600 dark:fill-emerald-400" fontWeight="600">160</text>
                <text x="8" y="110" fontSize="10" className="fill-emerald-600 dark:fill-emerald-400" fontWeight="600">80</text>
                <text x="16" y="195" fontSize="10" className="fill-emerald-600 dark:fill-emerald-400" fontWeight="600">0</text>
                <text x="498" y="24" fontSize="10" className="fill-amber-600 dark:fill-amber-400" fontWeight="600">12</text>
                <text x="498" y="110" fontSize="10" className="fill-amber-600 dark:fill-amber-400" fontWeight="600">6</text>
                <text x="498" y="195" fontSize="10" className="fill-amber-600 dark:fill-amber-400" fontWeight="600">0</text>

                {/* Hare polyline */}
                <polyline
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.5"
                  points={cyclePoints
                    .map((p, i) => {
                      const x = 60 + (i / (cyclePoints.length - 1)) * 420;
                      const y = 195 - (p.hare / 160) * 165;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
                {/* Lynx polyline */}
                <polyline
                  fill="none"
                  stroke="#D97706"
                  strokeWidth="2.5"
                  strokeDasharray="6 3"
                  points={cyclePoints
                    .map((p, i) => {
                      const x = 60 + (i / (cyclePoints.length - 1)) * 420;
                      const y = 195 - (p.lynx / 12) * 165;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />

                {/* Active cursor line & dots */}
                {(() => {
                  const x = 60 + (yearIndex / (cyclePoints.length - 1)) * 420;
                  const yHare = 195 - (activePoint.hare / 160) * 165;
                  const yLynx = 195 - (activePoint.lynx / 12) * 165;
                  return (
                    <g>
                      <line x1={x} y1="20" x2={x} y2="195" className="stroke-slate-900 dark:stroke-slate-100" strokeWidth="1.5" />
                      <circle cx={x} cy={yHare} r="5" fill="#059669" className="stroke-white dark:stroke-slate-900" strokeWidth="2" />
                      <circle cx={x} cy={yLynx} r="5" fill="#D97706" className="stroke-white dark:stroke-slate-900" strokeWidth="2" />
                    </g>
                  );
                })()}

                {/* X-axis years */}
                {cyclePoints.filter((_, i) => i % 2 === 0).map((p, idx) => {
                  const origIdx = idx * 2;
                  const x = 60 + (origIdx / (cyclePoints.length - 1)) * 420;
                  return (
                    <text key={p.year} x={x - 12} y="214" fontSize="10" className="fill-slate-600 dark:fill-slate-400">
                      {p.year}
                    </text>
                  );
                })}
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div className="flex items-center gap-4">
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">── 실선: 눈신토끼 (피식자, ×1000마리)</span>
                <span className="font-semibold text-amber-700 dark:text-amber-400">- - 점선: 스라소니 (포식자, ×1000마리)</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-2">
                <label htmlFor="year-scrubber" className="text-slate-700 dark:text-slate-300">
                  관찰 연도 이동
                </label>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {activePoint.year}년
                </span>
              </div>
              <input
                id="year-scrubber"
                type="range"
                min={0}
                max={cyclePoints.length - 1}
                value={yearIndex}
                onChange={(e) => setYearIndex(Number(e.target.value))}
                className="w-full accent-slate-900 dark:accent-slate-200 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70">
                <div className="text-xs text-emerald-800 dark:text-emerald-300 font-medium">눈신토끼 (피식자)</div>
                <div className="mt-1 text-lg font-mono font-bold text-emerald-950 dark:text-emerald-100 tabular-nums">
                  {(activePoint.hare * 1000).toLocaleString()} 마리
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70">
                <div className="text-xs text-amber-800 dark:text-amber-300 font-medium">스라소니 (포식자)</div>
                <div className="mt-1 text-lg font-mono font-bold text-amber-950 dark:text-amber-100 tabular-nums">
                  {(activePoint.lynx * 1000).toLocaleString()} 마리
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <div className="font-bold text-slate-900 dark:text-slate-100">{activePoint.note}</div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                그래프에서 두 선이 겹쳐 보이는 지점에서도 눈신토끼는 수만 마리, 스라소니는 수천 마리로 실제 개체수는 항상 피식자가 훨씬 많습니다.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 3. 10강 탐구: 감염병 진단 웰 플레이트 가상 실험실 (p.19)
 * ============================================================================ */
type WellSample = 'none' | 'negative-std' | 'positive-std' | 'person-a' | 'person-b';

const WellPlateSimulator: React.FC = () => {
  const [selectedTool, setSelectedTool] = useState<Exclude<WellSample, 'none'>>('negative-std');
  const [wells, setWells] = useState<Record<'A' | 'B' | 'C' | 'D', WellSample>>({
    A: 'none',
    B: 'none',
    C: 'none',
    D: 'none',
  });
  const [reagentAdded, setReagentAdded] = useState<boolean>(false);
  const [guessA, setGuessA] = useState<'infected' | 'healthy' | ''>('');
  const [guessB, setGuessB] = useState<'infected' | 'healthy' | ''>('');
  const [checkedResult, setCheckedResult] = useState<boolean>(false);

  const sampleMeta: Record<
    Exclude<WellSample, 'none'>,
    { label: string; isPositive: boolean; role: string }
  > = {
    'negative-std': { label: '음성 표준 시료', isPositive: false, role: '병원체 없음 (비감염 기준)' },
    'positive-std': { label: '양성 표준 시료', isPositive: true, role: '병원체 있음 (감염 기준)' },
    'person-a': { label: '사람 ㉠ 시료', isPositive: true, role: '실험 대상 1' },
    'person-b': { label: '사람 ㉡ 시료', isPositive: false, role: '실험 대상 2' },
  };

  const handleWellClick = (wellId: 'A' | 'B' | 'C' | 'D') => {
    setWells((prev) => ({ ...prev, [wellId]: selectedTool }));
    setCheckedResult(false);
  };

  const autoFillStandard = () => {
    setWells({
      A: 'negative-std',
      B: 'positive-std',
      C: 'person-a',
      D: 'person-b',
    });
    setReagentAdded(true);
    setCheckedResult(false);
  };

  const resetExperiment = () => {
    setWells({ A: 'none', B: 'none', C: 'none', D: 'none' });
    setReagentAdded(false);
    setGuessA('');
    setGuessB('');
    setCheckedResult(false);
  };

  const allFilled = Object.values(wells).every((v) => v !== 'none');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 flex flex-col justify-between">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              탐구: 4구 웰 플레이트(A~D) 감염병 진단 체험
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              오른쪽에서 시료를 선택한 뒤 각 홈(A~D)을 클릭해 점적하고 항체·발색 반응을 확인하세요.
            </p>
          </div>
          <button
            type="button"
            onClick={autoFillStandard}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/50 text-sky-900 dark:text-sky-200 hover:bg-sky-100 dark:hover:bg-sky-950/80 transition-colors cursor-pointer"
          >
            프린트 표준 배치 채우기
          </button>
        </div>

        {/* 2x2 Well Plate Tray */}
        <div className="my-6 mx-auto w-full max-w-md p-6 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600">
          <div className="grid grid-cols-2 gap-6">
            {(['A', 'B', 'C', 'D'] as const).map((wellId) => {
              const sample = wells[wellId];
              const meta = sample !== 'none' ? sampleMeta[sample] : null;
              const turnedRed = reagentAdded && meta?.isPositive;

              return (
                <button
                  key={wellId}
                  type="button"
                  onClick={() => handleWellClick(wellId)}
                  className="flex flex-col items-center p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-100"
                >
                  <div className="w-full flex items-center justify-between text-xs font-mono font-bold text-slate-500 dark:text-slate-400 mb-3">
                    <span>홈 {wellId}</span>
                    {reagentAdded && meta && (
                      <span
                        className={
                          turnedRed ? 'text-rose-700 dark:text-rose-400 font-bold' : 'text-slate-600 dark:text-slate-400 font-semibold'
                        }
                      >
                        {turnedRed ? '붉게 변함 (양성)' : '변화 X (음성)'}
                      </span>
                    )}
                  </div>

                  <div
                    className={`w-20 h-20 rounded-full border-4 flex items-center justify-center transition-colors duration-300 ${
                      sample === 'none'
                        ? 'bg-slate-50 dark:bg-slate-800 border-dashed border-slate-300 dark:border-slate-600 text-slate-400 dark:text-slate-500'
                        : turnedRed
                          ? 'bg-rose-500 border-rose-700 text-white'
                          : 'bg-sky-50 dark:bg-sky-950/60 border-slate-300 dark:border-sky-700 text-slate-700 dark:text-sky-200'
                    }`}
                  >
                    <span className="text-[11px] font-bold text-center px-1 leading-tight">
                      {sample === 'none' ? '빈 홈' : meta?.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={!allFilled}
            onClick={() => setReagentAdded(true)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              allFilled
                ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white cursor-pointer'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-500 cursor-not-allowed'
            }`}
          >
            <Droplets className="w-4 h-4" />
            {reagentAdded ? '진단 항체·발색 반응 완료' : '항체(발색) 시약 떨어뜨리기'}
          </button>

          <button
            type="button"
            onClick={resetExperiment}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            실험판 비우기
          </button>
        </div>
      </div>

      {/* Right Control & Diagnosis Check */}
      <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-6">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-2">1. 점적할 시료 선택 (스포이트)</h3>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(sampleMeta) as Array<Exclude<WellSample, 'none'>>).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedTool(key)}
                className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                  selectedTool === key
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                    : 'bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <div className="text-xs font-bold">{sampleMeta[key].label}</div>
                <div
                  className={`text-[11px] mt-0.5 ${
                    selectedTool === key ? 'text-slate-300 dark:text-slate-600' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {sampleMeta[key].role}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">2. 실험 결과 판독하기</h3>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-700 dark:text-slate-300">사람 ㉠ 판별:</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setGuessA('infected')}
                  className={`px-3 py-1.5 rounded border font-semibold cursor-pointer ${
                    guessA === 'infected'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  감염됨 (양성)
                </button>
                <button
                  type="button"
                  onClick={() => setGuessA('healthy')}
                  className={`px-3 py-1.5 rounded border font-semibold cursor-pointer ${
                    guessA === 'healthy'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  비감염 (음성)
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-700 dark:text-slate-300">사람 ㉡ 판별:</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setGuessB('infected')}
                  className={`px-3 py-1.5 rounded border font-semibold cursor-pointer ${
                    guessB === 'infected'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  감염됨 (양성)
                </button>
                <button
                  type="button"
                  onClick={() => setGuessB('healthy')}
                  className={`px-3 py-1.5 rounded border font-semibold cursor-pointer ${
                    guessB === 'healthy'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  비감염 (음성)
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={!reagentAdded || !guessA || !guessB}
            onClick={() => setCheckedResult(true)}
            className={`w-full py-2.5 rounded-lg text-xs font-semibold transition-colors ${
              reagentAdded && guessA && guessB
                ? 'bg-sky-700 dark:bg-sky-600 text-white hover:bg-sky-800 dark:hover:bg-sky-500 cursor-pointer'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-500 cursor-not-allowed'
            }`}
          >
            판별 결과 확인
          </button>

          {checkedResult && (
            <div
              className={`p-3.5 rounded-lg border text-xs leading-relaxed ${
                guessA === 'infected' && guessB === 'healthy'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-950 dark:text-rose-200'
              }`}
            >
              {guessA === 'infected' && guessB === 'healthy' ? (
                <>
                  <strong>정확합니다!</strong> 사람 ㉠(C)은 양성 표준 시료(B)처럼 붉게 변해{' '}
                  <strong>감염</strong>되었고, 사람 ㉡(D)은 음성 표준 시료(A)처럼 색 변화가 없어{' '}
                  <strong>비감염</strong>입니다. 항체가 병원체(항원)와 특이적으로 결합할 때만 발색 반응이 일어납니다.
                </>
              ) : (
                <>
                  <strong>다시 확인해 보세요.</strong> 양성 표준 시료(B)와 같은 붉은 색이 나타난 시료가 감염(양성)이고, 음성 표준 시료(A)처럼 색이 변하지 않은 시료가 비감염(음성)입니다.
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. 10~11강 진단법 조건 비교기 & 미래 문제 해결 매칭
 * ============================================================================ */
const DiagnosticsAndFutureSimulator: React.FC = () => {
  const [viralLoad, setViralLoad] = useState<number>(15);
  const [selectedProblem, setSelectedProblem] = useState<string>('plastic');
  const [matchedSolutions, setMatchedSolutions] = useState<Record<string, boolean>>({});

  const rapidDetects = viralLoad >= 40;
  const pcrDetects = viralLoad >= 5;
  const nanoDetects = viralLoad >= 2;

  const futureProblems = [
    {
      id: 'plastic',
      title: '해양오염을 일으키는 플라스틱',
      techs: [
        '분해 속도 빠른 플라스틱 제조 기술',
        '해류 시스템 이용 부유 플라스틱 장벽',
        '나노 크기 미세플라스틱 제거 친환경 필터',
        '식물성 플랑크톤 이용 플라스틱 분해 기술',
      ],
    },
    {
      id: 'wind',
      title: '해양 풍력 발전문제',
      techs: [
        '발전기 발생 소음과 진동을 줄이는 기술',
        '조류(새) 폐사를 줄이는 레이더 기술 및 타워 설계 개선',
      ],
    },
    {
      id: 'warming',
      title: '화석연료 사용으로 인한 지구 온난화',
      techs: [
        '오염 물질 배출량 저감 기술',
        '태양에너지 일부 반사 또는 이산화 탄소 인공 제거 기술',
      ],
    },
    {
      id: 'disaster',
      title: '자연재해 발생 (홍수·산불)',
      techs: [
        '인공지능(AI) 시스템 활용 홍수 피해 예측 및 산불 탐지',
        '드론 이용 안전 사고 예방 및 신속 효율적 산불 진화',
      ],
    },
  ];

  const activeProblem = futureProblems.find((p) => p.id === selectedProblem) ?? futureProblems[0];

  return (
    <div className="space-y-6">
      {/* Viral Load Diagnostic Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5">
          <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              감염병 진단법 민감도·비용 비교 시뮬레이터
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              체내 바이러스 농도를 조절해 신속항원검사(단백질), PCR(유전자 증폭), 나노바이오센서의 차이를 확인하세요.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                name: '신속항원검사',
                target: '바이러스 단백질',
                detected: rapidDetects,
                cost: '적음 (간편)',
                time: '약 15분',
                warning: !rapidDetects ? '병원체 양 부족 → 미검출(위음성) 위험' : '신속 선별 가능',
              },
              {
                name: '유전자증폭검사 (PCR)',
                target: '특정 유전자 (핵산)',
                detected: pcrDetects,
                cost: '많이 듦',
                time: '수 시간',
                warning: '핵산 대량 복제 → 조기·정밀 최종 진단',
              },
              {
                name: '나노바이오센서',
                target: '효소·항체 + 나노기술',
                detected: nanoDetects,
                cost: '기술 집약적',
                time: '초고속 센싱',
                warning: '극소량 병원체도 검출 가능',
              },
            ].map((method) => (
              <div
                key={method.name}
                className={`p-4 rounded-xl border flex flex-col justify-between space-y-3 ${
                  method.detected
                    ? 'bg-sky-50/60 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800/70'
                    : 'bg-amber-50/70 dark:bg-amber-950/45 border-amber-300 dark:border-amber-700'
                }`}
              >
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{method.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">표적: {method.target}</div>
                </div>

                <div className="py-2 border-y border-slate-200/70 dark:border-slate-700 flex items-center gap-1.5 text-xs font-bold">
                  {method.detected ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                      <span className="text-emerald-900 dark:text-emerald-300">검출 성공 (양성 판별)</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                      <span className="text-amber-900 dark:text-amber-300">미검출 (위음성 가능)</span>
                    </>
                  )}
                </div>

                <div className="text-xs space-y-1 text-slate-700 dark:text-slate-300">
                  <div>시간/비용: {method.time} · {method.cost}</div>
                  <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{method.warning}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">검체 내 바이러스 농도 조절</h3>
            <div>
              <div className="flex justify-between text-xs font-medium mb-2">
                <label htmlFor="viral-load" className="text-slate-700 dark:text-slate-300 font-semibold">
                  상대적 병원체 양 (농도)
                </label>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {viralLoad}% {viralLoad < 40 ? '(감염 초기 저농도)' : '(고농도)'}
                </span>
              </div>
              <input
                id="viral-load"
                type="range"
                min={5}
                max={95}
                step={5}
                value={viralLoad}
                onChange={(e) => setViralLoad(Number(e.target.value))}
                className="w-full accent-sky-700 dark:accent-sky-400 cursor-pointer"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setViralLoad(15)}
                className="flex-1 py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                잠복·초기 (15%)
              </button>
              <button
                type="button"
                onClick={() => setViralLoad(75)}
                className="flex-1 py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                증상 발현기 (75%)
              </button>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <strong>핵심 비교:</strong> 바이러스 농도가 40% 미만인 감염 초기에는{' '}
            <strong>신속항원검사</strong>에서 검출되지 않을 수 있습니다. 이 때문에 최종 확진 판정은
            적은 양의 핵산도 단시간에 대량 복제하는 <strong>유전자증폭검사(PCR)</strong>로 이루어집니다.
          </div>
        </div>
      </div>

      {/* 11강 미래 사회 문제 해결 매칭 보드 */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-4">
        <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            11강 미래 사회 문제별 과학 해결 기술 탐색기
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            문제를 클릭해 프린트 20쪽의 세부 해결 기술을 하나씩 확인하고 체크하세요.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          <div className="md:col-span-5 space-y-2">
            {futureProblems.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedProblem(p.id)}
                className={`w-full text-left px-4 py-3 rounded-lg border text-xs sm:text-sm font-semibold transition-colors cursor-pointer flex items-center justify-between ${
                  selectedProblem === p.id
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                    : 'bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>{p.title}</span>
                {matchedSolutions[p.id] && (
                  <CheckCircle2
                    className={`w-4 h-4 ${
                      selectedProblem === p.id ? 'text-emerald-400 dark:text-emerald-600' : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  />
                )}
              </button>
            ))}
          </div>

          <div className="md:col-span-7 p-5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                {activeProblem.title} — 해결 과학 기술
              </h3>
              <button
                type="button"
                onClick={() =>
                  setMatchedSolutions((prev) => ({
                    ...prev,
                    [activeProblem.id]: !prev[activeProblem.id],
                  }))
                }
                className="px-3 py-1 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
              >
                {matchedSolutions[activeProblem.id] ? '암기 완료됨' : '암기 체크'}
              </button>
            </div>
            <ul className="space-y-2.5 text-sm text-slate-800 dark:text-slate-200">
              {activeProblem.techs.map((t, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <Play className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400 mt-1 shrink-0" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
