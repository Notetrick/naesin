import React, { useEffect, useState } from 'react';
import { Lightbulb, Plus, RotateCcw, Thermometer } from 'lucide-react';
import { UnitId } from '../types/study';

interface ScienceBSimulatorsProps {
  activeUnitId: UnitId;
}

type SimBKey = 'titration' | 'wellplate-temp' | 'energy-lab';

const unitToDefaultBSim = (unitId: UnitId): SimBKey => {
  if (unitId === 'b-neutral-2') return 'wellplate-temp';
  if (unitId === 'b-energy-3') return 'energy-lab';
  return 'titration';
};

export const ScienceBSimulators: React.FC<ScienceBSimulatorsProps> = ({ activeUnitId }) => {
  const [activeSim, setActiveSim] = useState<SimBKey>(() => unitToDefaultBSim(activeUnitId));

  useEffect(() => {
    setActiveSim(unitToDefaultBSim(activeUnitId));
  }, [activeUnitId]);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
            통합과학2 B 인터랙티브 과학 실험실
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            중화 반응 이온 수 변화, 탐구 2 홈판 온도·전류 실험, 물질 변화 에너지 출입을 직접 실험해 보세요.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {[
            { id: 'titration', label: '02-1강 이온 수 변화' },
            { id: 'wellplate-temp', label: '02-2강 탐구 2 홈판 실험' },
            { id: 'energy-lab', label: '03강 에너지 출입 실험' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSim(tab.id as SimBKey)}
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

      {activeSim === 'titration' && <TitrationIonSimulator />}
      {activeSim === 'wellplate-temp' && <NeutralWellPlateSimulator />}
      {activeSim === 'energy-lab' && <EnergyTransferSimulator />}
    </div>
  );
};

/* ============================================================================
 * 1. 일정량 HCl(2N)에 NaOH 첨가 시 이온 수·액성·BTB 색 시뮬레이터
 * ============================================================================ */
const TitrationIonSimulator: React.FC = () => {
  const [naohAdded, setNaohAdded] = useState<number>(2); // 0..4 (in N units)

  const hPlus = Math.max(0, 2 - naohAdded);
  const clMinus = 2;
  const naPlus = naohAdded;
  const ohMinus = Math.max(0, naohAdded - 2);
  const waterCount = Math.min(2, naohAdded);
  const totalIons = hPlus + clMinus + naPlus + ohMinus;

  const nature =
    hPlus > 0
      ? { label: '산성', btb: '노란색', bg: 'bg-amber-100 border-amber-300 text-amber-950 dark:bg-amber-950/60 dark:border-amber-700 dark:text-amber-200' }
      : ohMinus > 0
        ? { label: '염기성', btb: '파란색', bg: 'bg-sky-100 border-sky-300 text-sky-950 dark:bg-sky-950/60 dark:border-sky-700 dark:text-sky-200' }
        : { label: '중성 (중화점)', btb: '초록색', bg: 'bg-emerald-100 border-emerald-300 text-emerald-950 dark:bg-emerald-950/60 dark:border-emerald-700 dark:text-emerald-200' };

  const cursorX = 50 + (naohAdded / 4) * 320;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5 flex flex-col justify-between">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              HCl(2N)에 NaOH 수용액({naohAdded}N) 첨가 시 이온 모형 & 그래프
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              중화점(2N) 전까지는 들어온 OH⁻이 H⁺을 없애고 Na⁺이 대신 채워 전체 이온 수가 4N으로 일정합니다.
            </p>
          </div>
          <div className={`px-3 py-1.5 rounded-lg border text-xs font-bold ${nature.bg}`}>
            {nature.label} · BTB {nature.btb}
          </div>
        </div>

        {/* Synchronized Graph */}
        <svg viewBox="0 0 420 205" className="w-full h-auto" role="img" aria-label="이온 수 변화 실시간 그래프">
          <line x1="50" y1="20" x2="50" y2="170" className="stroke-slate-700 dark:stroke-slate-400" strokeWidth="1.5" />
          <line x1="50" y1="170" x2="395" y2="170" className="stroke-slate-700 dark:stroke-slate-400" strokeWidth="1.5" />
          <line x1="210" y1="22" x2="210" y2="170" className="stroke-slate-300 dark:stroke-slate-600" strokeDasharray="4 4" />
          <text x="192" y="190" fontSize="10" fontWeight="700" className="fill-slate-900 dark:fill-slate-100">중화점(2N)</text>
          <text x="45" y="190" fontSize="10" className="fill-slate-500 dark:fill-slate-400">0</text>
          <text x="362" y="190" fontSize="10" className="fill-slate-500 dark:fill-slate-400">4N</text>
          <text x="16" y="102" fontSize="10" fontWeight="600" className="fill-slate-600 dark:fill-slate-400">2N</text>
          <text x="16" y="34" fontSize="10" fontWeight="600" className="fill-slate-600 dark:fill-slate-400">4N</text>

          {/* Cl- constant at 2N (y=98) */}
          <line x1="50" y1="98" x2="370" y2="98" stroke="#0284C7" strokeWidth="2.5" />
          <text x="374" y="102" fontSize="10" fontWeight="700" className="fill-sky-600 dark:fill-sky-400">Cl⁻</text>

          {/* Na+ 0..4N (170 -> 26) */}
          <line x1="50" y1="170" x2="370" y2="26" stroke="#059669" strokeWidth="2.5" />
          <text x="374" y="30" fontSize="10" fontWeight="700" className="fill-emerald-600 dark:fill-emerald-400">Na⁺</text>

          {/* H+ 2N->0 at 2N */}
          <polyline points="50,98 210,170 370,170" fill="none" stroke="#DC2626" strokeWidth="2.5" />
          <text x="108" y="118" fontSize="10" fontWeight="700" className="fill-red-600 dark:fill-red-400">H⁺</text>

          {/* OH- 0 until 2N -> 2N at 4N */}
          <polyline points="50,170 210,170 370,98" fill="none" stroke="#D97706" strokeWidth="2.5" strokeDasharray="5 3" />
          <text x="320" y="138" fontSize="10" fontWeight="700" className="fill-amber-600 dark:fill-amber-400">OH⁻</text>

          {/* Active Cursor */}
          <line x1={cursorX} y1="20" x2={cursorX} y2="170" className="stroke-slate-900 dark:stroke-slate-100" strokeWidth="1.5" />
          <circle cx={cursorX} cy={170 - (hPlus / 4) * 144} r="4.5" fill="#DC2626" className="stroke-white dark:stroke-slate-900" strokeWidth="1.5" />
          <circle cx={cursorX} cy={170 - (clMinus / 4) * 144} r="4.5" fill="#0284C7" className="stroke-white dark:stroke-slate-900" strokeWidth="1.5" />
          <circle cx={cursorX} cy={170 - (naPlus / 4) * 144} r="4.5" fill="#059669" className="stroke-white dark:stroke-slate-900" strokeWidth="1.5" />
          <circle cx={cursorX} cy={170 - (ohMinus / 4) * 144} r="4.5" fill="#D97706" className="stroke-white dark:stroke-slate-900" strokeWidth="1.5" />
        </svg>

        {/* Live Counts Strip */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-xs text-center tabular-nums">
          <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70">
            <div className="text-rose-700 dark:text-rose-300 font-semibold">H⁺</div>
            <div className="mt-0.5 font-mono font-bold text-rose-950 dark:text-rose-100">{hPlus}N</div>
          </div>
          <div className="p-2.5 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70">
            <div className="text-sky-700 dark:text-sky-300 font-semibold">Cl⁻</div>
            <div className="mt-0.5 font-mono font-bold text-sky-950 dark:text-sky-100">{clMinus}N</div>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70">
            <div className="text-emerald-700 dark:text-emerald-300 font-semibold">Na⁺</div>
            <div className="mt-0.5 font-mono font-bold text-emerald-950 dark:text-emerald-100">{naPlus}N</div>
          </div>
          <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70">
            <div className="text-amber-700 dark:text-amber-300 font-semibold">OH⁻</div>
            <div className="mt-0.5 font-mono font-bold text-amber-950 dark:text-amber-100">{ohMinus}N</div>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600">
            <div className="text-slate-600 dark:text-slate-300 font-semibold">전체 이온</div>
            <div className="mt-0.5 font-mono font-bold text-slate-950 dark:text-slate-100">{totalIons}N</div>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="text-slate-600 dark:text-slate-300 font-semibold">생성된 물</div>
            <div className="mt-0.5 font-mono font-bold text-slate-950 dark:text-slate-100">{waterCount}N</div>
          </div>
        </div>
      </div>

      {/* Right Control Panel */}
      <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-6">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">넣어 주는 NaOH 수용액 양 조절</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <label htmlFor="naoh-slider" className="text-slate-700 dark:text-slate-300">
                  첨가한 NaOH (초기 HCl = 2N)
                </label>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {naohAdded}N
                </span>
              </div>
              <input
                id="naoh-slider"
                type="range"
                min={0}
                max={4}
                step={1}
                value={naohAdded}
                onChange={(e) => setNaohAdded(Number(e.target.value))}
                className="w-full accent-sky-700 dark:accent-sky-400 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {[0, 1, 2, 3, 4].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setNaohAdded(val)}
                  className={`py-2 rounded-lg border text-xs font-mono font-semibold cursor-pointer transition-colors ${
                    naohAdded === val
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700'
                  }`}
                >
                  {val}N
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <div className="font-bold text-slate-900 dark:text-slate-100 text-xs">단계별 핵심 원리 해설</div>
          {naohAdded < 2 && (
            <p>
              아직 중화점(2N)에 도달하지 않아 <strong>H⁺({hPlus}N)</strong>이 남아 있는 <strong>산성</strong>입니다. 들어온 OH⁻ 1개당 H⁺ 1개가 사라지고 Na⁺ 1개가 대신 들어왔으므로 <strong>전체 이온 수는 4N으로 일정</strong>합니다.
            </p>
          )}
          {naohAdded === 2 && (
            <p>
              초기 H⁺(2N)과 넣은 OH⁻(2N)이 모두 반응하여 물 2N개가 생성된 <strong>중화점(중성)</strong>입니다. H⁺과 OH⁻은 0이지만 구경꾼 이온인 <strong>Na⁺(2N)과 Cl⁻(2N)</strong>이 남아 있어 <strong>전류가 흐릅니다.</strong>
            </p>
          )}
          {naohAdded > 2 && (
            <p>
              중화점 이후에는 반응할 H⁺이 없으므로 넣어 준 <strong>Na⁺({naPlus}N)</strong>과 <strong>OH⁻({ohMinus}N)</strong>이 모두 용액에 남습니다. 따라서 전체 이온 수가 <strong>{totalIons}N</strong>으로 크게 증가합니다.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. 탐구 2: 홈판 A~E BTB·온도·전류·추가 적가 실험실
 * ============================================================================ */
const NeutralWellPlateSimulator: React.FC = () => {
  const baseWells = [
    { id: 'A' as const, hcl: 2, naoh: 10 },
    { id: 'B' as const, hcl: 4, naoh: 8 },
    { id: 'C' as const, hcl: 6, naoh: 6 },
    { id: 'D' as const, hcl: 8, naoh: 4 },
    { id: 'E' as const, hcl: 10, naoh: 2 },
  ];

  const [selectedId, setSelectedId] = useState<'A' | 'B' | 'C' | 'D' | 'E'>('C');
  const [extraNaohOnE, setExtraNaohOnE] = useState<number>(0);

  const selectedBase = baseWells.find((w) => w.id === selectedId) ?? baseWells[2];
  const effectiveNaoh = selectedBase.id === 'E' ? selectedBase.naoh + extraNaohOnE : selectedBase.naoh;
  const effectiveHcl = selectedBase.hcl;
  const totalVol = effectiveHcl + effectiveNaoh;
  const reactedVol = Math.min(effectiveHcl, effectiveNaoh);
  // Base temperature 23C + (reactedVol / totalVol) * 12
  const temp = Number((23 + (reactedVol / totalVol) * 12).toFixed(1));
  const remH = Math.max(0, effectiveHcl - effectiveNaoh);
  const remOH = Math.max(0, effectiveNaoh - effectiveHcl);

  const nature =
    remH > 0
      ? { label: '산성', btb: '노란색', circle: 'bg-amber-400 text-slate-900 border-amber-500' }
      : remOH > 0
        ? { label: '염기성', btb: '파란색', circle: 'bg-sky-600 text-white border-sky-700' }
        : { label: '중성 (완전 중화)', btb: '초록색', circle: 'bg-emerald-600 text-white border-emerald-700' };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5 flex flex-col justify-between">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              탐구 2: 홈판 A~E 선택 및 BTB·온도·전류 측정
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              각 홈판을 클릭해 혼합 용액의 최고 온도, BTB 색, 전기 전도 여부를 확인하세요.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-xs font-bold text-amber-950 dark:text-amber-200">
            <Lightbulb className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            전류 흐름 (Na⁺, Cl⁻ 이온 존재)
          </div>
        </div>

        {/* 5 Well Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {baseWells.map((w) => {
            const isSel = selectedId === w.id;
            const eNaoh = w.id === 'E' ? w.naoh + extraNaohOnE : w.naoh;
            const rVol = Math.min(w.hcl, eNaoh);
            const tVal = Number((23 + (rVol / (w.hcl + eNaoh)) * 12).toFixed(1));
            const wNature =
              w.hcl > eNaoh
                ? { btb: '노란색', cls: 'bg-amber-400 text-slate-900' }
                : eNaoh > w.hcl
                  ? { btb: '파란색', cls: 'bg-sky-600 text-white' }
                  : { btb: '초록색', cls: 'bg-emerald-600 text-white' };

            return (
              <button
                key={w.id}
                type="button"
                onClick={() => setSelectedId(w.id)}
                className={`p-3.5 rounded-xl border text-center flex flex-col items-center gap-2 transition-colors cursor-pointer ${
                  isSel
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                    : 'bg-slate-50 text-slate-900 border-slate-200 hover:bg-slate-100 dark:bg-slate-800/80 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-800'
                }`}
              >
                <span className="text-xs font-mono font-bold">홈판 {w.id}</span>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-[11px] font-bold border border-black/15 ${wNature.cls}`}>
                  {wNature.btb}
                </div>
                <span className="text-xs font-mono tabular-nums">{tVal}℃</span>
                <span className={`text-[11px] font-mono tabular-nums ${isSel ? 'text-slate-300 dark:text-slate-600' : 'text-slate-500 dark:text-slate-400'}`}>
                  {w.hcl}+{eNaoh}mL
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Well Inspection Box */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
          <div>
            <div className="text-slate-500 dark:text-slate-400">선택 홈판 / 액성</div>
            <div className="mt-1 font-bold text-slate-900 dark:text-slate-100">
              {selectedId} · {nature.label}
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">최고 온도</div>
            <div className="mt-1 font-mono font-bold text-rose-700 dark:text-rose-400">{temp}℃</div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">생성된 물의 양</div>
            <div className="mt-1 font-mono font-bold text-slate-900 dark:text-slate-100">{reactedVol} 단위</div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">존재하는 이온</div>
            <div className="mt-1 font-bold text-slate-900 dark:text-slate-100">
              Na⁺, Cl⁻{remH > 0 ? ', H⁺' : remOH > 0 ? ', OH⁻' : ' (전류 흐름!)'}
            </div>
          </div>
        </div>
      </div>

      {/* Right Control Panel */}
      <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-2">
            확인문제 5-(⑤) 체험: 홈판 E에 NaOH 추가하기
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
            홈판 E(HCl 10 mL + NaOH 2 mL)에는 반응하지 않은 <strong>H⁺(8단위)</strong>이 남아 있습니다. 여기에 NaOH를 추가하면 온도와 BTB 색이 어떻게 변하는지 확인해 보세요.
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedId('E');
                setExtraNaohOnE((prev) => Math.min(8, prev + 2));
              }}
              disabled={extraNaohOnE >= 8}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                extraNaohOnE < 8
                  ? 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white cursor-pointer'
                  : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500 cursor-not-allowed'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              E에 NaOH 2 mL 추가 (현재 +{extraNaohOnE} mL)
            </button>
            <button
              type="button"
              onClick={() => setExtraNaohOnE(0)}
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="초기화"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <div className="font-bold text-slate-900 dark:text-slate-100 text-xs">내신 출제 포인트 요약</div>
          <ul className="space-y-1.5 text-xs">
            <li>• <strong>C가 최고 온도(29℃)인 이유:</strong> 반응하는 H⁺과 OH⁻의 수가 가장 많아 중화열이 최대이기 때문입니다.</li>
            <li>• <strong>B와 D의 비교:</strong> 액성은 다르지만(파란색 vs 노란색) 반응한 양이 4 mL로 같아 <strong>생성된 물의 양과 온도(27℃)가 같습니다.</strong></li>
            <li>• <strong>C에 전류가 흐르는 이유:</strong> H⁺과 OH⁻은 없지만 구경꾼 이온 <strong>Na⁺, Cl⁻</strong>이 남아 있기 때문입니다.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. 물질 변화와 에너지 출입(발열/흡열) 시뮬레이터
 * ============================================================================ */
const EnergyTransferSimulator: React.FC = () => {
  const scenarios = [
    {
      id: 'shower',
      title: '소나기 전 수증기 응결',
      changeType: '물리 변화 (기체 → 액체)',
      direction: 'release' as const,
      tempDelta: '+6℃',
      finalTemp: 26,
      detail: '수증기가 물로 상태 변화(응결)하면서 주변으로 열에너지를 방출해 날씨가 후덥지근해집니다.',
    },
    {
      id: 'road',
      title: '더운 날 도로에 물 뿌리기',
      changeType: '물리 변화 (액체 → 기체)',
      direction: 'absorb' as const,
      tempDelta: '-5℃',
      finalTemp: 15,
      detail: '물이 수증기로 기화하면서 주변의 열에너지를 흡수하므로 주변 온도가 낮아져 시원해집니다.',
    },
    {
      id: 'orchard',
      title: '과수원 개화 시기 물 뿌리기',
      changeType: '물리 변화 (액체 → 고체)',
      direction: 'release' as const,
      tempDelta: '+4℃',
      finalTemp: 24,
      detail: '물이 얼음으로 응고할 때 열에너지를 방출해 과수원 꽃눈의 냉해를 예방합니다.',
    },
    {
      id: 'icepack',
      title: '신선식품 얼음주머니',
      changeType: '물리 변화 (고체 → 액체)',
      direction: 'absorb' as const,
      tempDelta: '-7℃',
      finalTemp: 13,
      detail: '얼음이 물로 융해되면서 상자 내부의 열에너지를 흡수해 신선도를 유지합니다.',
    },
    {
      id: 'handwarmer',
      title: '일회용 손난로 (철 가루 산화)',
      changeType: '화학 변화 (철 + 산소)',
      direction: 'release' as const,
      tempDelta: '+18℃',
      finalTemp: 38,
      detail: '철 가루가 공기 중 산소와 반응할 때 열에너지를 방출하여 주변이 따뜻해집니다.',
    },
    {
      id: 'barium',
      title: '질산 암모늄 + 수산화 바륨 반응',
      changeType: '화학 변화 (흡열 반응)',
      direction: 'absorb' as const,
      tempDelta: '-15℃',
      finalTemp: 5,
      detail: '반응 시 주변으로부터 열에너지를 강하게 흡수해 플라스크 아래 젖은 나무판 물이 얼 정도가 됩니다.',
    },
    {
      id: 'baking',
      title: '제빵 소다(NaHCO₃) 빵 굽기',
      changeType: '화학 변화 (열분해)',
      direction: 'absorb' as const,
      tempDelta: '-4℃',
      finalTemp: 16,
      detail: '제빵 소다의 주성분인 탄산수소 나트륨이 열에너지를 흡수해 분해되면서 기체가 생겨 반죽이 부풉니다.',
    },
    {
      id: 'typhoon',
      title: '태풍의 발달 (수증기 응결)',
      changeType: '지구 현상 (기체 → 액체)',
      direction: 'release' as const,
      tempDelta: '+9℃',
      finalTemp: 29,
      detail: '바다에서 태양 에너지를 흡수해 증발한 수증기가 상공에서 물로 응결하며 열에너지를 방출해 태풍이 발달합니다.',
    },
  ];

  const [selectedId, setSelectedId] = useState<string>('shower');
  const active = scenarios.find((s) => s.id === selectedId) ?? scenarios[0];
  const isRelease = active.direction === 'release';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5 flex flex-col justify-between">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {active.title} — 열에너지 출입과 주변 온도 변화
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{active.changeType}</p>
        </div>

        {/* Heat Flow Visual */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center py-4">
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-center space-y-1">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">물질 변화 계</div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{active.title}</div>
          </div>

          <div
            className={`p-4 rounded-xl border text-center space-y-1 ${
              isRelease
                ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/70 text-rose-900 dark:text-rose-200'
                : 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800/70 text-sky-900 dark:text-sky-200'
            }`}
          >
            <div className="text-xs font-bold">
              {isRelease ? '열에너지 방출 ──→' : '←── 열에너지 흡수'}
            </div>
            <div className="text-[11px]">
              {isRelease ? '주변으로 열을 내보냄' : '주변에서 열을 빼앗음'}
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-center space-y-1">
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <Thermometer className="w-3.5 h-3.5" />
              주변 온도 (초기 20℃)
            </div>
            <div
              className={`text-xl font-mono font-bold tabular-nums ${
                isRelease ? 'text-rose-700 dark:text-rose-400' : 'text-sky-700 dark:text-sky-400'
              }`}
            >
              {active.finalTemp}℃ ({active.tempDelta})
            </div>
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {isRelease ? '주변 온도 높아짐 (↑)' : '주변 온도 낮아짐 (↓)'}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
          <strong>원리 설명:</strong> {active.detail}
        </div>
      </div>

      <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-2">활동지 5쪽 사례 선택</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
          {scenarios.map((sc) => {
            const activeItem = sc.id === selectedId;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSelectedId(sc.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                  activeItem
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100 dark:bg-slate-800/80 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-800'
                }`}
              >
                <span className="font-semibold">{sc.title}</span>
                <span
                  className={`font-mono text-[11px] shrink-0 ${
                    activeItem
                      ? 'text-slate-300 dark:text-slate-600'
                      : sc.direction === 'release'
                        ? 'text-rose-700 dark:text-rose-400'
                        : 'text-sky-700 dark:text-sky-400'
                  }`}
                >
                  {sc.direction === 'release' ? '방출 (↑)' : '흡수 (↓)'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
