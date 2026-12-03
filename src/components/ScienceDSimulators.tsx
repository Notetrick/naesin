import React, { useEffect, useState } from 'react';
import { CheckCircle2, CloudRain, Flame, RotateCcw, Sun, Wind } from 'lucide-react';
import { UnitId } from '../types/study';

interface ScienceDSimulatorsProps {
  activeUnitId: UnitId;
}

type SimDKey = 'heat-budget' | 'global-warming' | 'elnino-desert';

const unitToDefaultDSim = (unitId: UnitId): SimDKey => {
  if (unitId === 'd-warming-2') return 'global-warming';
  if (unitId === 'd-elnino-3') return 'elnino-desert';
  return 'heat-budget';
};

export const ScienceDSimulators: React.FC<ScienceDSimulatorsProps> = ({ activeUnitId }) => {
  const [activeSim, setActiveSim] = useState<SimDKey>(() => unitToDefaultDSim(activeUnitId));

  useEffect(() => {
    setActiveSim(unitToDefaultDSim(activeUnitId));
  }, [activeUnitId]);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
            통합과학2 D 인터랙티브 지구환경 실험실
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            지구 열수지 복사 평형, 온실 기체·온난화 되먹임, 엘니뇨·라니냐와 위도 30° 사막화를 직접 실험해 보세요.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {[
            { id: 'heat-budget', label: '03-1강 열수지·복사 평형' },
            { id: 'global-warming', label: '03-2강 지구 온난화' },
            { id: 'elnino-desert', label: '03-3강 엘니뇨·사막화' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSim(tab.id as SimDKey)}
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

      {activeSim === 'heat-budget' && <HeatBudgetSimulator />}
      {activeSim === 'global-warming' && <GlobalWarmingSimulator />}
      {activeSim === 'elnino-desert' && <ElNinoDesertSimulator />}
    </div>
  );
};

/* ============================================================================
 * 1. 지구 열수지(100·156·145) & 대기 유무 복사 평형 실험실
 * ============================================================================ */
const HeatBudgetSimulator: React.FC = () => {
  const [atmMode, setAtmMode] = useState<'none' | 'current' | 'enhanced'>('current');
  const [guessX, setGuessX] = useState<string>('');
  const [checkedX, setCheckedX] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const config =
    atmMode === 'none'
      ? {
          title: '대기가 없을 때 (달·대기 제거 가정)',
          tempC: -18,
          tempK: 255,
          albedo: 30,
          atmAbsorbSolar: 0,
          surfaceAbsorbSolar: 70,
          surfaceDirectSpace: 70,
          surfaceToAtm: 0,
          atmSpaceOut: 0,
          atmReRadiate: 0,
          atmTotal: 0,
          surfaceTotal: 70,
          note: '대기가 없어도 흡수한 태양 복사(70)와 방출하는 지구 복사(70)가 같아 약 -18℃에서 복사 평형을 이룹니다.',
        }
      : atmMode === 'current'
        ? {
            title: '현재 대기 (학습지 6쪽 · 수정 표준 열수지)',
            tempC: 15,
            tempK: 288,
            albedo: 30,
            atmAbsorbSolar: 23,
            surfaceAbsorbSolar: 47,
            surfaceDirectSpace: 12,
            surfaceToAtm: 133,
            atmSpaceOut: 58,
            atmReRadiate: 98,
            atmTotal: 156,
            surfaceTotal: 145,
            note: '지표면 방출 145 단위 중 133 단위가 대기에 흡수되어 지표로 98 단위만큼 재복사하므로 약 15℃(288K)에서 복사 평형을 이룹니다.',
          }
        : {
            title: '온실 기체 증가 후 새 평형 (온실 효과 강화)',
            tempC: 18,
            tempK: 291,
            albedo: 28,
            atmAbsorbSolar: 24,
            surfaceAbsorbSolar: 48,
            surfaceDirectSpace: 9,
            surfaceToAtm: 147,
            atmSpaceOut: 63,
            atmReRadiate: 108,
            atmTotal: 171,
            surfaceTotal: 156,
            note: '온실 기체 농도가 늘어나면 지표면과 대기가 주고받는 에너지양(133→147, 재복사 98→108)이 증가해 더 높은 평균 기온에서 새 평형에 도달합니다.',
          };

  const handleCheckX = () => {
    const val = Number(guessX.trim());
    if (val === 98) {
      setCheckedX('correct');
    } else {
      setCheckedX('wrong');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5 flex flex-col justify-between">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">{config.title}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              세 가지 대기 조건에서도 모두 &ldquo;우주 유입(100) = 반사 + 지구 복사 방출(100)&rdquo;이 성립합니다.
            </p>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800/70 text-xs font-mono font-bold text-sky-900 dark:text-sky-200 tabular-nums">
            평형 온도: 약 {config.tempC}℃ ({config.tempK}K)
          </div>
        </div>

        <svg viewBox="0 0 540 250" className="w-full h-auto" role="img" aria-label="지구 열수지 에너지 흐름도">
          <rect x="0" y="0" width="540" height="250" rx="10" className="fill-slate-50 dark:fill-slate-800/90" />
          {/* Space boundary */}
          <text x="16" y="22" fontSize="11" fontWeight="700" className="fill-slate-700 dark:fill-slate-200">우주 (태양 입사 = 100)</text>

          {/* Atmosphere layer */}
          {atmMode !== 'none' && (
            <rect x="14" y="66" width="512" height="96" rx="8" className="fill-sky-100 dark:fill-sky-950/80 stroke-sky-300 dark:stroke-sky-700" strokeWidth="1.5" />
          )}
          <text x="24" y="88" fontSize="11" fontWeight="700" className={atmMode === 'none' ? 'fill-slate-400 dark:fill-slate-500' : 'fill-sky-700 dark:fill-sky-300'}>
            {atmMode === 'none' ? '대기 없음 (투명 진공)' : `대기 영역 (총 흡수 ${config.atmTotal} = 총 방출 ${config.atmTotal})`}
          </text>

          {/* Surface layer */}
          <rect x="14" y="184" width="512" height="52" rx="8" className="fill-emerald-100 dark:fill-emerald-950/75 stroke-emerald-300 dark:stroke-emerald-700" strokeWidth="1.5" />
          <text x="24" y="214" fontSize="11" fontWeight="700" className="fill-emerald-950 dark:fill-emerald-200">
            지표면 (총 흡수 {config.surfaceTotal} = 총 방출 {config.surfaceTotal})
          </text>

          {/* Solar In */}
          <line x1="78" y1="30" x2="78" y2="182" stroke="#D97706" strokeWidth="5" />
          <polygon points="78,186 72,175 84,175" fill="#D97706" />
          <text x="34" y="54" fontSize="11" fontWeight="700" className="fill-amber-700 dark:fill-amber-300">태양 100</text>
          {atmMode !== 'none' && (
            <text x="86" y="120" fontSize="11" fontWeight="700" className="fill-amber-700 dark:fill-amber-300">
              대기 흡수 {config.atmAbsorbSolar}
            </text>
          )}
          <text x="86" y="176" fontSize="11" fontWeight="700" className="fill-amber-700 dark:fill-amber-300">
            지표 흡수 {config.surfaceAbsorbSolar}
          </text>

          {/* Reflection */}
          <line x1="175" y1="182" x2="195" y2="30" stroke="#F59E0B" strokeWidth="3.5" strokeDasharray="5 3" />
          <polygon points="195,24 188,35 200,36" fill="#F59E0B" />
          <text x="200" y="50" fontSize="11" fontWeight="700" className="fill-amber-600 dark:fill-amber-300">
            반사·산란 {config.albedo}
          </text>

          {/* Direct surface loss to space */}
          <line x1="295" y1="182" x2="295" y2="32" stroke="#DC2626" strokeWidth="3" />
          <polygon points="295,26 289,37 301,37" fill="#DC2626" />
          <text x="303" y="50" fontSize="11" fontWeight="700" className="fill-red-700 dark:fill-red-400">
            우주 직접 {config.surfaceDirectSpace}
          </text>

          {/* Surface to Atmosphere & Re-radiation */}
          {atmMode !== 'none' && (
            <>
              <line x1="365" y1="182" x2="365" y2="128" stroke="#E11D48" strokeWidth="4.5" />
              <polygon points="365,122 359,133 371,133" fill="#E11D48" />
              <text x="315" y="156" fontSize="10.5" fontWeight="700" className="fill-rose-800 dark:fill-rose-300">
                지표→대기 {config.surfaceToAtm}
              </text>

              <line x1="395" y1="68" x2="395" y2="32" stroke="#DC2626" strokeWidth="4" />
              <polygon points="395,26 389,37 401,37" fill="#DC2626" />
              <text x="404" y="50" fontSize="11" fontWeight="700" className="fill-red-700 dark:fill-red-400">
                대기→우주 {config.atmSpaceOut}
              </text>

              <line x1="462" y1="114" x2="462" y2="180" stroke="#E11D48" strokeWidth="4.5" />
              <polygon points="462,185 456,174 468,174" fill="#E11D48" />
              <text x="415" y="152" fontSize="11" fontWeight="700" className="fill-rose-700 dark:fill-rose-300">
                재복사 {config.atmReRadiate}
              </text>
            </>
          )}
        </svg>

        <div className="grid grid-cols-3 gap-3 text-xs tabular-nums">
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-slate-500 dark:text-slate-400">우주 (흡수 = 방출)</div>
            <div className="mt-1 font-mono font-bold text-slate-900 dark:text-slate-100">100 = 100</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-slate-500 dark:text-slate-400">대기 (흡수 = 방출)</div>
            <div className="mt-1 font-mono font-bold text-sky-900 dark:text-sky-300">
              {config.atmTotal} = {config.atmTotal}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="text-slate-500 dark:text-slate-400">지표 (흡수 = 방출)</div>
            <div className="mt-1 font-mono font-bold text-emerald-900 dark:text-emerald-300">
              {config.surfaceTotal} = {config.surfaceTotal}
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">1. 대기 조건 전환</h3>
          <div className="space-y-2">
            {[
              { id: 'none', label: '대기 없을 때 (복사 평형 -18℃)' },
              { id: 'current', label: '현재 대기 (온실 효과 · 복사 평형 15℃)' },
              { id: 'enhanced', label: '온실 기체 증가 (새 평형 18℃)' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setAtmMode(item.id as 'none' | 'current' | 'enhanced')}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  atmMode === item.id
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {config.note}
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">2. 슬라이드 3쪽 열수지 미지수 x 계산 도전</h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            대기가 태양에서 <strong>23</strong>, 지표에서 <strong>133</strong>(복사 104 + 증발 24 + 대류·전도 5)을 흡수하고, 우주로 <strong>58</strong>을 방출할 때, 지표로의 재복사량 <strong>x</strong>는 얼마일까요?
          </p>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={guessX}
              onChange={(e) => {
                setGuessX(e.target.value);
                setCheckedX('idle');
              }}
              placeholder="x 값 입력"
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm font-mono tabular-nums focus:outline-none focus:border-slate-900 dark:focus:border-slate-300"
            />
            <button
              type="button"
              onClick={handleCheckX}
              className="px-4 py-2 rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-white cursor-pointer"
            >
              정답 확인
            </button>
          </div>
          {checkedX !== 'idle' && (
            <div
              className={`p-3 rounded-lg text-xs font-medium flex items-start gap-2 ${
                checkedX === 'correct'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-950 dark:text-rose-200'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {checkedX === 'correct'
                  ? '정답입니다! 23 + 133 = 156 = 58 + x 이므로 x = 98이며, 지표 흡수 47 + 98 = 145로도 완벽히 일치합니다.'
                  : '다시 계산해 보세요! 대기의 총 흡수(23 + 133 = 156) = 우주로 방출(58) + 재복사(x)입니다.'}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. 지구 온난화(CO₂ · 삼림 벌채 · 빙하 반사율 · 해수면 상승) 시뮬레이터
 * ============================================================================ */
const GlobalWarmingSimulator: React.FC = () => {
  const [fossilLevel, setFossilLevel] = useState<number>(40); // 0..100
  const [deforestation, setDeforestation] = useState<number>(30); // 0..100

  const co2Ppm = Math.round(280 + fossilLevel * 1.9 + deforestation * 0.65);
  const deltaTemp = Number(((fossilLevel * 0.022 + deforestation * 0.008)).toFixed(2));
  const globalTemp = Number((13.8 + deltaTemp).toFixed(2));
  const reRadiation = Math.round(94 + deltaTemp * 3.8);
  const glacierPct = Math.max(35, Math.round(100 - deltaTemp * 18));
  const seaLevelCm = Math.round(deltaTemp * 26);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5 flex flex-col justify-between">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              온실 기체 농도 변화에 따른 지구 온난화 연쇄 시뮬레이션
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              화석 연료 사용과 삼림 벌채 정도에 따라 CO₂ 농도, 지표-대기 교환 에너지, 빙하 면적과 해수면이 변합니다.
            </p>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/70 text-xs font-mono font-bold text-rose-900 dark:text-rose-200 tabular-nums">
            산업화 대비 +{deltaTemp.toFixed(2)}℃
          </div>
        </div>

        {/* Visual Horizon: Glacier vs Sea Level */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
            <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <div className="text-slate-500 dark:text-slate-400">대기 중 CO₂ 농도</div>
              <div className="mt-1 text-base font-mono font-bold text-slate-900 dark:text-slate-100">{co2Ppm} ppm</div>
            </div>
            <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <div className="text-slate-500 dark:text-slate-400">지표-대기 재복사</div>
              <div className="mt-1 text-base font-mono font-bold text-rose-700 dark:text-rose-400">{reRadiation} 단위</div>
            </div>
            <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <div className="text-slate-500 dark:text-slate-400">남은 빙하 면적</div>
              <div className="mt-1 text-base font-mono font-bold text-sky-800 dark:text-sky-300">{glacierPct}%</div>
            </div>
            <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <div className="text-slate-500 dark:text-slate-400">해수면 상승폭</div>
              <div className="mt-1 text-base font-mono font-bold text-amber-800 dark:text-amber-300">+{seaLevelCm} cm</div>
            </div>
          </div>

          {/* Graphic Bar Compare */}
          <div className="space-y-3 pt-2">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">극지방 빙하 면적 (반사율 유지)</span>
                <span className="font-mono font-bold text-sky-900 dark:text-sky-300 tabular-nums">{glacierPct}%</span>
              </div>
              <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className="h-full bg-sky-600 transition-all duration-200"
                  style={{ width: `${glacierPct}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">해수면 상승 위험도 (빙하 융해 + 해수 열팽창)</span>
                <span className="font-mono font-bold text-rose-800 dark:text-rose-400 tabular-nums">+{seaLevelCm} cm</span>
              </div>
              <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className="h-full bg-rose-600 transition-all duration-200"
                  style={{ width: `${Math.min(100, Math.round((seaLevelCm / 80) * 100))}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
          <strong>현재 상태 요약 (평균 기온 {globalTemp}℃):</strong>{' '}
          {deltaTemp >= 2.0
            ? '기온이 2℃ 이상 급등하여 빙하 반사율 저하(양의 되먹임), 폭염·폭우 기상 재해, 해안 저지대 침수, 감염병 확산 위험이 매우 높습니다.'
            : deltaTemp >= 1.2
              ? '현재 지구 온난화가 진행 중인 구간입니다. 탄소 저감 기술과 국가 간 협력을 통해 1.5℃ 이내로 억제해야 합니다.'
              : '화석 연료 감축과 산림 보전을 통해 온실 기체 증가를 효과적으로 억제하고 있는 안정 구간입니다.'}
        </div>
      </div>

      <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">인위적 요인 변인 조절</h3>
          <button
            type="button"
            onClick={() => {
              setFossilLevel(40);
              setDeforestation(30);
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            초기화
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <label htmlFor="fossil-slider" className="font-semibold text-slate-700 dark:text-slate-300">
                화석 연료 사용량 (석탄·석유)
              </label>
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">{fossilLevel}%</span>
            </div>
            <input
              id="fossil-slider"
              type="range"
              min={0}
              max={100}
              value={fossilLevel}
              onChange={(e) => setFossilLevel(Number(e.target.value))}
              className="w-full accent-slate-900 dark:accent-slate-200 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <label htmlFor="deforest-slider" className="font-semibold text-slate-700 dark:text-slate-300">
                삼림 벌채 및 무분별한 토지 개발
              </label>
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">{deforestation}%</span>
            </div>
            <input
              id="deforest-slider"
              type="range"
              min={0}
              max={100}
              value={deforestation}
              onChange={(e) => setDeforestation(Number(e.target.value))}
              className="w-full accent-rose-700 dark:accent-rose-400 cursor-pointer"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-xs">
          <div className="font-bold text-slate-900 dark:text-slate-100">지구 온난화 대응 3주체 실천 버튼 (체험)</div>
          <button
            type="button"
            onClick={() => setFossilLevel((v) => Math.max(0, v - 20))}
            className="w-full text-left px-3 py-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 text-emerald-950 dark:text-emerald-200 font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-950/70 transition-colors cursor-pointer"
          >
            기업·개인: 지속 가능 에너지 전환 &amp; 대중교통 이용 (-20% 감축)
          </button>
          <button
            type="button"
            onClick={() => setDeforestation((v) => Math.max(0, v - 20))}
            className="w-full text-left px-3 py-2.5 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70 text-sky-950 dark:text-sky-200 font-semibold hover:bg-sky-100 dark:hover:bg-sky-950/70 transition-colors cursor-pointer"
          >
            국가 협력: 삼림 복원 &amp; 탄소 중립 협약 이행 (벌채 -20%)
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. 엘니뇨·라니냐 태평양 단면 & 위도 30° 사막화 시뮬레이터
 * ============================================================================ */
const ElNinoDesertSimulator: React.FC = () => {
  const [subTab, setSubTab] = useState<'enso' | 'desert'>('enso');
  const [ensoState, setEnsoState] = useState<'normal' | 'elnino' | 'lanina'>('normal');
  const [overgrazing, setOvergrazing] = useState<number>(50);
  const [warmingDry, setWarmingDry] = useState<number>(40);

  const ensoData =
    ensoState === 'normal'
      ? {
          title: '평상시 (무역풍 보통)',
          tradeWindLabel: '무역풍 (동 → 서)',
          tiltSlope: '급하다',
          eastWarmLayer: '얇다',
          eastThermocline: '얕다 (약 40 m)',
          eastCatch: '많다 (용승 활발)',
          westWeather: '저기압 · 상승 기류 · 많은 비',
          eastWeather: '고기압 · 하강 기류 · 맑고 건조',
          westSurfaceY: 72,
          eastSurfaceY: 92,
          westThermoY: 162,
          eastThermoY: 112,
        }
      : ensoState === 'elnino'
        ? {
            title: '엘니뇨 시기 (무역풍 약화)',
            tradeWindLabel: '무역풍 약화 (흐름 약함)',
            tiltSlope: '완만하다',
            eastWarmLayer: '두껍다',
            eastThermocline: '깊다 (약 140 m)',
            eastCatch: '적다 (용승 약화)',
            westWeather: '기압 ↑ · 하강 기류 · 가뭄/산불',
            eastWeather: '기압 ↓ · 상승 기류 · 폭우/홍수',
            westSurfaceY: 80,
            eastSurfaceY: 84,
            westThermoY: 140,
            eastThermoY: 148,
          }
        : {
            title: '라니냐 시기 (무역풍 강화)',
            tradeWindLabel: '무역풍 강화 (매우 강함)',
            tiltSlope: '매우 급하다',
            eastWarmLayer: '매우 얇다',
            eastThermocline: '매우 얕다 (약 25 m)',
            eastCatch: '매우 많다 (용승 강화)',
            westWeather: '더 강한 상승 기류 · 폭우/홍수',
            eastWeather: '더 강한 하강 기류 · 가뭄/한파',
            westSurfaceY: 66,
            eastSurfaceY: 98,
            westThermoY: 174,
            eastThermoY: 102,
          };

  const desertRisk = Math.min(100, Math.round(overgrazing * 0.55 + warmingDry * 0.45));

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm font-bold text-slate-900 dark:text-slate-100">03-3강 실험 선택</div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => setSubTab('enso')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              subTab === 'enso' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            적도 태평양 엘니뇨·라니냐 단면
          </button>
          <button
            type="button"
            onClick={() => setSubTab('desert')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              subTab === 'desert' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            위도 30° 사막화 대기 대순환
          </button>
        </div>
      </div>

      {subTab === 'enso' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5 flex flex-col justify-between">
            <div className="pb-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">{ensoData.title}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  서태평양(140°E)과 동태평양(100°W)의 해수면 경사, 수온 약층 깊이, 기압과 날씨 변화를 확인하세요.
                </p>
              </div>
            </div>

            <svg viewBox="0 0 540 235" className="w-full h-auto" role="img" aria-label="적도 태평양 동서 단면 모식도">
              <rect x="0" y="0" width="540" height="235" rx="10" className="fill-slate-50 dark:fill-slate-800/90" />

              {/* Trade Wind Arrow */}
              <line
                x1="390"
                y1="42"
                x2="150"
                y2="42"
                stroke={ensoState === 'elnino' ? '#94A3B8' : '#0284C7'}
                strokeWidth={ensoState === 'lanina' ? 5 : ensoState === 'normal' ? 3.5 : 2}
                strokeDasharray={ensoState === 'elnino' ? '6 4' : undefined}
              />
              <polygon
                points="142,42 154,36 154,48"
                fill={ensoState === 'elnino' ? '#94A3B8' : '#0284C7'}
              />
              <text x="215" y="28" fontSize="11" fontWeight="700" className="fill-slate-900 dark:fill-slate-100">
                {ensoData.tradeWindLabel}
              </text>

              {/* Deep Cold Water Base */}
              <polygon points="50,210 490,210 490,100 50,100" className="fill-blue-100 dark:fill-blue-950/80" />
              {/* Warm Upper Water Layer */}
              <polygon
                points={`50,${ensoData.westSurfaceY} 490,${ensoData.eastSurfaceY} 490,${ensoData.eastThermoY} 50,${ensoData.westThermoY}`}
                className="fill-rose-300 dark:fill-rose-500/55"
                opacity="0.82"
              />
              {/* Sea Surface Line */}
              <line
                x1="50"
                y1={ensoData.westSurfaceY}
                x2="490"
                y2={ensoData.eastSurfaceY}
                className="stroke-sky-700 dark:stroke-sky-400"
                strokeWidth="3"
              />
              {/* Thermocline Boundary */}
              <line
                x1="50"
                y1={ensoData.westThermoY}
                x2="490"
                y2={ensoData.eastThermoY}
                className="stroke-red-700 dark:stroke-red-400"
                strokeWidth="2.5"
                strokeDasharray="5 3"
              />

              {/* Upwelling Arrow in East */}
              <line
                x1="455"
                y1="196"
                x2="455"
                y2={ensoData.eastSurfaceY + 12}
                className="stroke-blue-700 dark:stroke-blue-400"
                strokeWidth={ensoState === 'elnino' ? 1.5 : 3.5}
              />
              <polygon
                points={`455,${ensoData.eastSurfaceY + 6} 449,${ensoData.eastSurfaceY + 17} 461,${ensoData.eastSurfaceY + 17}`}
                className="fill-blue-700 dark:fill-blue-400"
              />
              <text x="368" y="196" fontSize="10.5" fontWeight="700" className="fill-blue-900 dark:fill-blue-200">
                {ensoState === 'elnino' ? '찬 해수 용승 약화' : '찬 해수 용승 활발'}
              </text>

              {/* Landmasses West & East */}
              <rect x="12" y="64" width="38" height="146" rx="4" className="fill-slate-300 dark:fill-slate-700" />
              <text x="16" y="140" fontSize="10" fontWeight="700" className="fill-slate-800 dark:fill-slate-100">서</text>
              <text x="14" y="154" fontSize="9" className="fill-slate-600 dark:fill-slate-300">140°E</text>

              <rect x="490" y="64" width="38" height="146" rx="4" className="fill-slate-300 dark:fill-slate-700" />
              <text x="502" y="140" fontSize="10" fontWeight="700" className="fill-slate-800 dark:fill-slate-100">동</text>
              <text x="493" y="154" fontSize="9" className="fill-slate-600 dark:fill-slate-300">100°W</text>

              <text x="140" y="116" fontSize="11" fontWeight="700" className="fill-red-900 dark:fill-rose-100">따뜻한 표층 해수</text>
              <text x="160" y="194" fontSize="11" fontWeight="700" className="fill-blue-800 dark:fill-blue-200">차가운 심층 해수</text>
            </svg>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <CloudRain className="w-4 h-4 text-sky-700 dark:text-sky-400" />
                  서태평양 (아시아·호주)
                </div>
                <div className="mt-1 text-slate-700 dark:text-slate-300">{ensoData.westWeather}</div>
              </div>
              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-rose-700 dark:text-rose-400" />
                  동태평양 (남미·페루 연안)
                </div>
                <div className="mt-1 text-slate-700 dark:text-slate-300">{ensoData.eastWeather}</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">무역풍 세기 및 상태 선택</h3>
              <div className="space-y-2">
                {[
                  { id: 'normal', label: '평상시 (무역풍 보통)' },
                  { id: 'elnino', label: '엘니뇨 시기 (무역풍 약화)' },
                  { id: 'lanina', label: '라니냐 시기 (무역풍 강화)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setEnsoState(opt.id as 'normal' | 'elnino' | 'lanina')}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                      ensoState === opt.id
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-xs">
              <div className="font-bold text-slate-900 dark:text-slate-100">슬라이드 9쪽 핵심 지표 실시간 값</div>
              <div className="divide-y divide-slate-200 dark:divide-slate-700 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70">
                <div className="flex justify-between p-2.5">
                  <span className="text-slate-600 dark:text-slate-400">동서 방향 해수면 경사</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">{ensoData.tiltSlope}</span>
                </div>
                <div className="flex justify-between p-2.5">
                  <span className="text-slate-600 dark:text-slate-400">동태평양 따뜻한 해수층</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">{ensoData.eastWarmLayer}</span>
                </div>
                <div className="flex justify-between p-2.5">
                  <span className="text-slate-600 dark:text-slate-400">동태평양 수온 약층 깊이</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">{ensoData.eastThermocline}</span>
                </div>
                <div className="flex justify-between p-2.5">
                  <span className="text-slate-600 dark:text-slate-400">동태평양 어획량</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">{ensoData.eastCatch}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5 flex flex-col justify-between">
            <div className="pb-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  대기 대순환(위도 30° 하강 기류)과 사막화 확산 시뮬레이터
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  위도 30° 고기압대의 자연적 건조 조건에 과잉 방목·삼림 파괴 등 인위적 요인이 겹치면 사막화가 급속히 진행됩니다.
                </p>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-700 text-xs font-mono font-bold text-amber-950 dark:text-amber-200 tabular-nums">
                사막화 위험 지수: {desertRisk}%
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-lg bg-sky-50/70 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70 space-y-1">
                <div className="font-bold text-sky-950 dark:text-sky-200 flex items-center gap-1.5">
                  <Wind className="w-4 h-4 text-sky-700 dark:text-sky-400" />
                  위도 0° (적도)
                </div>
                <p className="text-sky-900 dark:text-sky-300 leading-relaxed">
                  강한 가열 → <strong>상승 기류 · 저기압대</strong> → 구름과 비가 많아 열대 우림 분포
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/45 border border-amber-300 dark:border-amber-700 space-y-1">
                <div className="font-bold text-amber-950 dark:text-amber-200 flex items-center gap-1.5">
                  <Sun className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                  위도 30°N · 30°S 부근
                </div>
                <p className="text-amber-900 dark:text-amber-300 leading-relaxed">
                  연중 <strong>하강 기류 · 고기압대</strong> → 구름 잘 안 생김 → <strong>증발량 &gt; 강수량</strong> (사하라·아라비아 사막)
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
                <div className="font-bold text-slate-900 dark:text-slate-100">중위도 내륙 (예외)</div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  <strong>고비 사막</strong>은 바다에서 수증기 공급이 어려워 내륙에 발달 → 우리나라 <strong>황사</strong> 발원지
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">주변 초원 → 사막 전환 진행률</span>
                <span className="font-mono font-bold text-amber-900 dark:text-amber-300 tabular-nums">{desertRisk}%</span>
              </div>
              <div className="h-5 w-full rounded-lg bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 overflow-hidden">
                <div
                  className="h-full bg-amber-500 transition-all duration-200"
                  style={{ width: `${desertRisk}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>건강한 반건조 초원 (농경지 유지)</span>
                <span>황폐화된 사막 (식량·물 부족 · 황사 증가)</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">사막화 원인 변인 조절</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="overgrazing" className="font-semibold text-slate-700 dark:text-slate-300">
                    인위적 요인 (과잉 방목·경작지 확대·삼림 파괴)
                  </label>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">{overgrazing}%</span>
                </div>
                <input
                  id="overgrazing"
                  type="range"
                  min={0}
                  max={100}
                  value={overgrazing}
                  onChange={(e) => setOvergrazing(Number(e.target.value))}
                  className="w-full accent-amber-600 dark:accent-amber-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="warming-dry" className="font-semibold text-slate-700 dark:text-slate-300">
                    자연적 원인 (대기 대순환 변화·가뭄·증발량 증가)
                  </label>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">{warmingDry}%</span>
                </div>
                <input
                  id="warming-dry"
                  type="range"
                  min={0}
                  max={100}
                  value={warmingDry}
                  onChange={(e) => setWarmingDry(Number(e.target.value))}
                  className="w-full accent-rose-700 dark:accent-rose-400 cursor-pointer"
                />
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 leading-relaxed space-y-1.5">
              <div className="font-bold text-slate-900 dark:text-slate-100">사막화의 3대 주요 결과 (슬라이드 11쪽)</div>
              <div>1. 농경지 축소로 인한 작물 수확량 감소 → <strong>식량 부족 현상</strong></div>
              <div>2. 하천 수량 감소 → <strong>물 부족 현상 심화</strong></div>
              <div>3. <strong>황사 발생 일수 증가</strong> → 사람의 호흡기 건강 및 식물 생장 피해</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
