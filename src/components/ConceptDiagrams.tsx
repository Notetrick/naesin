import React, { useState } from 'react';
import { CurriculumUnit } from '../types/study';

interface ConceptDiagramProps {
  type: CurriculumUnit['specialDiagram'];
}

export const ConceptDiagrams: React.FC<ConceptDiagramProps> = ({ type }) => {
  const [selectedVirusPart, setSelectedVirusPart] = useState<'RNA' | 'S' | 'M' | 'E' | 'N'>('S');
  const [ecosystemType, setEcosystemType] = useState<'terrestrial' | 'marine'>('terrestrial');
  const [heatAtmMode, setHeatAtmMode] = useState<'no-atm' | 'with-atm'>('with-atm');
  const [ensoDiagramMode, setEnsoDiagramMode] = useState<'normal' | 'elnino'>('normal');

  if (!type) return null;

  if (type === 'food-pyramid') {
    const levels =
      ecosystemType === 'terrestrial'
        ? [
            { stage: '3차 소비자', org: '매', width: '28%', color: 'bg-emerald-800 text-white' },
            { stage: '2차 소비자', org: '비둘기, 오리 등', width: '48%', color: 'bg-emerald-600 text-white' },
            { stage: '1차 소비자', org: '곤충, 달팽이 등', width: '70%', color: 'bg-emerald-200 text-emerald-950' },
            { stage: '생산자', org: '식물(나무, 풀)', width: '94%', color: 'bg-emerald-100 text-emerald-950 border border-emerald-300' },
          ]
        : [
            { stage: '3차 소비자', org: '상어', width: '28%', color: 'bg-sky-800 text-white' },
            { stage: '2차 소비자', org: '정어리, 연어 등', width: '48%', color: 'bg-sky-600 text-white' },
            { stage: '1차 소비자', org: '크릴, 동물플랑크톤 등', width: '70%', color: 'bg-sky-200 text-sky-950' },
            { stage: '생산자', org: '식물플랑크톤', width: '94%', color: 'bg-sky-100 text-sky-950 border border-sky-300' },
          ];

    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              프린트 13쪽 도해 · 육상 vs 해양 생태피라미드 비교
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              상위 영양단계로 갈수록 에너지양·개체수·생체량이 감소하며 열에너지가 방출됩니다.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setEcosystemType('terrestrial')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                ecosystemType === 'terrestrial'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              육상 생태계
            </button>
            <button
              type="button"
              onClick={() => setEcosystemType('marine')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                ecosystemType === 'marine'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              해양 생태계
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center space-y-2.5">
          {levels.map((lvl) => (
            <div
              key={lvl.stage}
              style={{ width: lvl.width }}
              className={`min-w-[210px] py-3 px-4 rounded-lg flex items-center justify-between gap-3 transition-all duration-200 ${lvl.color}`}
            >
              <span className="text-xs font-bold whitespace-nowrap">{lvl.stage}</span>
              <span className="text-xs sm:text-sm font-medium truncate">{lvl.org}</span>
            </div>
          ))}
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
          <span>태양 빛에너지 → 생산자 광합성(포도당 화학에너지)</span>
          <span>각 단계: 생명활동 + 열에너지 방출 (100% 전달 X)</span>
        </div>
      </div>
    );
  }

  if (type === 'covid-structure') {
    const virusParts: Record<
      'RNA' | 'S' | 'M' | 'E' | 'N',
      { name: string; role: string; testLink: string }
    > = {
      S: {
        name: '스파이크 단백질 (S)',
        role: '바이러스 바깥 표면에 왕관처럼 돌출된 단백질로, 사람 숙주 세포의 수용체와 결합해 침투하는 열쇠 역할을 합니다.',
        testLink: '항원 단백질 표적(신속항원검사) 또는 백신 개발의 핵심 표적 부위입니다.',
      },
      RNA: {
        name: 'RNA (유전물질 · 핵산)',
        role: '바이러스 내부에 들어 있는 단일 가닥 핵산으로, 바이러스 증식에 필요한 모든 유전정보를 담고 있습니다.',
        testLink: '유전자증폭검사(PCR)에서 이 특정 유전자를 단시간에 대량 복제해 확진합니다.',
      },
      M: {
        name: '막 단백질 (M)',
        role: '바이러스 외피 막을 구성하는 가장 풍부한 구조 단백질로, 바이러스 입자의 형태를 유지하고 조립을 돕습니다.',
        testLink: '바이러스를 구성하는 구조 단백질의 일종입니다.',
      },
      E: {
        name: '외피 단백질 (E)',
        role: '바이러스 외피에 소량 존재하며 바이러스 조립과 방출 과정에 관여하는 막 단백질입니다.',
        testLink: '바이러스 외피의 안정성을 유지합니다.',
      },
      N: {
        name: '뉴클레오캡시드 단백질 (N)',
        role: '내부의 RNA 유전물질을 감싸 보호하며 복제를 돕는 단백질입니다.',
        testLink: '변이가 적어 대부분의 자가진단 신속항원키트가 검출 표적으로 삼는 단백질입니다.',
      },
    };

    const activeInfo = virusParts[selectedVirusPart];

    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            프린트 17쪽 도해 · 코로나19 바이러스 구조 탐색
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            구조의 각 명칭을 클릭하여 역할과 진단 검사(신속항원 vs PCR)에서의 표적 차이를 확인하세요.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-6 flex justify-center">
            <svg viewBox="0 0 320 260" className="w-full max-w-[320px] select-none" role="img" aria-label="코로나19 바이러스 구조도">
              <circle cx="150" cy="130" r="68" className="fill-slate-100 dark:fill-slate-800 stroke-slate-700 dark:stroke-slate-400" strokeWidth="3" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const x1 = 150 + Math.cos(rad) * 68;
                const y1 = 130 + Math.sin(rad) * 68;
                const x2 = 150 + Math.cos(rad) * 86;
                const y2 = 130 + Math.sin(rad) * 86;
                return (
                  <g
                    key={deg}
                    onClick={() => setSelectedVirusPart('S')}
                    className="cursor-pointer"
                  >
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={selectedVirusPart === 'S' ? '#0284C7' : '#64748B'}
                      strokeWidth="4"
                    />
                    <circle
                      cx={x2}
                      cy={y2}
                      r="7"
                      fill={selectedVirusPart === 'S' ? '#0284C7' : '#94A3B8'}
                    />
                  </g>
                );
              })}

              {[25, 115, 205, 295].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const cx = 150 + Math.cos(rad) * 68;
                const cy = 130 + Math.sin(rad) * 68;
                return (
                  <circle
                    key={deg}
                    cx={cx}
                    cy={cy}
                    r="5"
                    fill={selectedVirusPart === 'M' ? '#059669' : '#475569'}
                    onClick={() => setSelectedVirusPart('M')}
                    className="cursor-pointer"
                  />
                );
              })}

              {[68, 248].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const cx = 150 + Math.cos(rad) * 68;
                const cy = 130 + Math.sin(rad) * 68;
                return (
                  <rect
                    key={deg}
                    x={cx - 4}
                    y={cy - 4}
                    width="8"
                    height="8"
                    rx="1"
                    className={selectedVirusPart === 'E' ? 'fill-amber-500 cursor-pointer' : 'fill-slate-900 dark:fill-slate-200 cursor-pointer'}
                    onClick={() => setSelectedVirusPart('E')}
                  />
                );
              })}

              <path
                d="M115 115 Q132 95 150 115 T185 115 Q168 140 150 135 T115 150 Q135 168 158 158 T185 148"
                fill="none"
                className={selectedVirusPart === 'RNA' ? 'stroke-rose-600 dark:stroke-rose-400 cursor-pointer' : 'stroke-slate-700 dark:stroke-slate-300 cursor-pointer'}
                strokeWidth="3.5"
                strokeLinecap="round"
                onClick={() => setSelectedVirusPart('RNA')}
              />

              {[
                [122, 112],
                [148, 114],
                [175, 116],
                [130, 145],
                [162, 154],
              ].map(([cx, cy], idx) => (
                <circle
                  key={idx}
                  cx={cx}
                  cy={cy}
                  r="5.5"
                  fill={selectedVirusPart === 'N' ? '#7C3AED' : '#94A3B8'}
                  className="stroke-white dark:stroke-slate-900 cursor-pointer"
                  strokeWidth="1.5"
                  onClick={() => setSelectedVirusPart('N')}
                />
              ))}
            </svg>
          </div>

          <div className="md:col-span-6 space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {(['RNA', 'S', 'M', 'E', 'N'] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedVirusPart(key)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    selectedVirusPart === key
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700'
                  }`}
                >
                  {key === 'RNA' ? 'RNA (핵산)' : `${key} 단백질`}
                </button>
              ))}
            </div>

            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{activeInfo.name}</div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{activeInfo.role}</p>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 text-xs font-medium text-sky-800 dark:text-sky-300">
                시험 출제 연결: {activeInfo.testLink}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'lynx-hare') {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            프린트 14쪽 핵심 정리 · 포식과 피식 5단계 순환 구조
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            눈신토끼(피식자)와 스라소니(포식자)는 약 10년 주기로 서로의 개체수에 영향을 주며 변동합니다.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-5 gap-2.5">
          {[
            { step: '1단계', title: '피식자 증가', reason: '눈신토끼 번식' },
            { step: '2단계', title: '포식자 증가', reason: '∵ 먹이(토끼) 증가' },
            { step: '3단계', title: '피식자 감소', reason: '∵ 포식자 증가' },
            { step: '4단계', title: '포식자 감소', reason: '∵ 먹이 부족' },
            { step: '5단계', title: '피식자 증가', reason: '∵ 포식자 감소' },
          ].map((item) => (
            <div
              key={item.step}
              className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-col justify-between"
            >
              <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 font-semibold">{item.step}</span>
              <span className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">{item.title}</span>
              <span className="mt-1 text-xs text-slate-600 dark:text-slate-300">{item.reason}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'neutral-ions') {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            프린트 3쪽 도해 · HCl(2N)에 NaOH 첨가 시 이온 수 변화 그래프
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            구경꾼 이온(Cl⁻, Na⁺)과 알짜 이온(H⁺, OH⁻)의 기울기 변화와 중화점(2N) 전후의 전체 이온 수 차이를 확인하세요.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7">
            <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="중화 반응 이온 수 변화 그래프">
              <line x1="50" y1="20" x2="50" y2="185" className="stroke-slate-700 dark:stroke-slate-400" strokeWidth="1.5" />
              <line x1="50" y1="185" x2="395" y2="185" className="stroke-slate-700 dark:stroke-slate-400" strokeWidth="1.5" />
              {/* Vertical Neutralization Point Marker */}
              <line x1="210" y1="25" x2="210" y2="185" className="stroke-slate-400 dark:stroke-slate-500" strokeDasharray="4 4" />
              <text x="195" y="203" fontSize="10" fontWeight="700" className="fill-slate-900 dark:fill-slate-100">중화점 (2N)</text>
              <text x="45" y="203" fontSize="10" className="fill-slate-500 dark:fill-slate-400">0</text>
              <text x="315" y="203" fontSize="10" className="fill-slate-500 dark:fill-slate-400">NaOH 수용액 부피 →</text>
              <text x="14" y="90" fontSize="10" fontWeight="600" className="fill-slate-600 dark:fill-slate-300">2N</text>
              <text x="14" y="38" fontSize="10" fontWeight="600" className="fill-slate-600 dark:fill-slate-300">4N</text>

              {/* Cl- horizontal line */}
              <line x1="50" y1="85" x2="370" y2="85" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.5" />
              <text x="375" y="88" fontSize="11" fontWeight="700" className="fill-sky-600 dark:fill-sky-400">Cl⁻</text>

              {/* Na+ increasing from 0 */}
              <line x1="50" y1="185" x2="370" y2="35" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2.5" />
              <text x="375" y="38" fontSize="11" fontWeight="700" className="fill-emerald-600 dark:fill-emerald-400">Na⁺</text>

              {/* H+ decreasing to 0 at 210 */}
              <polyline points="50,85 210,185 370,185" fill="none" className="stroke-red-600 dark:stroke-rose-400" strokeWidth="2.5" />
              <text x="108" y="108" fontSize="11" fontWeight="700" className="fill-red-600 dark:fill-rose-400">H⁺</text>

              {/* OH- 0 until 210 then rising */}
              <polyline points="50,185 210,185 370,85" fill="none" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.5" strokeDasharray="5 3" />
              <text x="320" y="128" fontSize="11" fontWeight="700" className="fill-amber-600 dark:fill-amber-400">OH⁻</text>

              <circle cx="210" cy="85" r="4" className="fill-slate-900 dark:fill-slate-100" />
              <circle cx="210" cy="185" r="4" className="fill-slate-900 dark:fill-slate-100" />
            </svg>
          </div>

          <div className="md:col-span-5 space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
            <div className="p-3 rounded-lg bg-rose-50/70 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70">
              <strong className="text-rose-900 dark:text-rose-200">H⁺ (알짜 이온):</strong> OH⁻과 1:1 반응해 감소하다가 중화점 이후 <strong>0</strong>이 됨
            </div>
            <div className="p-3 rounded-lg bg-sky-50/70 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70">
              <strong className="text-sky-900 dark:text-sky-200">Cl⁻ (구경꾼 이온):</strong> 반응에 참여하지 않아 처음 개수(2N) 그대로 <strong>일정</strong>
            </div>
            <div className="p-3 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70">
              <strong className="text-emerald-900 dark:text-emerald-200">Na⁺ (구경꾼 이온):</strong> 넣어 주는 대로 직선으로 <strong>계속 증가</strong>
            </div>
            <div className="p-3 rounded-lg bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70">
              <strong className="text-amber-900 dark:text-amber-200">OH⁻ (알짜 이온):</strong> 중화점 전까지 0이다가 중화점 <strong>이후부터 증가</strong>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'neutral-lab-graph') {
    const wells = [
      { id: 'A', hcl: 2, naoh: 10, temp: 25, btb: '파란색', nature: '염기성', water: '2', color: 'bg-sky-600 text-white' },
      { id: 'B', hcl: 4, naoh: 8, temp: 27, btb: '파란색', nature: '염기성', water: '4', color: 'bg-sky-600 text-white' },
      { id: 'C', hcl: 6, naoh: 6, temp: 29, btb: '초록색', nature: '중성 (중화점)', water: '6 (최대)', color: 'bg-emerald-600 text-white' },
      { id: 'D', hcl: 8, naoh: 4, temp: 27, btb: '노란색', nature: '산성', water: '4', color: 'bg-amber-400 text-slate-900' },
      { id: 'E', hcl: 10, naoh: 2, temp: 25, btb: '노란색', nature: '산성', water: '2', color: 'bg-amber-400 text-slate-900' },
    ];

    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            프린트 5쪽 탐구 2 도해 · 홈판 A~E 온도 · BTB 색 · 생성된 물의 양
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            전체 부피(12 mL)가 일정할 때 중화점 C(6 mL + 6 mL)에서 중화열이 최대가 되어 온도가 가장 높습니다.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {wells.map((w) => (
            <div key={w.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-col items-center text-center gap-2">
              <div className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200">홈판 {w.id}</div>
              <div className={`w-14 h-14 rounded-full flex items-center justify-center text-xs font-bold border border-black/10 dark:border-white/15 ${w.color}`}>
                {w.btb}
              </div>
              <div className="text-xs font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                HCl {w.hcl} + NaOH {w.naoh}
              </div>
              <div className="text-sm font-mono font-bold text-rose-700 dark:text-rose-400 tabular-nums">{w.temp}℃</div>
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{w.nature}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">물 생성량: {w.water}</div>
            </div>
          ))}
        </div>

        <div className="p-3.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
          <strong>필기 핵심 포인트:</strong> 홈판 C(중성)에는 H⁺과 OH⁻은 없지만 구경꾼 이온인 <strong>Na⁺, Cl⁻ 이온이 남아 있기 때문에 전기(전류)가 흐릅니다.</strong> 또한 B와 D는 각각 한계 반응물이 4 mL이므로 <strong>생성된 물의 양이 서로 같습니다.</strong>
        </div>
      </div>
    );
  }

  if (type === 'energy-transfer') {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            활동지 5쪽 핵심 비교 · 열에너지 방출(발열) vs 열에너지 흡수(흡열)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            물질 변화에서 열에너지의 출입 방향과 주변 온도 변화는 항상 반대 방향이 아니라 &ldquo;방출 → 주변 온도 상승&rdquo;, &ldquo;흡수 → 주변 온도 하강&rdquo;입니다.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-rose-50/60 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 space-y-2.5">
            <div className="text-sm font-bold text-rose-950 dark:text-rose-200">열에너지 방출 → 주변 온도 높아짐 (↑)</div>
            <ul className="space-y-1.5 text-xs text-rose-900 dark:text-rose-200/90 leading-relaxed">
              <li>• 물리 변화: 소나기 전 수증기의 응결 (후덥지근함), 과수원 물 뿌리기 (얼면서 열 방출 → 냉해 예방)</li>
              <li>• 화학 변화: 나무의 연소, 산과 염기의 중화 반응(중화열), 일회용 손난로 (철 가루 산화)</li>
              <li>• 생명·지구: 세포호흡, 태풍 발달 (수증기 → 물 응결 시 열에너지 방출)</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-sky-50/60 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70 space-y-2.5">
            <div className="text-sm font-bold text-sky-950 dark:text-sky-200">열에너지 흡수 → 주변 온도 낮아짐 (↓)</div>
            <ul className="space-y-1.5 text-xs text-sky-900 dark:text-sky-200/90 leading-relaxed">
              <li>• 물리 변화: 여름철 도로 물 뿌리기 (기화 시 열 흡수 → 시원해짐), 얼음주머니 (얼음 융해)</li>
              <li>• 화학 변화: 질산 암모늄 + 수산화 바륨 반응, 물의 전기 분해, 제빵 소다(NaHCO₃) 열분해</li>
              <li>• 생명·지구: 식물의 광합성 (빛에너지 흡수), 바다의 물 증발 (태양 에너지 흡수)</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'history-liberation-timeline') {
    const milestones = [
      { date: '1945. 8. 15.', title: '광복 · 조선 건국 준비 위원회', desc: '여운형 중심 좌우 합작 조직 → 조선 인민 공화국 선포, 38도선 기준 미·소 군정 실시' },
      { date: '1945. 12.', title: '모스크바 3국 외상 회의', desc: '임시 민주 정부 수립, 미소 공동 위원회 설치, 최대 5년 신탁 통치 논의 → 찬반 좌우 대립 격화' },
      { date: '1946. 3.~7.', title: '1차 미소공위 결렬 · 정읍 발언 · 좌우 합작 위원회', desc: '이승만 남한 단독 정부 수립 시사(1946.6) → 여운형·김규식 좌우 합작 7원칙 발표(1946.10)' },
      { date: '1947. 9.~11.', title: '2차 미소공위 결렬 → 유엔 총회 이관', desc: '인구 비례 총선거 결의 → 소련 입북 거부 → 유엔 소총회 "가능한 지역만 총선거" 가결(1948.2)' },
      { date: '1948. 4.~5.', title: '제주 4·3 사건 · 남북 협상 · 5·10 총선거', desc: '김구·김규식 평양 남북 연석 회의(1948.4) → 38도선 이남 5·10 총선거로 제헌 국회 구성' },
      { date: '1948. 8. 15.', title: '대한민국 정부 수립 (북: 9. 9. 조선 민주주의 인민 공화국)', desc: '제헌 헌법 공포(7.17) 후 이승만 대통령 취임 → 반민법(9월)·농지 개혁법(1949.6) 제정' },
    ];
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-4">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            프린트 87~90쪽 핵심 연표 · 광복에서 대한민국 정부 수립까지 (1945~1948)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            내신 1등급 빈출 포인트: 「1차 미소공위 결렬 → 정읍 발언 → 좌우 합작 위원회 → 유엔 총회 → 남북 협상 → 5·10 총선거 → 제헌 헌법 → 8·15 정부 수립」 순서를 정확히 구분하세요.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {milestones.map((m, idx) => (
            <div key={m.date} className="p-3.5 rounded-lg bg-orange-50/40 dark:bg-orange-950/30 border border-orange-200/80 dark:border-orange-800/60 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold text-orange-800 dark:text-orange-300 tabular-nums">
                  {idx + 1}. {m.date}
                </span>
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{m.title}</div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'history-democratization') {
    const tracks = [
      {
        era: '1952~1960 이승만 정부',
        constitution: '발췌 개헌(직선제) → 사사오입 개헌(초대 대통령 중임 제한 철폐)',
        movement: '3·15 부정 선거 → 4·19 혁명(1960, 마산 김주열 시신·4·25 교수단) → 하야',
        result: '허정 과도 정부 → 내각 책임제·양원제 개헌 → 장면 내각 출범',
      },
      {
        era: '1961~1979 박정희 정부',
        constitution: '5·16 군사 정변 → 대통령 직선제 복귀(1963) → 3선 개헌(1969) → 유신 헌법(1972, 통일 주체 국민 회의 간선제·6년·무제한)',
        movement: '6·3 시위(한일 협정 반대) → 개헌 청원 100만 인 서명 · 3·1 민주 구국 선언 → YH 무역 사건 · 부마 민주 항쟁',
        result: '10·26 사태(1979)로 유신 체제 붕괴 → 서울의 봄(1980)',
      },
      {
        era: '1979~1987 신군부·전두환 정부',
        constitution: '12·12 사태 · 5·17 비상계엄 전국 확대 → 대통령 선거인단 간선제(7년 단임, 1981) → 4·13 호헌 조치(1987)',
        movement: '5·18 민주화 운동(광주, 시민군·계엄군 진압) → 박종철 고문 치사·이한열 피격 → 6월 민주 항쟁(6·10 국민 대회)',
        result: '6·29 민주화 선언 → 5년 단임 대통령 직선제 개헌(1987, 현행 헌법)',
      },
    ];
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-4">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            프린트 93~98쪽 한눈에 보기 · 독재 개헌과 민주화 운동의 흐름 (1952~1987)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            정부별 대통령 선출 방식(직선제/간선제)의 변화와 3대 민주화 운동(4·19, 5·18, 6월 항쟁)의 도화선·결과를 비교하세요.
          </p>
        </div>
        <div className="space-y-3">
          {tracks.map((t) => (
            <div key={t.era} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="text-sm font-bold text-orange-900 dark:text-orange-300">{t.era}</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs leading-relaxed">
                <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <div className="font-bold text-slate-700 dark:text-slate-200 mb-1">정치·개헌 변화</div>
                  <div className="text-slate-600 dark:text-slate-300">{t.constitution}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <div className="font-bold text-slate-700 dark:text-slate-200 mb-1">민주화 저항·사건</div>
                  <div className="text-slate-600 dark:text-slate-300">{t.movement}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <div className="font-bold text-slate-700 dark:text-slate-200 mb-1">전환·결과</div>
                  <div className="text-slate-600 dark:text-slate-300">{t.result}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'history-unification-docs') {
    const docs = [
      { year: '1972', gov: '박정희 정부', name: '7·4 남북 공동 성명', key: '자주·평화·민족적 대단결의 통일 3대 원칙 최초 합의 (남북 조절 위원회)' },
      { year: '1991', gov: '노태우 정부', name: '남북 기본 합의서', key: '남북 유엔 동시 가입 이후 채택 · 서로의 체제 인정·불가침·교류 협력(최초 공식 합의 문서)' },
      { year: '2000', gov: '김대중 정부', name: '6·15 남북 공동 선언', key: '분단 이후 최초 남북 정상 회담 · 이산가족 상봉·경의선 연결·금강산·개성 공단 추진' },
      { year: '2007', gov: '노무현 정부', name: '10·4 남북 정상 선언', key: '제2차 남북 정상 회담 · 평화 번영 및 경제 협력 확대(서해 평화 협력 특별 지대 등)' },
      { year: '2018', gov: '문재인 정부', name: '판문점 선언 · 9월 평양 공동 선언', key: '완전한 비핵화·항구적 평화 체제 구축 합의 · 최초 북미 정상 회담으로 이어짐' },
    ];
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-4">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            프린트 109~110쪽 비교 · 역대 주요 남북 합의문 핵심 포인트
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            &lsquo;최초 통일 원칙 합의(7·4)&rsquo; vs &lsquo;최초 정부 간 공식 합의서(남북 기본 합의서)&rsquo; vs &lsquo;최초 정상 회담(6·15)&rsquo;의 구분이 수능·내신 핵심 함정입니다.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {docs.map((d) => (
            <div key={d.name} className="p-3.5 rounded-lg bg-orange-50/40 dark:bg-orange-950/30 border border-orange-200/80 dark:border-orange-800/60 space-y-1">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-orange-800 dark:text-orange-300 tabular-nums">
                <span>{d.year}년</span>
                <span className="font-sans font-semibold text-slate-600 dark:text-slate-400">{d.gov}</span>
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{d.name}</div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{d.key}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'earth-heat-budget') {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              학습지 5~6쪽 · 대기 유무에 따른 복사 평형 &amp; 지구 열수지(100·156·145)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              대기가 없어도(-18℃), 대기가 있어도(15℃) &ldquo;둘 다 복사 평형&rdquo; 상태이며 각 영역의 흡수량과 방출량은 항상 같습니다.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setHeatAtmMode('no-atm')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                heatAtmMode === 'no-atm'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              대기 없을 때 (-18℃)
            </button>
            <button
              type="button"
              onClick={() => setHeatAtmMode('with-atm')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                heatAtmMode === 'with-atm'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              대기 있을 때 (15℃)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-5 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {heatAtmMode === 'no-atm' ? '지구에 대기가 없을 때' : '지구에 대기가 있을 때 (온실 효과)'}
              </span>
              <span className="font-mono text-sm font-bold text-sky-800 dark:text-sky-300 tabular-nums">
                {heatAtmMode === 'no-atm' ? '약 -18℃ 복사 평형' : '약 15℃ 복사 평형'}
              </span>
            </div>
            <svg viewBox="0 0 280 160" className="w-full h-auto" role="img" aria-label="대기 유무에 따른 복사 평형 도해">
              <rect x="0" y="0" width="280" height="160" rx="8" className="fill-slate-50 dark:fill-slate-900" />
              {heatAtmMode === 'with-atm' && (
                <rect x="10" y="38" width="260" height="58" rx="6" className="fill-sky-100 stroke-sky-300 dark:fill-sky-950/60 dark:stroke-sky-700" strokeWidth="1.5" />
              )}
              <rect x="10" y="114" width="260" height="36" rx="4" className="fill-emerald-100 stroke-emerald-300 dark:fill-emerald-950/60 dark:stroke-emerald-700" strokeWidth="1.5" />
              <text x="20" y="136" fontSize="11" fontWeight="700" className="fill-emerald-950 dark:fill-emerald-200">지표면</text>
              {heatAtmMode === 'with-atm' && (
                <text x="20" y="56" fontSize="11" fontWeight="700" className="fill-sky-800 dark:fill-sky-300">대기 (온실 기체)</text>
              )}
              {/* Solar radiation in */}
              <line x1="78" y1="12" x2="78" y2="112" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3.5" />
              <polygon points="78,116 73,106 83,106" className="fill-amber-600 dark:fill-amber-400" />
              <text x="24" y="24" fontSize="10" fontWeight="700" className="fill-amber-700 dark:fill-amber-300">태양 복사(가시광선)</text>

              {/* Earth radiation out */}
              <line x1="165" y1="112" x2="165" y2="16" className="stroke-red-600 dark:stroke-rose-400" strokeWidth="3.5" />
              <polygon points="165,10 160,20 170,20" className="fill-red-600 dark:fill-rose-400" />
              <text x="174" y="24" fontSize="10" fontWeight="700" className="fill-red-700 dark:fill-rose-300">지구 복사(적외선)</text>

              {heatAtmMode === 'with-atm' && (
                <>
                  <line x1="215" y1="68" x2="215" y2="110" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="3" strokeDasharray="4 2" />
                  <polygon points="215,115 210,105 220,105" className="fill-rose-600 dark:fill-rose-400" />
                  <text x="176" y="84" fontSize="10" fontWeight="700" className="fill-rose-700 dark:fill-rose-300">대기 재복사(98)</text>
                </>
              )}
            </svg>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {heatAtmMode === 'no-atm'
                ? '흡수한 태양 복사 에너지를 그대로 우주로 방출해 약 -18℃에서 복사 평형을 이룹니다.'
                : '지표 방출 145 중 133을 대기가 흡수했다가 98만큼 지표로 재복사하여 약 15℃의 더 높은 온도에서 복사 평형을 이룹니다.'}
            </p>
          </div>

          <div className="md:col-span-7 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
            <table className="w-full text-left text-xs border-collapse tabular-nums">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200">
                  <th className="py-2.5 px-3 font-bold">영역</th>
                  <th className="py-2.5 px-3 font-bold">흡수량 (수업 수정 기준)</th>
                  <th className="py-2.5 px-3 font-bold">방출량 (수업 수정 기준)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700 text-slate-700 dark:text-slate-300">
                <tr>
                  <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-slate-100">우주</td>
                  <td className="py-2.5 px-3">반사(30) + 지구 복사(70) = <strong>100</strong></td>
                  <td className="py-2.5 px-3">태양 복사 입사(100) = <strong>100</strong></td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-slate-100">대기</td>
                  <td className="py-2.5 px-3">태양 흡수(23) + 지표 방출 흡수(133) = <strong>156</strong></td>
                  <td className="py-2.5 px-3">우주로 방출(58) + 대기의 재복사(98) = <strong>156</strong></td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-slate-100">지표</td>
                  <td className="py-2.5 px-3">태양 흡수(47) + 대기의 재복사(98) = <strong>145</strong></td>
                  <td className="py-2.5 px-3">우주로 방출(12) + 대기로 방출(133) = <strong>145</strong></td>
                </tr>
              </tbody>
            </table>
            <div className="p-3 bg-amber-50/70 dark:bg-amber-950/40 border-t border-amber-200 dark:border-amber-800/70 text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
              <strong>수업 핵심 팁:</strong> 지표 → 대기 <strong>133</strong> = 지표면 복사 흡수(<strong>104</strong>) + 물의 증발 숨은열(<strong>24</strong>) + 대류와 전도(<strong>5</strong>). 대기의 우주 방출 <strong>58</strong>은 &ldquo;계산할 때 꼭 포함&rdquo;해야 58 + x = 156 → x = 98이 나옵니다!
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'global-warming-cycle') {
    const gases = [
      { name: '이산화 탄소 (CO₂)', pct: 75, source: '화석 연료 연소 · 삼림 벌채', color: 'bg-sky-700' },
      { name: '메테인 (CH₄)', pct: 18, source: '가축 사육 · 습지 · 영구동토층', color: 'bg-amber-600' },
      { name: '산화 이질소 (N₂O)', pct: 4, source: '질소 비료 · 화석 연료', color: 'bg-rose-600' },
      { name: '기타 (오존 등)', pct: 3, source: '산업 활동 · 오존 등', color: 'bg-slate-500' },
    ];
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            슬라이드 1·6쪽 도해 · 온실 기체 기여 비율과 지구 온난화 연쇄 영향
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            온실 기체 농도가 증가하면 지표면과 대기가 주고받는 에너지양이 증가해 지구의 평균 기온이 상승합니다.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="text-xs font-bold text-slate-900 dark:text-slate-100">주요 온실 기체 온난화 기여도 (수증기 제외 기준)</div>
            <div className="space-y-2.5">
              {gases.map((g) => (
                <div key={g.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{g.name}</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">{g.pct}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div className={`h-full ${g.color}`} style={{ width: `${g.pct}%` }} />
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{g.source}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="p-3.5 rounded-lg bg-rose-50/70 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 text-xs leading-relaxed">
              <div className="font-bold text-rose-950 dark:text-rose-200 mb-1">1. 원인 (산업 혁명 이후 급증)</div>
              <div className="text-rose-900 dark:text-rose-200/90">화석 연료 사용량 증가(CO₂ 농도 ↑), 토지 개발, 과도한 삼림 벌채</div>
            </div>
            <div className="p-3.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-xs leading-relaxed">
              <div className="font-bold text-amber-950 dark:text-amber-200 mb-1">2. 영향 (자연·인간 생활 연쇄 변화)</div>
              <div className="text-amber-900 dark:text-amber-200/90">해수면 <strong>상승</strong>(빙하 융해 + 해수 열팽창), 빙하 면적 <strong>감소</strong>, 기상 이변·재해 증가, 생물다양성 감소, 물 부족·식량난, 감염병 확산</div>
            </div>
            <div className="p-3.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 text-xs leading-relaxed">
              <div className="font-bold text-emerald-950 dark:text-emerald-200 mb-1">3. 3주체 대처 방안</div>
              <div className="text-emerald-900 dark:text-emerald-200/90">개인(대중교통·일회용품 줄이기·친환경 제품) / 기업(탄소 저감·지속 가능 에너지·효율 기술) / 국가(국제 협약·협력)</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'elnino-enso') {
    const rows = [
      { item: '동서 방향 해수면 경사', normal: '급하다', elnino: '완만하다' },
      { item: '동태평양 따뜻한 해수층 두께', normal: '얇다', elnino: '두껍다' },
      { item: '동태평양 수온 약층의 깊이', normal: '얕다 (용승 활발)', elnino: '깊다 (용승 약화)' },
      { item: '동태평양 어획량', normal: '많다 (영양염류·플랑크톤 풍부)', elnino: '적다' },
      { item: '서태평양 기압 & 날씨', normal: '저기압 · 상승 기류 · 강수 많음', elnino: '평상시보다 기압 ↑ · 하강 기류 · 가뭄/산불' },
      { item: '동태평양 기압 & 날씨', normal: '고기압 · 하강 기류 · 맑고 건조', elnino: '평상시보다 기압 ↓ · 상승 기류 · 폭우/홍수' },
    ];

    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              학습지 7~9쪽 도해 · 평상시 vs 엘니뇨 시기 비교 &amp; 위도 30° 사막화
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              엘니뇨 5단계: ① 무역풍 변화 → ② 표층 해수 이동 변화 → ③ 용승 세기 변화 → ④ 동태평양 수온 변화 → ⑤ 기압 배치 변화
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setEnsoDiagramMode('normal')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                ensoDiagramMode === 'normal'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              평상시 (용승 활발)
            </button>
            <button
              type="button"
              onClick={() => setEnsoDiagramMode('elnino')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                ensoDiagramMode === 'elnino'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              엘니뇨 시기 (무역풍 약화)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div
            className={`p-4 rounded-xl border ${
              ensoDiagramMode === 'normal'
                ? 'bg-sky-50/70 dark:bg-sky-950/40 border-sky-300 dark:border-sky-800'
                : 'bg-amber-50/70 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800'
            }`}
          >
            <div className="font-bold text-slate-900 dark:text-slate-100 mb-1">
              서태평양 (140°E · 인도네시아·호주)
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              {ensoDiagramMode === 'normal'
                ? '무역풍이 따뜻한 표층 해수를 서쪽으로 밀어 표층 수온 ↑ → 저기압 · 상승 기류 발달 → 많은 비가 내림.'
                : '서쪽으로 가는 따뜻한 해수가 줄어 수온 ↓ → 평상시보다 기압 ↑ · 하강 기류 발달 → 강수량 감소(가뭄·산불).'}
            </p>
          </div>
          <div
            className={`p-4 rounded-xl border ${
              ensoDiagramMode === 'normal'
                ? 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700'
                : 'bg-rose-50/70 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800'
            }`}
          >
            <div className="font-bold text-slate-900 dark:text-slate-100 mb-1">
              동태평양 (100°W · 페루·남아메리카)
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              {ensoDiagramMode === 'normal'
                ? '찬 해수의 용승 활발 → 표층 수온 ↓ · 좋은 어장 · 고기압 · 하강 기류 발달 → 맑고 건조한 날씨.'
                : '용승 약화 → 표층 수온 평년보다 ↑ · 어획량 감소 · 평상시보다 기압 ↓ · 상승 기류 발달 → 폭우·홍수.'}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200">
                <th className="py-2 px-3 font-bold">비교 항목 (슬라이드 9쪽 표)</th>
                <th className="py-2 px-3 font-bold">평상시</th>
                <th className="py-2 px-3 font-bold">엘니뇨 시기</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700 text-slate-700 dark:text-slate-300">
              {rows.map((r) => (
                <tr key={r.item}>
                  <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100">{r.item}</td>
                  <td className={`py-2 px-3 ${ensoDiagramMode === 'normal' ? 'font-bold text-sky-900 dark:text-sky-200 bg-sky-50/40 dark:bg-sky-950/30' : ''}`}>
                    {r.normal}
                  </td>
                  <td className={`py-2 px-3 ${ensoDiagramMode === 'elnino' ? 'font-bold text-rose-800 dark:text-rose-200 bg-rose-50/40 dark:bg-rose-950/30' : ''}`}>
                    {r.elnino}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-3.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
          <strong>사막화 핵심 (9쪽·11쪽):</strong> 대기 대순환의 영향으로 <strong>위도 30° 부근</strong>은 1년 내내 고기압대(하강 기류, 구름 잘 안 생김)가 형성되어 <strong>증발량 &gt; 강수량</strong>이므로 사하라·아라비아·그레이트 빅토리아 사막 등이 발달합니다.
        </div>
      </div>
    );
  }

  return null;
};
