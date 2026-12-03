import { CurriculumUnit } from '../../../types/study';

export const SCIENCE_B_CURRICULUM_UNITS: CurriculumUnit[] = [
  {
    id: 'b-neutral-1',
    groupLabel: 'III. 변화와 다양성 · 02. 산과 염기 및 중화 반응',
    chapterCode: '02-1강',
    chapterPath: 'III. 변화와 다양성 > 02. 산과 염기 및 중화 반응 (3~4쪽)',
    title: '1. 중화 반응의 원리와 이온 수·온도 변화, 생활 속 사례',
    subtitle:
      '산의 H⁺과 염기의 OH⁻이 1:1로 만나 물을 생성하는 알짜 반응부터, 구경꾼 이온의 개수 변화 그래프·중화열·생활 속 6대 중화 반응 사례까지 완벽 정리합니다.',
    textbookPages: '프린트 3~4쪽',
    worksheetPages: 'p.3 ~ p.4',
    accentDomain: 'biotech',
    specialDiagram: 'neutral-ions',
    learningObjectives: [
      '묽은 염산(HCl)과 수산화 나트륨(NaOH)의 반응에서 알짜 이온(H⁺, OH⁻)과 구경꾼 이온(Na⁺, Cl⁻)을 정확히 구분한다.',
      '일정량의 HCl에 NaOH를 조금씩 넣을 때 4가지 이온(H⁺, Cl⁻, Na⁺, OH⁻)의 개수 변화와 혼합 용액의 액성을 해석한다.',
      '중화점에서의 지시약 색 변화와 중화열에 의한 용액의 최고 온도 변화를 설명한다.',
      '생활 속의 중화 반응 6가지 사례와 산화·환원 반응 사례를 혼동하지 않고 구별한다.',
    ],
    sections: [
      {
        id: 'b1-sec1',
        number: '1',
        title: '중화 반응과 혼합 용액의 액성 (프린트 3쪽)',
        bullets: [
          {
            id: 'b1-b1',
            segments: [
              { type: 'text', content: '중화 반응의 정의: ' },
              { type: 'blank', id: 'b1-k1', content: '산', hint: 'H⁺을 내놓는 물질' },
              { type: 'text', content: '과 ' },
              { type: 'blank', id: 'b1-k2', content: '염기', hint: 'OH⁻을 내놓는 물질' },
              { type: 'text', content: '가 반응하여 ' },
              { type: 'blank', id: 'b1-k3', content: '물', hint: 'H₂O' },
              { type: 'text', content: '이 생성되는 반응 (추가로 염이 생성됨)' },
            ],
          },
          {
            id: 'b1-b2',
            segments: [
              { type: 'text', content: '알짜 이온 반응식: 산의 ' },
              { type: 'blank', id: 'b1-k4', content: '수소 이온(H⁺)', hint: '산의 공통성' },
              { type: 'text', content: '과 염기의 ' },
              { type: 'blank', id: 'b1-k5', content: '수산화 이온(OH⁻)', hint: '염기의 공통성' },
              { type: 'text', content: '이 ' },
              { type: 'blank', id: 'b1-k6', content: '1 : 1', hint: '개수비' },
              { type: 'text', content: '의 개수비로 반응하여 물(H₂O)을 생성한다. (H⁺ + OH⁻ → H₂O)' },
            ],
            subBullets: [
              {
                id: 'b1-sub1',
                segments: [
                  { type: 'text', content: '묽은 염산 이온화: HCl → H⁺ + Cl⁻ / 수산화 나트륨 이온화: NaOH → Na⁺ + OH⁻' },
                ],
              },
              {
                id: 'b1-sub2',
                segments: [
                  { type: 'text', content: '전체 반응식: HCl + NaOH → H₂O + Na⁺ + Cl⁻ (반응에 참여하지 않는 Na⁺과 Cl⁻은 ' },
                  { type: 'emphasis', content: '구경꾼 이온' },
                  { type: 'text', content: '으로 용액 속에 그대로 남는다.)' },
                ],
              },
            ],
          },
          {
            id: 'b1-b3',
            segments: [
              { type: 'text', content: '혼합 용액의 액성 판별: 혼합하는 두 수용액 속 H⁺과 OH⁻의 수 비교' },
            ],
            subBullets: [
              {
                id: 'b1-sub3',
                segments: [
                  { type: 'text', content: 'H⁺의 수 > OH⁻의 수 → 반응 후 H⁺이 남음 → ' },
                  { type: 'blank', id: 'b1-k7', content: '산성', hint: '남은 이온의 액성' },
                ],
              },
              {
                id: 'b1-sub4',
                segments: [
                  { type: 'text', content: 'H⁺의 수 = OH⁻의 수 → 완전히 중화됨(중화점) → ' },
                  { type: 'blank', id: 'b1-k8', content: '중성', hint: 'H⁺도 OH⁻도 없음' },
                ],
              },
              {
                id: 'b1-sub5',
                segments: [
                  { type: 'text', content: 'H⁺의 수 < OH⁻의 수 → 반응 후 OH⁻이 남음 → ' },
                  { type: 'blank', id: 'b1-k9', content: '염기성', hint: '남은 이온의 액성' },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'b1-sec2',
        number: '2',
        title: '일정량의 HCl에 NaOH를 넣을 때 이온 수 변화 (프린트 3쪽 표)',
        bullets: [
          {
            id: 'b1-b4',
            segments: [
              { type: 'text', content: '초기 상태(H⁺ 2N, Cl⁻ 2N)에 NaOH(Na⁺, OH⁻)를 N개씩 차례로 넣어 줄 때의 변화' },
            ],
            handwrittenMemo:
              '중요! 중화점에 도달하기 전(산성~중성)까지는 들어온 OH⁻ 1개가 기존 H⁺ 1개를 없애고 Na⁺ 1개가 대신 들어오므로, 용액 속 전체 이온 수는 4N으로 변하지 않고 일정합니다! 중화점 이후부터는 반응할 H⁺이 없어 Na⁺과 OH⁻이 둘 다 쌓이므로 전체 이온 수가 증가(6N)합니다.',
          },
        ],
        table: {
          title: 'HCl(2N)에 NaOH 수용액을 조금씩 넣을 때의 이온 수 및 액성 변화',
          headers: ['구분', '처음 (HCl 2N)', 'NaOH N개 추가', 'NaOH 2N 추가 (중화점)', 'NaOH 3N 추가'],
          rows: [
            {
              label: 'H⁺의 수(개)',
              cells: [
                [{ type: 'text', content: '2N' }],
                [{ type: 'blank', id: 'b1-t1', content: 'N', hint: '2N - N' }],
                [{ type: 'blank', id: 'b1-t2', content: '0', hint: '모두 반응' }],
                [{ type: 'text', content: '0' }],
              ],
            },
            {
              label: 'Cl⁻의 수(개)',
              cells: [
                [{ type: 'text', content: '2N' }],
                [{ type: 'text', content: '2N' }],
                [{ type: 'blank', id: 'b1-t3', content: '2N', hint: '구경꾼 이온 일정' }],
                [{ type: 'text', content: '2N' }],
              ],
            },
            {
              label: 'Na⁺의 수(개)',
              cells: [
                [{ type: 'text', content: '0' }],
                [{ type: 'text', content: 'N' }],
                [{ type: 'blank', id: 'b1-t4', content: '2N', hint: '넣어준 만큼 증가' }],
                [{ type: 'text', content: '3N' }],
              ],
            },
            {
              label: 'OH⁻의 수(개)',
              cells: [
                [{ type: 'text', content: '0' }],
                [{ type: 'text', content: '0' }],
                [{ type: 'text', content: '0' }],
                [{ type: 'blank', id: 'b1-t5', content: 'N', hint: '3N - 2N' }],
              ],
            },
            {
              label: '전체 이온 수',
              cells: [
                [{ type: 'text', content: '4N' }],
                [{ type: 'text', content: '4N (일정)' }],
                [{ type: 'emphasis', content: '4N (최소 구간)' }],
                [{ type: 'emphasis', content: '6N (증가)' }],
              ],
            },
            {
              label: '용액의 액성',
              cells: [
                [{ type: 'text', content: '산성' }],
                [{ type: 'blank', id: 'b1-t6', content: '산성', hint: 'H⁺ 남음' }],
                [{ type: 'blank', id: 'b1-t7', content: '중성', hint: '완전 중화' }],
                [{ type: 'blank', id: 'b1-t8', content: '염기성', hint: 'OH⁻ 남음' }],
              ],
            },
          ],
        },
      },
      {
        id: 'b1-sec3',
        number: '3',
        title: '중화점, 지시약 색 변화 및 용액의 온도 변화 (프린트 3~4쪽)',
        bullets: [
          {
            id: 'b1-b5',
            segments: [
              { type: 'blank', id: 'b1-k10', content: '중화점', hint: '완전 중화 지점' },
              { type: 'text', content: ': 산의 H⁺과 염기의 OH⁻이 모두 반응하여 중화 반응이 완결된 지점' },
            ],
          },
          {
            id: 'b1-b6',
            segments: [
              { type: 'text', content: '지시약의 색 변화: 중화점을 지나면 용액의 액성이 변하여 지시약의 색이 변한다. (BTB 용액: 산성 ' },
              { type: 'note', content: '노란색' },
              { type: 'text', content: ' · 중성 ' },
              { type: 'note', content: '초록색' },
              { type: 'text', content: ' · 염기성 ' },
              { type: 'note', content: '파란색' },
              { type: 'text', content: ')' },
            ],
          },
          {
            id: 'b1-b7',
            segments: [
              { type: 'blank', id: 'b1-k11', content: '중화열', hint: '발열 반응의 열' },
              { type: 'text', content: ': 중화 반응이 일어날 때 발생하는 열. 같은 농도의 HCl과 NaOH 부피를 다르게 섞으면 ' },
              { type: 'blank', id: 'b1-k12', content: '완전히 중화되었을 때', hint: 'H⁺과 OH⁻ 반응 수 최대' },
              { type: 'text', content: ' 용액의 온도가 가장 높다.' },
            ],
            subBullets: [
              {
                id: 'b1-sub6',
                segments: [
                  { type: 'text', content: '이유: 반응하는 H⁺과 OH⁻의 수가 많을수록 중화열이 많이 발생하기 때문이다.' },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'b1-sec4',
        number: '4',
        title: '생활 속의 중화 반응 6가지 (프린트 4쪽 표)',
        bullets: [
          {
            id: 'b1-b8',
            segments: [
              { type: 'text', content: '산성 물질과 염기성 물질이 서로 만나 중화되는 일상 사례를 정확히 구분해야 합니다.' },
            ],
          },
        ],
        table: {
          title: '프린트 4쪽 · IV. 생활 속의 중화 반응 총정리',
          headers: ['사례', '산성 물질 (원인)', '염기성 물질 (해결)', '원리 요약'],
          rows: [
            {
              label: '생선 비린내 제거',
              cells: [
                [{ type: 'blank', id: 'b1-l1', content: '레몬 즙', hint: '산성 물질' }],
                [{ type: 'text', content: '비린내 원인 물질(아민류)' }],
                [{ type: 'text', content: '산성 레몬 즙을 뿌려 염기성 비린내 물질 중화' }],
              ],
            },
            {
              label: '제산제 복용',
              cells: [
                [{ type: 'text', content: '과다 분비된 위산(HCl)' }],
                [{ type: 'blank', id: 'b1-l2', content: '제산제', hint: '약한 염기성' }],
                [{ type: 'text', content: '속 쓰릴 때 약한 염기성 제산제로 위산 중화' }],
              ],
            },
            {
              label: '산성화된 토양 중화',
              cells: [
                [{ type: 'text', content: '산성화된 토양' }],
                [{ type: 'blank', id: 'b1-l3', content: '석회 가루 / 뿌리혹박테리아', hint: '질소 화합물' }],
                [{ type: 'text', content: '석회 가루 또는 뿌리혹박테리아의 염기성 질소 화합물로 중화' }],
              ],
            },
            {
              label: '이산화 황 제거',
              cells: [
                [{ type: 'text', content: '산성비 유발 이산화 황(SO₂)' }],
                [{ type: 'blank', id: 'b1-l4', content: '산화 칼슘 · 석회석', hint: '공장 배출 전 처리' }],
                [{ type: 'text', content: '공장 굴뚝 배출 전 염기성 물질로 중화 제거' }],
              ],
            },
            {
              label: '양치질',
              cells: [
                [{ type: 'text', content: '음식물 분해 산성 물질' }],
                [{ type: 'text', content: '치약 속 염기성 물질' }],
                [{ type: 'text', content: '입안 충치 원인 산성 물질을 치약으로 중화' }],
              ],
            },
            {
              label: '벌레 물린 데 약 바르기',
              cells: [
                [{ type: 'text', content: '산성을 띠는 벌레의 독' }],
                [{ type: 'text', content: '치약·탄산수소 나트륨 수용액' }],
                [{ type: 'text', content: '염기성 약을 발라 산성 독으로 인한 붓기 완화' }],
              ],
            },
          ],
        },
        calloutBox: {
          title: '프린트 확인문제 4번 함정 구별: 중화 반응 vs 산화·환원 반응',
          segments: [
            { type: 'text', content: '반딧불이가 불빛을 내는 현상(생물 발광)과 해안가에 방치된 배가 녹스는 현상(철의 부식)은 모두 ' },
            { type: 'emphasis', content: '산화·환원 반응' },
            { type: 'text', content: '이며, 중화 반응이 아닙니다!' },
          ],
        },
      },
    ],
    deepDives: [
      {
        id: 'b1-dd1',
        title: '1등급 킬러: 전체 이온 수의 변화와 용액의 부피·농도 해석',
        summary: '일정량의 1가 산(HCl)에 1가 염기(NaOH)를 가할 때 전체 이온 수는 중화점까지 일정하다.',
        details: [
          'HCl(2N)에 NaOH를 넣을 때 중화점(2N) 전까지는 H⁺ 1개가 사라질 때마다 Na⁺ 1개가 들어오므로 양이온 수 = 2N, 음이온(Cl⁻) 수 = 2N, 총 이온 수 = 4N으로 일정합니다.',
          '중화점을 지나면 더 이상 반응할 H⁺이 없으므로 들어오는 Na⁺과 OH⁻이 모두 남아 1N 넣을 때마다 전체 이온 수는 2N씩(4N → 6N → 8N) 증가합니다.',
          '반면 단위 부피당 전체 이온 수(농도)는 중화점까지는 전체 이온 수가 4N으로 일정한데 전체 부피가 계속 늘어나므로 감소하다가, 중화점 이후에도 물과 NaOH 혼합에 따라 그래프 기울기가 달라집니다.',
        ],
        examTrap:
          '선지에서 "중화점까지 전체 이온 수는 계속 증가한다"라고 나오면 오답! 같은 농도 또는 1가-1가 적정에서는 중화점까지 전체 이온 수가 일정하게 유지됩니다.',
      },
      {
        id: 'b1-dd2',
        title: '프린트 확인문제 3-(3) 핵심 함정: "염(Salt)"의 정확한 정의',
        summary: '염은 "산의 음이온"과 "염기의 양이온"이 결합해 만들어진 물질입니다.',
        details: [
          'HCl(산)의 양이온(H⁺)과 NaOH(염기)의 음이온(OH⁻)이 만나 생성되는 것은 "물(H₂O)"입니다.',
          '남아 있는 산의 음이온(Cl⁻)과 염기의 양이온(Na⁺)이 결합한 물질(NaCl 등)을 "염"이라고 부릅니다.',
        ],
        examTrap:
          '확인문제 3-(3): "염은 산의 양이온과 염기의 음이온이 결합한 물질이다." → X! 반대로 "산의 음이온과 염기의 양이온"입니다.',
      },
      {
        id: 'b1-dd3',
        title: '지시약 3종 색 변화 암기 (BTB · 페놀프탈레인 · 메틸오렌지)',
        summary: '탐구 실험에서는 BTB가 주로 쓰이지만 객관식 보기에는 페놀프탈레인과 메틸오렌지도 함께 출제됩니다.',
        details: [
          'BTB 용액: 산성(노란색) → 중성(초록색) → 염기성(파란색)',
          '페놀프탈레인 용액: 산성(무색) → 중성(무색) → 염기성(붉은색) [염기성만 구별 가능!]',
          '메틸오렌지 용액: 산성(붉은색) → 중성(주황색) → 염기성(노란색)',
        ],
        examTrap:
          '페놀프탈레인 용액은 산성과 중성이 모두 무색이므로 중화점 도달 여부를 페놀프탈레인 색만으로 산성→중성 구별할 수는 없습니다.',
      },
      {
        id: 'b1-dd4',
        title: '1등급 계산 핵심: 전하량 보존(총 양이온 수 = 총 음이온 수) & 혼합 용액 재혼합',
        summary: '1가 산(HCl)과 1가 염기(NaOH)를 섞은 용액에서는 액성과 무관하게 항상 양이온 수와 음이온 수가 1:1로 같습니다.',
        details: [
          '전하량 보존 원리: H⁺·Na⁺(모두 +1가)와 Cl⁻·OH⁻(모두 -1가)만 존재하므로, 반응 전·중·후 어느 지점에서나 「용액 속 총 양이온 수 = 총 음이온 수」가 성립합니다(중성에서는 Na⁺ 수 = Cl⁻ 수).',
          '산성/염기성 용액끼리 재혼합 문제(문항 39 유형): 예) H⁺ 3N, Cl⁻ 3N에 NaOH 2N을 넣은 용액 I(남은 H⁺ 1N)과 NaOH 4N을 넣은 용액 II(남은 OH⁻ 1N)를 섞으면 남은 H⁺ 1N과 OH⁻ 1N이 1:1로 만나 정확히 중성이 됩니다.',
          '구경꾼 이온의 개수만 따라가면 농도나 부피가 달라도 실제 반응한 H⁺·OH⁻ 양과 액성을 빠르고 정확하게 판정할 수 있습니다.',
        ],
        examTrap: '서로 다른 농도의 HCl과 NaOH를 섞을 때는 부피비가 1:1이 아니어도 H⁺ 개수와 OH⁻ 개수가 같을 때 중화점이 되며, 1가 산·염기 혼합 시 양이온 총수 ≠ 음이온 총수가 되는 경우는 절대 없습니다.',
      },
    ],
    oxChecks: [
      {
        id: 'b1-ox1',
        statement: '산과 염기가 반응하여 물이 생성되는 반응을 중화 반응이라고 한다.',
        isTrue: true,
        explanation: '프린트 4쪽 확인문제 3-(1) 정답 O. H⁺과 OH⁻이 반응하여 H₂O가 생성됩니다.',
      },
      {
        id: 'b1-ox2',
        statement: '중화 반응에서 반응하는 수소 이온(H⁺)과 수산화 이온(OH⁻)의 개수비는 1 : 1이다.',
        isTrue: true,
        explanation: '프린트 4쪽 확인문제 3-(2) 정답 O. 알짜 이온 반응식 H⁺ + OH⁻ → H₂O에서 1:1로 반응합니다.',
      },
      {
        id: 'b1-ox3',
        statement: '염은 산의 양이온과 염기의 음이온이 결합한 물질이다.',
        isTrue: false,
        explanation: '프린트 4쪽 확인문제 3-(3) 정답 X. 산의 음이온(예: Cl⁻)과 염기의 양이온(예: Na⁺)이 결합한 물질이 염입니다.',
      },
      {
        id: 'b1-ox4',
        statement: '중화 반응이 일어나면 중화열이 발생하여 용액의 온도가 높아진다.',
        isTrue: true,
        explanation: '프린트 4쪽 확인문제 3-(4) 정답 O. 중화 반응은 대표적인 발열 반응입니다.',
      },
      {
        id: 'b1-ox5',
        statement: '일정량의 묽은 염산에 수산화 나트륨 수용액을 계속 넣을 때, 염화 이온(Cl⁻)의 수는 중화점 이후 감소한다.',
        isTrue: false,
        explanation: 'Cl⁻은 반응에 참여하지 않는 구경꾼 이온이므로 수용액 내 총 개수가 처음부터 끝까지 일정합니다.',
      },
      {
        id: 'b1-ox6',
        statement: '묽은 염산과 수산화 나트륨 수용액의 중화 반응에서 알짜 이온은 H⁺과 OH⁻이다.',
        isTrue: true,
        explanation: '실제 반응에 참여하여 물(H₂O)을 만드는 H⁺과 OH⁻이 알짜 이온입니다.',
      },
      {
        id: 'b1-ox7',
        statement: '묽은 염산과 수산화 나트륨 수용액의 중화 반응에서 Na⁺과 Cl⁻은 반응에 참여하지 않는 구경꾼 이온이다.',
        isTrue: true,
        explanation: 'Na⁺과 Cl⁻은 수용액 속에 이온 상태 그대로 남아 있는 구경꾼 이온입니다.',
      },
      {
        id: 'b1-ox8',
        statement: '일정량의 묽은 염산(HCl)에 수산화 나트륨(NaOH) 수용액을 조금씩 넣을 때, 중화점 이전에는 용액의 액성이 염기성이다.',
        isTrue: false,
        explanation: '중화점 이전에는 반응하지 않은 H⁺이 남아 있으므로 용액의 액성은 산성입니다.',
      },
      {
        id: 'b1-ox9',
        statement: '일정량의 HCl(2N)에 NaOH 수용액을 조금씩 넣을 때, 중화점까지 용액 속 전체 이온 수는 4N으로 일정하다.',
        isTrue: true,
        explanation: '들어온 OH⁻ 1개가 H⁺ 1개를 없애는 대신 Na⁺ 1개가 새로 들어가므로 중화점까지는 전체 이온 수가 4N으로 일정합니다.',
      },
      {
        id: 'b1-ox10',
        statement: '일정량의 HCl에 NaOH 수용액을 중화점 이후까지 계속 넣으면 전체 이온 수는 변하지 않는다.',
        isTrue: false,
        explanation: '중화점 이후에는 반응할 H⁺이 없어 넣어준 Na⁺과 OH⁻이 모두 용액에 남으므로 전체 이온 수가 계속 증가합니다.',
      },
      {
        id: 'b1-ox11',
        statement: '중화 반응이 완결된 중화점에서는 H⁺과 OH⁻이 모두 반응하여 BTB 용액의 색이 초록색을 띤다.',
        isTrue: true,
        explanation: '중화점에서는 용액이 중성이므로 BTB 용액이 초록색을 띱니다.',
      },
      {
        id: 'b1-ox12',
        statement: '페놀프탈레인 용액은 산성과 중성에서 모두 무색을 띠며, 염기성에서 붉은색을 띤다.',
        isTrue: true,
        explanation: '페놀프탈레인 용액은 염기성에서만 붉은색으로 변하므로 산성과 중성을 색만으로 구별할 수 없습니다.',
      },
      {
        id: 'b1-ox13',
        statement: '메틸오렌지 용액은 산성에서 노란색, 염기성에서 붉은색을 띤다.',
        isTrue: false,
        explanation: '반대입니다. 메틸오렌지 용액은 산성에서 붉은색, 중성에서 주황색, 염기성에서 노란색을 띱니다.',
      },
      {
        id: 'b1-ox14',
        statement: '생선 비린내를 없애기 위해 레몬 즙을 뿌리는 것은 염기성 물질을 산성 물질로 중화하는 사례이다.',
        isTrue: true,
        explanation: '염기성 비린내 원인 물질(아민류)에 산성인 레몬 즙을 뿌려 중화시킵니다.',
      },
      {
        id: 'b1-ox15',
        statement: '위산 과다로 속이 쓰릴 때 제산제를 복용하는 것은 약한 산성 물질로 위액을 중화시키는 것이다.',
        isTrue: false,
        explanation: '위산(HCl)이 산성이므로 이를 중화하는 제산제는 약한 염기성 물질입니다.',
      },
      {
        id: 'b1-ox16',
        statement: '산성화된 토양에 석회 가루를 뿌리거나 콩과 식물의 뿌리혹박테리아가 만든 질소 화합물을 이용하는 것은 중화 반응 사례이다.',
        isTrue: true,
        explanation: '모두 염기성 물질로 산성화된 토양을 중화하여 농작물이 잘 자라게 하는 대표 사례입니다.',
      },
      {
        id: 'b1-ox17',
        statement: '공장 굴뚝의 이산화 황(SO₂)을 제거할 때는 산성 물질을 뿌려 중화한다.',
        isTrue: false,
        explanation: '산성비의 원인인 이산화 황을 제거할 때는 산화 칼슘이나 석회석 같은 염기성 물질을 이용합니다.',
      },
      {
        id: 'b1-ox18',
        statement: '벌레에 물렸을 때 치약이나 탄산수소 나트륨 수용액을 바르는 것은 산성 독을 염기성 물질로 중화하기 위함이다.',
        isTrue: true,
        explanation: '산성을 띠는 벌레의 독에 염기성 약을 발라 중화시켜 붓기와 가려움을 완화합니다.',
      },
      {
        id: 'b1-ox19',
        statement: '반딧불이가 불빛을 내는 현상과 해안가에 방치된 배가 녹스는 현상은 모두 중화 반응의 사례이다.',
        isTrue: false,
        explanation: '프린트 4쪽 확인문제 4번 핵심! 두 현상은 모두 중화 반응이 아니라 산화·환원 반응입니다.',
      },
      {
        id: 'b1-ox20',
        statement: '양치질할 때 치약 속 염기성 물질이 입안 음식물 분해로 생긴 산성 물질을 중화하여 충치를 예방한다.',
        isTrue: true,
        explanation: '입안 세균이 음식물을 분해하며 만든 산성 물질을 치약의 염기성 성분으로 중화합니다.',
      },
    ],
  },
  {
    id: 'b-neutral-2',
    groupLabel: 'III. 변화와 다양성 · 02. 산과 염기 및 중화 반응',
    chapterCode: '02-2강',
    chapterPath: 'III. 변화와 다양성 > 탐구 2. 산과 염기의 중화 반응 (5~6쪽)',
    title: '2. 탐구 2: HCl·NaOH 혼합 실험 (BTB 색·온도·전류·물의 양)',
    subtitle:
      '홈판 A~E의 부피 조합별 최고 온도와 BTB 색깔, "중화점(C)에서도 Na⁺, Cl⁻ 이온이 남아 전기가 흐른다"는 손글씨 핵심 포인트를 정복합니다.',
    textbookPages: '프린트 5~6쪽',
    worksheetPages: 'p.5 ~ p.6',
    accentDomain: 'biotech',
    specialDiagram: 'neutral-lab-graph',
    learningObjectives: [
      '전체 부피를 12 mL로 일정하게 유지할 때 C(6 mL + 6 mL)에서 온도가 가장 높은 이유를 설명한다.',
      'A·B가 염기성, D·E가 산성인 이유를 미반응 이온(OH⁻ / H⁺)으로 서술한다.',
      '중성인 홈판 C에서도 구경꾼 이온(Na⁺, Cl⁻) 때문에 전류가 흐른다는 사실을 이해한다.',
      'B와 D에서 생성된 물의 양이 같음을 1:1 반응 부피비로 증명하고, E에 NaOH 추가 시 온도 변화를 예측한다.',
    ],
    sections: [
      {
        id: 'b2-sec1',
        number: '1',
        title: '탐구 2 실험 과정 및 결과 데이터 (프린트 5쪽)',
        bullets: [
          {
            id: 'b2-b1',
            segments: [
              { type: 'text', content: '실험 과정: 같은 농도의 묽은 염산(HCl)과 수산화 나트륨(NaOH) 수용액의 처음 온도를 각각 측정한 뒤, 홈판 A~E에 전체 부피가 ' },
              { type: 'emphasis', content: '12 mL로 일정' },
              { type: 'text', content: '하게 섞어 최고 온도와 BTB 용액 색 변화를 관찰한다.' },
            ],
            handwrittenMemo:
              '필기 메모(p.5): 용액 C(중성)에도 구경꾼 이온인 Na⁺, Cl⁻ 이온이 남아 있기 때문에 전기(전류)가 흐릅니다!',
          },
        ],
        table: {
          title: '프린트 5쪽 탐구 2 결과표 · 홈판 A~E 분석',
          headers: ['홈판', 'A', 'B', 'C (중화점)', 'D', 'E'],
          rows: [
            {
              label: '묽은 염산(mL)',
              cells: [
                [{ type: 'text', content: '2' }],
                [{ type: 'text', content: '4' }],
                [{ type: 'text', content: '6' }],
                [{ type: 'text', content: '8' }],
                [{ type: 'text', content: '10' }],
              ],
            },
            {
              label: 'NaOH 수용액(mL)',
              cells: [
                [{ type: 'text', content: '10' }],
                [{ type: 'text', content: '8' }],
                [{ type: 'text', content: '6' }],
                [{ type: 'text', content: '4' }],
                [{ type: 'text', content: '2' }],
              ],
            },
            {
              label: '최고 온도(℃)',
              cells: [
                [{ type: 'text', content: '25' }],
                [{ type: 'text', content: '27' }],
                [{ type: 'blank', id: 'b2-t1', content: '29', hint: '최고 온도' }],
                [{ type: 'text', content: '27' }],
                [{ type: 'text', content: '25' }],
              ],
            },
            {
              label: 'BTB 용액 색',
              cells: [
                [{ type: 'text', content: '파란색' }],
                [{ type: 'text', content: '파란색' }],
                [{ type: 'blank', id: 'b2-t2', content: '초록색', hint: '중성 지시약 색' }],
                [{ type: 'text', content: '노란색' }],
                [{ type: 'text', content: '노란색' }],
              ],
            },
            {
              label: '용액의 액성',
              cells: [
                [{ type: 'text', content: '염기성' }],
                [{ type: 'text', content: '염기성' }],
                [{ type: 'blank', id: 'b2-t3', content: '중성', hint: '완전 중화' }],
                [{ type: 'text', content: '산성' }],
                [{ type: 'text', content: '산성' }],
              ],
            },
            {
              label: '남아 있는 이온',
              cells: [
                [{ type: 'text', content: 'Na⁺, Cl⁻, OH⁻' }],
                [{ type: 'text', content: 'Na⁺, Cl⁻, OH⁻' }],
                [{ type: 'emphasis', content: 'Na⁺, Cl⁻ (전류 흐름!)' }],
                [{ type: 'text', content: 'Na⁺, Cl⁻, H⁺' }],
                [{ type: 'text', content: 'Na⁺, Cl⁻, H⁺' }],
              ],
            },
          ],
        },
      },
      {
        id: 'b2-sec2',
        number: '2',
        title: '[3] 정리 & 해석 (프린트 6쪽 빈칸 완벽 정리)',
        bullets: [
          {
            id: 'b2-b2',
            segments: [
              { type: 'text', content: '1) A~E 중 중화가 완전히 일어난 것은? 혼합 용액의 온도가 가장 ' },
              { type: 'blank', id: 'b2-k1', content: '높은 C', hint: '29℃' },
              { type: 'text', content: '에서 중화가 완전히 일어나며, 같은 농도의 두 수용액은 ' },
              { type: 'blank', id: 'b2-k2', content: '1 : 1', hint: '6 mL : 6 mL' },
              { type: 'text', content: '의 부피비로 반응한다.' },
            ],
          },
          {
            id: 'b2-b3',
            segments: [
              { type: 'text', content: '2) A, B가 염기성인 까닭: 1:1 부피비로 반응하므로 반응하지 않은 ' },
              { type: 'blank', id: 'b2-k3', content: '수산화 이온(OH⁻)', hint: '염기의 원인 이온' },
              { type: 'text', content: '이 존재하기 때문이다.' },
            ],
          },
          {
            id: 'b2-b4',
            segments: [
              { type: 'text', content: '3) D, E가 산성인 까닭: 1:1 부피비로 반응하므로 반응하지 않은 ' },
              { type: 'blank', id: 'b2-k4', content: '수소 이온(H⁺)', hint: '산의 원인 이온' },
              { type: 'text', content: '이 존재하기 때문이다.' },
            ],
          },
          {
            id: 'b2-b5',
            segments: [
              { type: 'text', content: '4) 혼합 시 온도가 높아지는 까닭: H⁺과 OH⁻이 반응할 때 ' },
              { type: 'blank', id: 'b2-k5', content: '중화열', hint: '발생하는 열' },
              { type: 'text', content: '이 발생하기 때문이다.' },
            ],
          },
          {
            id: 'b2-b6',
            segments: [
              { type: 'text', content: '5) C의 온도가 가장 높은 까닭: 반응하는 H⁺과 OH⁻의 수가 가장 ' },
              { type: 'blank', id: 'b2-k6', content: '많기', hint: '6 mL씩 모두 반응' },
              { type: 'text', content: ' 때문이다.' },
            ],
          },
          {
            id: 'b2-b7',
            segments: [
              { type: 'text', content: '6) 전체 양(12 mL)이 같은데 온도가 다른 까닭: 반응하는 H⁺과 OH⁻의 수가 다르기 때문이다. 전체 양이 같으므로 반응하는 이온 수가 많아 ' },
              { type: 'emphasis', content: '중화열이 많이 발생할수록' },
              { type: 'text', content: ' 용액의 온도가 높다.' },
            ],
          },
        ],
        calloutBox: {
          title: '프린트 6쪽 확인문제 5번 (정답: ①, ⑤) 핵심 해설',
          segments: [
            { type: 'text', content: '① A에는 반응하지 않은 OH⁻이 남아 있다(O). ② 생성된 물의 양은 B(4 mL 반응)와 D(4 mL 반응)가 서로 같다(X). ③ C에는 Na⁺, Cl⁻ 이온이 존재한다(X). ④ D도 이온이 있어 전류가 흐른다(X). ⑤ E(산성)에는 H⁺이 남아 있으므로 NaOH를 넣으면 추가 중화 반응으로 온도가 높아진다(O).' },
          ],
        },
      },
    ],
    deepDives: [
      {
        id: 'b2-dd1',
        title: '1등급 출제 1순위: 중화점(C)에서 전류가 흐르는 이유와 전기 전도도',
        summary: '전류는 이온의 이동에 의해 흐르므로 중성 용액 C에도 전류가 흐릅니다.',
        details: [
          '많은 학생들이 "중성 = 이온이 없다"라고 착각하지만, 중화 반응에서 H⁺과 OH⁻만 결합해 물(H₂O)이 될 뿐 구경꾼 이온인 Na⁺(6 mL 분량)과 Cl⁻(6 mL 분량)은 용액 속에 그대로 녹아 있습니다.',
          '따라서 A~E 모든 홈판에서 전류가 흐릅니다! (단, 전체 부피 12 mL 내 농도가 같은 두 용액을 섞었을 때 전하량 보존으로 모든 혼합 용액의 총 이온 수도 12 mL 기준과 같지만, H⁺과 OH⁻의 이온 이동도가 크므로 중화점에서 전기 전도도가 가장 낮을 뿐 0이 되지는 않습니다.)',
        ],
        examTrap:
          '보기에 "C에는 이온이 존재하지 않아 전류가 흐르지 않는다"가 나오면 무조건 거짓(X)입니다.',
      },
      {
        id: 'b2-dd2',
        title: '생성된 물 분자 수 비교: B(4+8) vs D(8+4), A(2+10) vs E(10+2)',
        summary: '같은 농도의 산·염기는 적은 쪽의 부피(한계 반응물)만큼만 중화 반응해 물을 만듭니다.',
        details: [
          'B는 HCl 4 mL + NaOH 8 mL이므로 HCl 4 mL와 NaOH 4 mL만 반응하고 NaOH 4 mL가 남습니다 → 물 생성량 4 단위.',
          'D는 HCl 8 mL + NaOH 4 mL이므로 NaOH 4 mL와 HCl 4 mL만 반응하고 HCl 4 mL가 남습니다 → 물 생성량 4 단위.',
          '따라서 B와 D의 생성된 물의 양과 발생한 중화열(27℃)은 서로 같고, A와 E(각 2 단위, 25℃)도 서로 같습니다!',
        ],
        examTrap:
          'B와 D에서 온도가 같은 이유 = 반응한 H⁺·OH⁻ 수(생성된 물의 양)가 같고 전체 용액의 부피(12 mL)도 같기 때문입니다.',
      },
      {
        id: 'b2-dd3',
        title: '추가 적가 실험: E(또는 A)에 반대 용액을 조금 넣을 때의 변화',
        summary: '남아 있는 알짜 이온과 추가된 알짜 이온이 만나 추가 중화 반응이 일어납니다.',
        details: [
          '홈판 E(HCl 10 mL + NaOH 2 mL)에는 미반응 H⁺(8 mL 상당)이 남아 있습니다. 여기에 NaOH를 조금 더 넣으면 남은 H⁺과 새로 들어온 OH⁻이 중화 반응하여 물이 더 생성되고 중화열이 발생해 온도가 높아집니다.',
          '반대로 이미 염기성인 홈판 A에 NaOH를 더 넣으면 H⁺이 없으므로 중화 반응이 일어나지 않아 온도가 높아지지 않습니다.',
        ],
        examTrap:
          'E에 HCl(같은 산)을 더 넣으면 반응할 OH⁻이 없으므로 중화 반응이 일어나지 않아 온도가 높아지지 않습니다!',
      },
      {
        id: 'b2-dd4',
        title: '1등급 변형 실험 함정: 전체 부피 고정 이유 & 두 용액을 각각 2배 섞을 때의 최고 온도',
        summary: '부피를 통째로 2배 늘리면 생성된 물과 중화열은 2배가 되지만, 온도 상승 폭(최고 온도)은 변하지 않습니다!',
        details: [
          '탐구 2에서 전체 부피를 12 mL로 일정하게 유지한 이유: 발생하는 중화열이 같아도 열을 나누어 받는 전체 용액의 부피가 다르면 온도 변화(ΔT)만으로 중화점을 비교할 수 없기 때문입니다.',
          '부피 2배 실험 비교(문항 32 유형): (가) HCl 4 mL + NaOH 8 mL(총 12 mL, 물 4단위 생성) vs (나) HCl 8 mL + NaOH 16 mL(총 24 mL, 물 8단위 생성) → (나)는 발생한 총 중화열이 2배지만 전체 용액 부피도 2배이므로 최고 온도 상승 폭(최고 온도)은 (가)와 같습니다!',
          '반면 부피는 12 mL로 그대로 두고 두 수용액의 "농도"만 2배로 진하게 섞으면(문항 39 유형), 물 부피는 같은데 중화열만 2배가 되므로 최고 온도가 29℃보다 높아집니다(약 35℃).',
        ],
        examTrap: '"HCl 12 mL + NaOH 12 mL를 섞으면 C(6+6)보다 최고 온도가 2배 더 많이 올라간다" → 오답! 물 생성량과 중화열은 2배이지만 전체 용액도 24 mL로 2배이므로 최고 온도(29℃)는 C와 같습니다.',
      },
    ],
    oxChecks: [
      {
        id: 'b2-ox1',
        statement: '탐구 2의 홈판 B와 D에서 중화 반응으로 생성된 물의 양은 서로 같다.',
        isTrue: true,
        explanation: 'B(4+8)와 D(8+4) 모두 4 mL씩만 1:1 반응하므로 생성된 물의 양이 같습니다.',
      },
      {
        id: 'b2-ox2',
        statement: '중성인 홈판 C에는 이온이 전혀 존재하지 않아 전류가 흐르지 않는다.',
        isTrue: false,
        explanation: '프린트 5~6쪽 핵심! C에는 구경꾼 이온 Na⁺과 Cl⁻이 존재하므로 전류가 흐릅니다.',
      },
      {
        id: 'b2-ox3',
        statement: '홈판 D에 BTB 용액을 떨어뜨리면 초록색을 띤다.',
        isTrue: false,
        explanation: 'D는 HCl 8 mL + NaOH 4 mL로 H⁺이 남아 산성이므로 BTB 용액이 노란색을 띱니다.',
      },
      {
        id: 'b2-ox4',
        statement: '홈판 E에 수산화 나트륨(NaOH) 수용액을 추가로 넣어 주면 용액의 온도가 높아진다.',
        isTrue: true,
        explanation: 'E에는 미반응 H⁺이 남아 있으므로 NaOH를 넣으면 추가 중화 반응이 일어나 중화열이 발생합니다.',
      },
      {
        id: 'b2-ox5',
        statement: '홈판 A에 수산화 나트륨(NaOH) 수용액을 추가로 넣어도 중화 반응이 일어나지 않는다.',
        isTrue: true,
        explanation: 'A는 이미 염기성으로 H⁺이 남아 있지 않으므로 NaOH를 더 넣어도 추가 중화 반응은 일어나지 않습니다.',
      },
      {
        id: 'b2-ox6',
        statement: '탐구 2에서 같은 농도의 묽은 염산과 수산화 나트륨 수용액은 1 : 2의 부피비로 완전히 중화된다.',
        isTrue: false,
        explanation: '홈판 C(묽은 염산 6 mL + 수산화 나트륨 수용액 6 mL)에서 완전히 중화되었으므로 1 : 1의 부피비로 반응합니다.',
      },
      {
        id: 'b2-ox7',
        statement: '홈판 A~E의 전체 혼합 용액 부피는 모두 12 mL로 일정하게 유지하였다.',
        isTrue: true,
        explanation: 'A(2+10), B(4+8), C(6+6), D(8+4), E(10+2) 모두 전체 부피가 12 mL로 같습니다.',
      },
      {
        id: 'b2-ox8',
        statement: '홈판 C의 혼합 용액 온도가 29℃로 가장 높은 까닭은 반응한 H⁺과 OH⁻의 수가 가장 많기 때문이다.',
        isTrue: true,
        explanation: '전체 부피가 같은 조건에서 반응한 알짜 이온 수가 가장 많아 중화열이 최대로 발생했습니다.',
      },
      {
        id: 'b2-ox9',
        statement: '홈판 A와 B가 염기성을 띠는 까닭은 반응하지 않고 남은 수산화 이온(OH⁻)이 존재하기 때문이다.',
        isTrue: true,
        explanation: 'A와 B는 NaOH의 부피가 HCl보다 크므로 반응 후 OH⁻이 남아 염기성입니다.',
      },
      {
        id: 'b2-ox10',
        statement: '홈판 A와 B에 BTB 용액을 떨어뜨리면 모두 노란색을 띤다.',
        isTrue: false,
        explanation: 'A와 B는 염기성이므로 BTB 용액 색이 파란색을 띱니다. 노란색은 산성인 D와 E입니다.',
      },
      {
        id: 'b2-ox11',
        statement: '홈판 A~E 중 페놀프탈레인 용액을 떨어뜨렸을 때 붉은색으로 변하는 홈판은 A와 B 두 곳이다.',
        isTrue: true,
        explanation: '페놀프탈레인은 염기성(A, B)에서만 붉은색으로 변하고 중성(C)·산성(D, E)에서는 무색입니다.',
      },
      {
        id: 'b2-ox12',
        statement: '홈판 D와 E에는 반응하지 않은 H⁺이 남아 있어 산성을 띤다.',
        isTrue: true,
        explanation: 'D(8+4)와 E(10+2)는 HCl이 과량으로 들어가 미반응 H⁺이 남아 산성을 띱니다.',
      },
      {
        id: 'b2-ox13',
        statement: '홈판 A~E 가운데 전류가 흐르는 홈판은 산성이나 염기성인 A, B, D, E뿐이다.',
        isTrue: false,
        explanation: 'C에도 구경꾼 이온(Na⁺, Cl⁻)이 존재하므로 A~E 모든 홈판에서 전류가 흐릅니다.',
      },
      {
        id: 'b2-ox14',
        statement: '홈판 A와 E에서 중화 반응으로 생성된 물의 양은 서로 같다.',
        isTrue: true,
        explanation: 'A(2+10)와 E(10+2) 모두 적은 쪽인 2 mL만큼만 반응하므로 생성된 물의 양과 최고 온도(25℃)가 같습니다.',
      },
      {
        id: 'b2-ox15',
        statement: '홈판 C보다 홈판 B에서 생성된 물의 양이 더 많다.',
        isTrue: false,
        explanation: '생성된 물의 양은 C(6 mL 반응)가 가장 많고, B와 D는 4 mL 반응, A와 E는 2 mL 반응입니다.',
      },
      {
        id: 'b2-ox16',
        statement: '홈판 B와 D는 남아 있는 알짜 이온의 종류는 서로 다르지만, 최고 온도는 27℃로 같다.',
        isTrue: true,
        explanation: 'B에는 OH⁻, D에는 H⁺이 남지만 반응한 양(4 mL)과 전체 부피(12 mL)가 같아 최고 온도가 27℃로 같습니다.',
      },
      {
        id: 'b2-ox17',
        statement: '홈판 E에 묽은 염산(HCl)을 추가로 넣으면 중화 반응이 더 일어나 온도가 높아진다.',
        isTrue: false,
        explanation: 'E는 이미 H⁺이 남은 산성 용액이므로 HCl을 더 넣어도 반응할 OH⁻이 없어 중화 반응이 일어나지 않습니다.',
      },
      {
        id: 'b2-ox18',
        statement: '홈판 B에 묽은 염산(HCl) 4 mL를 추가로 넣으면 완전히 중화되어 중성이 된다.',
        isTrue: true,
        explanation: 'B(HCl 4 mL + NaOH 8 mL)에는 미반응 NaOH 4 mL에 해당하는 OH⁻이 남아 있으므로 HCl 4 mL를 넣으면 완전 중화됩니다.',
      },
      {
        id: 'b2-ox19',
        statement: '홈판 C에 들어 있는 구경꾼 이온인 Na⁺의 수와 Cl⁻의 수는 서로 같다.',
        isTrue: true,
        explanation: '같은 농도의 NaOH 6 mL와 HCl 6 mL가 들어갔으므로 Na⁺ 수와 Cl⁻ 수가 1:1로 같습니다.',
      },
      {
        id: 'b2-ox20',
        statement: '전체 혼합 용액의 부피를 12 mL로 같게 하지 않으면 최고 온도만으로 중화점을 비교하기 어렵다.',
        isTrue: true,
        explanation: '같은 중화열이 발생해도 전체 용액의 부피(열을 나누어 받는 물의 양)가 다르면 온도 상승 폭이 달라지기 때문입니다.',
      },
    ],
  },
  {
    id: 'b-energy-3',
    groupLabel: 'III. 변화와 다양성 · 03. 물질 변화에서 에너지의 출입',
    chapterCode: '03강',
    chapterPath: '1. 변화와 다양성 > 2. 화학 변화 > 03. 물질 변화에서 에너지의 출입 (활동지 5쪽)',
    title: '3. 물질 변화에서의 열에너지 출입 (발열·흡열과 생활·생명·지구 사례)',
    subtitle:
      '물리 변화·화학 변화·생명 및 지구 현상에서 열에너지가 방출되거나 흡수되는 원리와 주변 온도 변화를 활동지 빈칸과 함께 완벽히 구분합니다.',
    textbookPages: '교과서 46~51쪽',
    worksheetPages: '활동지 p.5',
    accentDomain: 'biotech',
    specialDiagram: 'energy-transfer',
    learningObjectives: [
      '물리 변화(상태 변화)와 화학 변화에서 열에너지가 방출되거나 흡수되는 구체적 사례를 구분한다.',
      '열에너지 방출 시 주변 온도가 높아지고, 흡수 시 주변 온도가 낮아지는 인과관계를 설명한다.',
      '과수원 냉해 예방, 손난로, 얼음주머니, 제빵 소다 열분해 등 일상생활 사례의 에너지 출입 방향을 분류한다.',
      '세포호흡, 광합성, 태풍의 발달 과정에서 나타나는 에너지 출입을 정확히 연결한다.',
    ],
    sections: [
      {
        id: 'b3-sec1',
        number: '1',
        title: '물질 변화와 에너지의 출입 (활동지 1번)',
        bullets: [
          {
            id: 'b3-b1',
            segments: [
              { type: 'text', content: '(1) 물리 변화와 에너지의 출입' },
            ],
            subBullets: [
              {
                id: 'b3-sub1',
                segments: [
                  { type: 'text', content: '더운 여름날 소나기가 내리기 전에는 수증기가 물로 상태 변화(응결)하면서 열에너지를 ' },
                  { type: 'blank', id: 'b3-k1', content: '방출', hint: '기체 → 액체' },
                  { type: 'text', content: '하여 날씨가 후덥지근하다.' },
                ],
              },
              {
                id: 'b3-sub2',
                segments: [
                  { type: 'text', content: '더운 여름날 도로에 물을 뿌리면 물이 수증기로 기화하면서 열에너지를 ' },
                  { type: 'blank', id: 'b3-k2', content: '흡수', hint: '액체 → 기체' },
                  { type: 'text', content: '하여 시원해진다.' },
                ],
              },
            ],
          },
          {
            id: 'b3-b2',
            segments: [
              { type: 'text', content: '(2) 화학 변화와 에너지의 출입' },
            ],
            subBullets: [
              {
                id: 'b3-sub3',
                segments: [
                  { type: 'text', content: '나무의 연소, 산과 염기의 중화 반응에서는 열에너지가 ' },
                  { type: 'blank', id: 'b3-k3', content: '방출', hint: '발열 반응' },
                  { type: 'text', content: '된다.' },
                ],
              },
              {
                id: 'b3-sub4',
                segments: [
                  { type: 'text', content: '질산 암모늄과 수산화 바륨이 반응할 때, 물을 전기 분해할 때는 열에너지가 ' },
                  { type: 'blank', id: 'b3-k4', content: '흡수', hint: '흡열 반응' },
                  { type: 'text', content: '된다.' },
                ],
              },
            ],
          },
          {
            id: 'b3-b3',
            segments: [
              { type: 'text', content: '(3) 에너지의 출입과 주변 온도의 변화' },
            ],
            handwrittenMemo:
              '별표 핵심 포인트! "방출하면 주변 온도 높아짐", "흡수하면 주변 온도 낮아짐". 반응 물질 자체가 에너지를 방출해 주변 공기에 열을 주므로 온도계(주변) 눈금이 올라갑니다!',
            subBullets: [
              {
                id: 'b3-sub5',
                segments: [
                  { type: 'text', content: '물리 변화, 화학 변화와 같은 ' },
                  { type: 'blank', id: 'b3-k5', content: '물질 변화', hint: '물리+화학 변화' },
                  { type: 'text', content: '가 일어날 때 주변으로 열에너지를 방출하거나 주변으로부터 열에너지를 흡수한다.' },
                ],
              },
              {
                id: 'b3-sub6',
                segments: [
                  { type: 'text', content: '주변으로 열에너지를 방출하면 주변의 온도가 ' },
                  { type: 'blank', id: 'b3-k6', content: '높아', hint: '상승' },
                  { type: 'text', content: '지고, 주변으로부터 열에너지를 흡수하면 주변의 온도가 ' },
                  { type: 'blank', id: 'b3-k7', content: '낮아', hint: '하강' },
                  { type: 'text', content: '진다.' },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'b3-sec2',
        number: '2',
        title: '일상생활·생명 현상·지구 현상에서의 에너지 출입 이용 (활동지 2번)',
        bullets: [
          {
            id: 'b3-b4',
            segments: [
              { type: 'text', content: '(2) 생명 현상과 지구 현상에서의 에너지 출입' },
            ],
            subBullets: [
              {
                id: 'b3-sub7',
                segments: [
                  { type: 'text', content: '우리 몸속에서 세포호흡이 일어날 때 ' },
                  { type: 'blank', id: 'b3-k8', content: '방출', hint: '체온 유지·생명활동' },
                  { type: 'text', content: '되는 열에너지의 일부는 생명활동에 이용된다.' },
                ],
              },
              {
                id: 'b3-sub8',
                segments: [
                  { type: 'text', content: '식물은 생명을 유지하는 데 필요한 양분을 합성하는 광합성 과정에서 빛에너지를 ' },
                  { type: 'blank', id: 'b3-k9', content: '흡수', hint: '흡열 반응' },
                  { type: 'text', content: '한다.' },
                ],
              },
              {
                id: 'b3-sub9',
                segments: [
                  { type: 'text', content: '태풍은 바다에서 태양 에너지를 흡수하여 증발한 수증기가 물로 응결되는 과정에서 열에너지를 ' },
                  { type: 'blank', id: 'b3-k10', content: '방출', hint: '응결열' },
                  { type: 'text', content: '하며 발달한다.' },
                ],
              },
            ],
          },
        ],
        table: {
          title: '활동지 2-(1) 일상생활에서의 에너지 출입 이용 비교',
          headers: ['구분', '열에너지 ① 방출 (주변 온도 ↑)', '열에너지 ② 흡수 (주변 온도 ↓)'],
          rows: [
            {
              label: '대표 사례 1 (물리 변화)',
              cells: [
                [{ type: 'text', content: '과수원에서 개화 시기에 물을 뿌려 냉해를 예방한다. (물이 얼면서 열 방출)' }],
                [{ type: 'text', content: '신선식품을 배달할 때 얼음주머니를 넣어 신선도를 유지한다. (얼음이 녹으며 열 흡수)' }],
              ],
            },
            {
              label: '대표 사례 2 (화학 변화)',
              cells: [
                [{ type: 'text', content: '일회용 손난로 속 철 가루가 산소와 반응하여 손난로가 따뜻해진다. (철의 산화)' }],
                [{ type: 'text', content: '제빵 소다(탄산수소 나트륨)를 넣어 빵을 구울 때 분해되면서 반죽이 부풀어 오른다. (열분해)' }],
              ],
            },
          ],
        },
      },
    ],
    deepDives: [
      {
        id: 'b3-dd1',
        title: '1등급 서술형 단골: 과수원 냉해 예방 & 일회용 손난로의 원리 비교',
        summary: '둘 다 열에너지를 "방출"해 주변 온도를 높여 주지만, 변화의 종류가 다릅니다.',
        details: [
          '과수원에 물을 뿌려 냉해를 예방하는 현상은 액체인 물이 고체인 얼음으로 응고하면서 주변으로 열에너지를 방출해 식물의 온도가 급격히 내려가는 것을 막는 "물리 변화"입니다.',
          '일회용 손난로는 속의 철 가루가 공기 중 산소와 반응하여 산화 철이 되면서 열에너지를 방출하는 "화학 변화(산화 반응)"입니다.',
        ],
        examTrap:
          '"과수원 물 뿌리기와 손난로는 모두 화학 변화이다"라고 나오면 오답! 과수원은 상태 변화(물리 변화), 손난로는 철의 산화(화학 변화)입니다.',
      },
      {
        id: 'b3-dd2',
        title: '수증기 응결 vs 기화 · 태풍 발달의 에너지 출입 방향',
        summary: '태풍은 증발 시 태양 에너지를 흡수하지만, "발달"의 직접적 원동력은 응결 시 열에너지 방출입니다.',
        details: [
          '고체(얼음) → 액체(물) → 기체(수증기) 방향으로 갈수록 분자 운동이 활발해지므로 주변의 열에너지를 "흡수"합니다. (융해, 기화, 승화)',
          '반대로 기체(수증기) → 액체(물) → 고체(얼음) 방향으로 갈수록 주변으로 열에너지를 "방출"합니다. (응결, 응고)',
          '태풍은 수증기가 상승해 물(구름)로 응결할 때 방출되는 막대한 잠열(열에너지)이 주위 공기를 데워 상승 기류를 강하게 만들면서 발달합니다.',
        ],
        examTrap:
          '활동지 문장 그대로: "수증기가 물로 응결되는 과정에서 열에너지를 (방출)하며 발달한다" — 흡수라고 헷갈리지 마세요!',
      },
      {
        id: 'b3-dd3',
        title: '제빵 소다(탄산수소 나트륨)와 질산 암모늄·수산화 바륨 반응',
        summary: '활동지에 나온 대표적인 흡열 화학 변화 3가지를 통째로 외워두세요.',
        details: [
          '① 질산 암모늄(NH₄NO₃) + 수산화 바륨(Ba(OH)₂) 반응: 주변 열을 강하게 흡수해 삼각 플라스크 아래 젖은 나무판의 물이 얼어붙을 정도로 온도가 내려갑니다.',
          '② 물의 전기 분해(2H₂O → 2H₂ + O₂): 전기 에너지를 흡수해 일어나는 분해 반응입니다.',
          '③ 제빵 소다(탄산수소 나트륨, NaHCO₃)의 열분해(2NaHCO₃ → Na₂CO₃ + H₂O + CO₂): 오븐의 열에너지를 흡수해 이산화 탄소 기체가 발생하며 빵 반죽을 부풀립니다.',
        ],
        examTrap:
          '빵을 구울 때 반죽이 부푸는 것은 물리 변화가 아니라 탄산수소 나트륨이 열을 흡수해 분해되는 "화학 변화(흡열)"입니다.',
      },
      {
        id: 'b3-dd4',
        title: '1등급 4분면 분류: (물리 변화 / 화학 변화) × (열 방출 / 열 흡수) 총정리',
        summary: '고난도 문항은 "변화의 종류"와 "주변 온도 변화 방향" 두 조건을 동시에 교차 검증하게 출제됩니다.',
        details: [
          '① 물리 변화 + 열 방출(주변 온도 ↑): 소나기 전 수증기 응결(후덥지근함), 태풍 발달(수증기→물 응결열), 과수원 냉해 예방 물 뿌리기(물→얼음 응고열)',
          '② 물리 변화 + 열 흡수(주변 온도 ↓): 여름철 도로 물 뿌리기(물→수증기 기화열), 바다 해수 증발, 신선식품 얼음주머니(얼음→물 융해열)',
          '③ 화학 변화 + 열 방출(주변 온도 ↑): 나무·연료 연소, 산-염기 중화 반응, 일회용 손난로(철 가루 산화), 우리 몸의 세포호흡',
          '④ 화학 변화 + 열 흡수(주변 온도 ↓): 질산 암모늄+수산화 바륨 반응, 물의 전기 분해, 제빵 소다(NaHCO₃) 열분해, 식물의 광합성',
        ],
        examTrap: '보기에서 "주변 온도를 낮추는 화학 변화"를 고를 때 얼음주머니나 도로 물 뿌리기(물리 변화!)를 고르지 않도록, 변화의 종류(물리 vs 화학)와 열 출입 방향(방출 vs 흡수)을 따로 확인하세요.',
      },
    ],
    oxChecks: [
      {
        id: 'b3-ox1',
        statement: '더운 여름날 소나기가 내리기 전에 날씨가 후덥지근한 이유는 수증기가 물로 응결하며 열에너지를 흡수하기 때문이다.',
        isTrue: false,
        explanation: '수증기가 물로 응결(기체→액체)할 때는 열에너지를 주변으로 "방출"하여 주변 기온이 높아지고 후덥지근해집니다.',
      },
      {
        id: 'b3-ox2',
        statement: '질산 암모늄과 수산화 바륨이 반응할 때 주변의 열에너지를 흡수하여 주변 온도가 낮아진다.',
        isTrue: true,
        explanation: '대표적인 흡열 반응으로 주변에서 열에너지를 흡수해 온도가 크게 내려갑니다.',
      },
      {
        id: 'b3-ox3',
        statement: '일회용 손난로는 철 가루가 산소와 반응하면서 열에너지를 방출하는 화학 변화의 이용 사례이다.',
        isTrue: true,
        explanation: '철 가루의 산화 반응(화학 변화)에서 방출되는 열에너지로 손을 따뜻하게 합니다.',
      },
      {
        id: 'b3-ox4',
        statement: '제빵 소다(탄산수소 나트륨)를 넣어 빵을 구울 때 반죽이 부푸는 것은 열에너지를 방출하는 과정이다.',
        isTrue: false,
        explanation: '탄산수소 나트륨이 열에너지를 "흡수"하여 분해(이산화 탄소 발생)되는 흡열 화학 변화입니다.',
      },
      {
        id: 'b3-ox5',
        statement: '태풍은 수증기가 물로 응결되는 과정에서 열에너지를 방출하며 발달한다.',
        isTrue: true,
        explanation: '활동지 2-(2) 핵심 내용입니다. 증발할 때는 흡수하고, 물로 응결할 때는 열에너지를 방출하며 발달합니다.',
      },
      {
        id: 'b3-ox6',
        statement: '더운 여름날 도로에 물을 뿌리면 물이 수증기로 기화하면서 열에너지를 흡수하여 주변이 시원해진다.',
        isTrue: true,
        explanation: '물이 수증기로 기화(액체→기체)할 때 주변으로부터 열에너지를 흡수하므로 주변 온도가 낮아집니다.',
      },
      {
        id: 'b3-ox7',
        statement: '나무의 연소와 산과 염기의 중화 반응이 일어날 때는 모두 열에너지가 흡수된다.',
        isTrue: false,
        explanation: '연소 반응과 중화 반응은 대표적인 발열 반응으로, 반응이 일어날 때 주변으로 열에너지를 방출합니다.',
      },
      {
        id: 'b3-ox8',
        statement: '물을 전기 분해하여 수소와 산소 기체를 얻는 과정에서는 열에너지나 전기 에너지가 흡수된다.',
        isTrue: true,
        explanation: '물의 전기 분해는 외부에서 에너지를 흡수하여 일어나는 대표적인 흡열 화학 변화입니다.',
      },
      {
        id: 'b3-ox9',
        statement: '물질 변화가 일어날 때 주변으로 열에너지를 방출하면 주변의 온도가 낮아진다.',
        isTrue: false,
        explanation: '주변으로 열에너지를 방출하면 주변이 열을 얻으므로 주변의 온도가 높아집니다.',
      },
      {
        id: 'b3-ox10',
        statement: '물질 변화가 일어날 때 주변으로부터 열에너지를 흡수하면 주변의 온도가 낮아진다.',
        isTrue: true,
        explanation: '주변의 열을 빼앗아 가므로 주변의 온도가 내려갑니다.',
      },
      {
        id: 'b3-ox11',
        statement: '과수원에서 개화 시기에 물을 뿌려 냉해를 예방하는 것은 물이 얼면서 열에너지를 방출하는 현상을 이용한 것이다.',
        isTrue: true,
        explanation: '액체인 물이 고체인 얼음으로 응고하면서 주변으로 열에너지를 방출해 식물의 온도가 급격히 떨어지는 것을 막습니다.',
      },
      {
        id: 'b3-ox12',
        statement: '과수원에 물을 뿌려 냉해를 예방하는 것과 일회용 손난로는 모두 화학 변화에서 방출되는 열을 이용한다.',
        isTrue: false,
        explanation: '손난로는 철 가루의 산화(화학 변화)이지만, 과수원 물 뿌리기는 물의 응고라는 상태 변화(물리 변화)를 이용한 것입니다.',
      },
      {
        id: 'b3-ox13',
        statement: '신선식품 배달 시 얼음주머니를 넣는 것은 얼음이 녹으면서 주변의 열에너지를 흡수하는 원리를 이용한 것이다.',
        isTrue: true,
        explanation: '고체인 얼음이 액체인 물로 융해할 때 주변의 열에너지를 흡수하여 상자 내부 온도를 낮게 유지합니다.',
      },
      {
        id: 'b3-ox14',
        statement: '질산 암모늄과 수산화 바륨을 섞은 삼각 플라스크 아래의 젖은 나무판 물이 어는 이유는 반응 시 열에너지를 흡수하기 때문이다.',
        isTrue: true,
        explanation: '두 물질의 반응이 주변(나무판 위의 물)으로부터 열에너지를 강하게 흡수하므로 물이 얼어붙을 만큼 온도가 내려갑니다.',
      },
      {
        id: 'b3-ox15',
        statement: '우리 몸속 세포에서 일어나는 세포호흡은 열에너지를 흡수하는 과정이다.',
        isTrue: false,
        explanation: '세포호흡이 일어날 때는 영양소가 분해되면서 에너지(열에너지 포함)를 방출하며, 이 에너지로 체온을 유지하고 생명활동을 합니다.',
      },
      {
        id: 'b3-ox16',
        statement: '식물의 광합성 과정에서는 빛에너지를 흡수하여 양분을 합성한다.',
        isTrue: true,
        explanation: '광합성은 빛에너지를 흡수하여 포도당 같은 양분을 만드는 흡열 과정입니다.',
      },
      {
        id: 'b3-ox17',
        statement: '고체인 얼음이 액체인 물로 변하거나, 액체인 물이 기체인 수증기로 변할 때는 모두 열에너지를 방출한다.',
        isTrue: false,
        explanation: '고체→액체(융해), 액체→기체(기화)로 갈수록 분자 운동이 활발해져 열에너지를 흡수합니다.',
      },
      {
        id: 'b3-ox18',
        statement: '일회용 손난로를 흔들면 따뜻해지는 것은 속의 철 가루가 산소와 반응하면서 열에너지를 방출하기 때문이다.',
        isTrue: true,
        explanation: '철의 산화 반응(화학 변화)이 진행되면서 방출하는 열에너지를 이용합니다.',
      },
      {
        id: 'b3-ox19',
        statement: '빵을 구울 때 제빵 소다(탄산수소 나트륨)가 열분해되면서 반죽이 부풀어 오르는 것은 물리 변화이다.',
        isTrue: false,
        explanation: '탄산수소 나트륨이 열에너지를 흡수하여 새로운 물질(이산화 탄소 등)로 분해되는 화학 변화입니다.',
      },
      {
        id: 'b3-ox20',
        statement: '바다에서 물이 증발해 수증기가 될 때는 태양 에너지를 흡수한다.',
        isTrue: true,
        explanation: '바다에서 물이 수증기로 증발(기화)할 때는 주변(태양)으로부터 에너지를 흡수하고, 이후 구름으로 응결할 때 열을 방출하며 태풍이 발달합니다.',
      },
    ],
  },
];
