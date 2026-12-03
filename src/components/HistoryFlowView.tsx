import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Eye,
  GitBranch,
  Lock,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { HISTORY_FLOW_ERAS, HISTORY_FLOW_NODES } from '../data/subjects/history/flowTree';
import { HistoryFlowEraId, HistoryFlowNode, HistoryFlowProgress } from '../types/study';

interface HistoryFlowViewProps {
  flowProgress: HistoryFlowProgress;
  onUnlockNode: (nodeId: string, cleanFirstTry: boolean) => void;
  onUnlockNodes: (nodeIds: string[], selectedNodeId?: string) => void;
  onSelectNode: (nodeId: string) => void;
  onResetFlow: () => void;
  onReturnToConcepts: () => void;
}

type NodeStatus = 'unlocked' | 'available' | 'locked';

interface EdgeGeometry {
  key: string;
  d: string;
  arrowPoints: string;
  state: 'unlocked' | 'frontier' | 'locked';
}

export const HistoryFlowView: React.FC<HistoryFlowViewProps> = ({
  flowProgress,
  onUnlockNode,
  onUnlockNodes,
  onSelectNode,
  onResetFlow,
  onReturnToConcepts,
}) => {
  const unlockedSet = useMemo(
    () => new Set(flowProgress.unlockedNodeIds),
    [flowProgress.unlockedNodeIds]
  );
  const cleanFirstTrySet = useMemo(
    () => new Set(flowProgress.cleanFirstTryIds),
    [flowProgress.cleanFirstTryIds]
  );

  const nodeMap = useMemo(
    () => new Map(HISTORY_FLOW_NODES.map((n) => [n.id, n])),
    []
  );

  const getNodeStatus = (node: HistoryFlowNode): NodeStatus => {
    if (unlockedSet.has(node.id)) return 'unlocked';
    const allPrereqsDone = node.prereqIds.every((id) => unlockedSet.has(id));
    return allPrereqsDone ? 'available' : 'locked';
  };

  const availableNodes = useMemo(
    () => HISTORY_FLOW_NODES.filter((n) => getNodeStatus(n) === 'available'),
    [unlockedSet]
  );

  const [reviewAllMode, setReviewAllMode] = useState(false);
  const [wrongPicksByNode, setWrongPicksByNode] = useState<Record<string, string[]>>({});
  const [lastWrongOptionId, setLastWrongOptionId] = useState<string | null>(null);
  const [justUnlockedId, setJustUnlockedId] = useState<string | null>(null);
  const [showReviewQuiz, setShowReviewQuiz] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const defaultSelectedId = useMemo(() => {
    if (flowProgress.selectedNodeId && nodeMap.has(flowProgress.selectedNodeId)) {
      return flowProgress.selectedNodeId;
    }
    if (availableNodes.length > 0) return availableNodes[0].id;
    return HISTORY_FLOW_NODES[HISTORY_FLOW_NODES.length - 1]?.id ?? 'f-liberation';
  }, [flowProgress.selectedNodeId, availableNodes, nodeMap]);

  const [selectedId, setSelectedId] = useState<string>(defaultSelectedId);

  useEffect(() => {
    setSelectedId(defaultSelectedId);
  }, [defaultSelectedId]);

  const selectedNode = nodeMap.get(selectedId) ?? HISTORY_FLOW_NODES[0];
  const selectedStatus = getNodeStatus(selectedNode);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const eraRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const inspectorRef = useRef<HTMLDivElement | null>(null);

  const [edges, setEdges] = useState<EdgeGeometry[]>([]);
  const [canvasSize, setCanvasSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  // Group nodes sequentially by Era and Row for clean HOI focus layout
  const erasWithRows = useMemo(() => {
    return HISTORY_FLOW_ERAS.map((era) => {
      const eraNodes = HISTORY_FLOW_NODES.filter((n) => n.eraId === era.id);
      const rowNumbers = Array.from(new Set(eraNodes.map((n) => n.row))).sort((a, b) => a - b);
      const rows = rowNumbers.map((rowNum) => {
        const nodesInRow = eraNodes.filter((n) => n.row === rowNum);
        return { rowNum, nodes: nodesInRow };
      });
      const eraUnlocked = eraNodes.filter((n) => unlockedSet.has(n.id)).length;
      return {
        era,
        rows,
        total: eraNodes.length,
        unlocked: eraUnlocked,
      };
    });
  }, [unlockedSet]);

  // Measure DOM coordinates to draw smooth cubic Bezier SVG connectors between focus plaques
  const recomputeEdges = () => {
    const container = canvasRef.current;
    if (!container) return;

    const cRect = container.getBoundingClientRect();
    if (cRect.width === 0 || cRect.height === 0) return;

    const nextEdges: EdgeGeometry[] = [];
    for (const child of HISTORY_FLOW_NODES) {
      const childEl = nodeRefs.current[child.id];
      if (!childEl) continue;
      const childRect = childEl.getBoundingClientRect();
      const x2 = childRect.left - cRect.left + childRect.width / 2;
      const y2 = childRect.top - cRect.top;

      const childUnlocked = unlockedSet.has(child.id);
      const childAvailable =
        !childUnlocked && child.prereqIds.every((pid) => unlockedSet.has(pid));

      for (const pid of child.prereqIds) {
        const parentEl = nodeRefs.current[pid];
        if (!parentEl) continue;
        const parentRect = parentEl.getBoundingClientRect();
        const x1 = parentRect.left - cRect.left + parentRect.width / 2;
        const y1 = parentRect.bottom - cRect.top;

        const dy = Math.max(18, y2 - y1);
        const cpOffset = Math.min(90, dy * 0.56);
        const endY = y2 - 6;

        const d =
          Math.abs(x1 - x2) < 2
            ? `M ${x1} ${y1} L ${x2} ${endY}`
            : `M ${x1} ${y1} C ${x1} ${y1 + cpOffset}, ${x2} ${endY - cpOffset}, ${x2} ${endY}`;

        const arrowPoints = `${x2 - 4.5},${y2 - 8} ${x2 + 4.5},${y2 - 8} ${x2},${y2 - 1}`;

        const parentUnlocked = unlockedSet.has(pid);
        let state: 'unlocked' | 'frontier' | 'locked' = 'locked';
        if (parentUnlocked && childUnlocked) {
          state = 'unlocked';
        } else if (parentUnlocked && childAvailable) {
          state = 'frontier';
        }

        nextEdges.push({
          key: `${pid}->${child.id}`,
          d,
          arrowPoints,
          state,
        });
      }
    }

    setCanvasSize({ width: cRect.width, height: cRect.height });
    setEdges(nextEdges);
  };

  useLayoutEffect(() => {
    recomputeEdges();
  }, [unlockedSet, selectedId, reviewAllMode]);

  useEffect(() => {
    const container = canvasRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      recomputeEdges();
    });
    observer.observe(container);
    window.addEventListener('resize', recomputeEdges);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', recomputeEdges);
    };
  }, [unlockedSet]);

  const handleSelectTreeNode = (nodeId: string, scrollIntoCenter = false) => {
    setSelectedId(nodeId);
    onSelectNode(nodeId);
    setLastWrongOptionId(null);
    setShowReviewQuiz(false);
    if (nodeId !== justUnlockedId) {
      setJustUnlockedId(null);
    }

    if (scrollIntoCenter) {
      const el = nodeRefs.current[nodeId];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    if (window.innerWidth < 1024 && inspectorRef.current && !scrollIntoCenter) {
      inspectorRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleJumpToEra = (eraId: HistoryFlowEraId) => {
    const el = eraRefs.current[eraId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleJumpToFrontier = () => {
    const target = availableNodes[0] ?? HISTORY_FLOW_NODES[HISTORY_FLOW_NODES.length - 1];
    if (target) {
      handleSelectTreeNode(target.id, true);
    }
  };

  const handlePickOption = (node: HistoryFlowNode, optionId: string, isCorrect: boolean) => {
    if (isCorrect) {
      const priorWrongs = wrongPicksByNode[node.id] ?? [];
      const cleanFirstTry = priorWrongs.length === 0;
      setLastWrongOptionId(null);
      setJustUnlockedId(node.id);
      onUnlockNode(node.id, cleanFirstTry);
    } else {
      setWrongPicksByNode((prev) => {
        const existing = prev[node.id] ?? [];
        if (existing.includes(optionId)) return prev;
        return {
          ...prev,
          [node.id]: [...existing, optionId],
        };
      });
      setLastWrongOptionId(optionId);
    }
  };

  const handleConfirmResetFlow = () => {
    setWrongPicksByNode({});
    setLastWrongOptionId(null);
    setJustUnlockedId(null);
    setShowReviewQuiz(false);
    setConfirmReset(false);
    onResetFlow();
    setSelectedId('f-liberation');
  };

  const totalCount = HISTORY_FLOW_NODES.length;
  const unlockedCount = HISTORY_FLOW_NODES.filter((n) => unlockedSet.has(n.id)).length;
  const cleanCount = HISTORY_FLOW_NODES.filter(
    (n) => unlockedSet.has(n.id) && cleanFirstTrySet.has(n.id)
  ).length;
  const progressPct = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

  const childNodes = useMemo(
    () => HISTORY_FLOW_NODES.filter((n) => n.prereqIds.includes(selectedNode.id)),
    [selectedNode.id]
  );
  const prereqNodes = useMemo(
    () =>
      selectedNode.prereqIds
        .map((id) => nodeMap.get(id))
        .filter((n): n is HistoryFlowNode => Boolean(n)),
    [selectedNode.prereqIds, nodeMap]
  );

  const missingAncestorIds = useMemo(() => {
    const visited = new Set<string>();
    const ordered: string[] = [];
    const visit = (id: string) => {
      const node = nodeMap.get(id);
      if (!node) return;
      for (const pid of node.prereqIds) {
        if (!visited.has(pid)) {
          visited.add(pid);
          visit(pid);
          if (!unlockedSet.has(pid)) {
            ordered.push(pid);
          }
        }
      }
    };
    visit(selectedNode.id);
    return ordered;
  }, [selectedNode.id, nodeMap, unlockedSet]);

  const handleUnlockUpToSelected = (includeSelected: boolean) => {
    const idsToUnlock = includeSelected
      ? [...missingAncestorIds, selectedNode.id]
      : [...missingAncestorIds];
    if (idsToUnlock.length === 0) return;
    setLastWrongOptionId(null);
    if (includeSelected) {
      setJustUnlockedId(selectedNode.id);
    }
    onUnlockNodes(idsToUnlock, selectedNode.id);
  };

  const currentWrongIds = wrongPicksByNode[selectedNode.id] ?? [];
  const activeWrongFeedbackOption = useMemo(() => {
    if (lastWrongOptionId) {
      return selectedNode.options.find((o) => o.id === lastWrongOptionId && !o.isCorrect) ?? null;
    }
    if (currentWrongIds.length > 0) {
      const latestId = currentWrongIds[currentWrongIds.length - 1];
      return selectedNode.options.find((o) => o.id === latestId && !o.isCorrect) ?? null;
    }
    return null;
  }, [selectedNode, lastWrongOptionId, currentWrongIds]);

  const eraMetaForSelected = HISTORY_FLOW_ERAS.find((e) => e.id === selectedNode.eraId);

  return (
    <div className="space-y-5">
      {/* Top Focus Command Header */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
              <GitBranch className="w-4 h-4" />
              <span>한국사2 전용 · 국가 중점(Focus Tree) 스타일 현대사 흐름 학습</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              한국 현대사 사건 흐름 트리 (1945~현재)
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              광복부터 현대까지 이어지는 26개 핵심 중점을 따라가며 역사의 인과를 짚어보세요. 중점을 해금할 때마다 상세 사건 해설과 파급 효과, 내신 구분 포인트를 확인할 수 있습니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleJumpToFrontier}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Compass className="w-3.5 h-3.5" />
              {availableNodes.length > 0 ? '현재 진행 중점으로' : '마지막 중점 보기'}
            </button>

            <button
              type="button"
              onClick={() => setReviewAllMode((v) => !v)}
              aria-pressed={reviewAllMode}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                reviewAllMode
                  ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-950 dark:text-amber-200'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              {reviewAllMode ? '복습용 전체 열람 중' : '복습용 전체 보기'}
            </button>

            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              흐름 초기화
            </button>
          </div>
        </div>

        {/* Progress strip + Era quick jumps */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-4 tabular-nums">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                중점 해금: {unlockedCount} / {totalCount} 단계 ({progressPct}%)
              </span>
              <span className="text-slate-600 dark:text-slate-400">
                한 번에 흐름 파악: <strong className="text-emerald-800 dark:text-emerald-400">{cleanCount}</strong>개
              </span>
            </div>

            <button
              type="button"
              onClick={onReturnToConcepts}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              개념 노트로 돌아가기
            </button>
          </div>

          <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-600 dark:bg-amber-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Interactive Era Quick Navigation */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {erasWithRows.map(({ era, total, unlocked }) => (
              <button
                key={era.id}
                type="button"
                onClick={() => handleJumpToEra(era.id)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 text-xs text-slate-700 dark:text-slate-300 transition-colors cursor-pointer whitespace-nowrap tabular-nums"
              >
                <span className="font-semibold text-slate-900 dark:text-slate-100">{era.code}</span>{' '}
                <span>{era.title}</span>{' '}
                <span className="text-slate-500 dark:text-slate-400">
                  ({unlocked}/{total})
                </span>
              </button>
            ))}
          </div>
        </div>

        {confirmReset && (
          <div className="p-3.5 rounded-lg border border-rose-200 dark:border-rose-800/70 bg-rose-50/80 dark:bg-rose-950/40 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-medium text-rose-950 dark:text-rose-200">
              중점 트리의 해금 기록을 처음(1945년 광복)부터 다시 시작할까요?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleConfirmResetFlow}
                className="px-3 py-1.5 rounded-md bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
              >
                처음부터 다시
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Two-Zone Workspace: Left Tactical HOI Blueprint Focus Tree + Right High-Legibility Detail Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: HOI-Style Dark Blueprint Focus Tree */}
        <div
          className="lg:col-span-7 xl:col-span-7 rounded-xl border border-slate-800 dark:border-slate-700 bg-[#0F172A] text-slate-100 p-4 sm:p-6 shadow-sm"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(148, 163, 184, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.06) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        >
          {/* Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 border-b border-slate-800 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5" />
                중점 완료
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-amber-300">
                <Compass className="w-3.5 h-3.5" />
                진행 가능 중점
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-400">
                <Lock className="w-3.5 h-3.5" />
                선행 중점 필요
              </span>
            </div>
            <span className="text-[11px] text-slate-400">
              중점 카드를 눌러 상세 해설 확인
            </span>
          </div>

          <div ref={canvasRef} className="relative space-y-12">
            {/* Smooth Bezier SVG Causal Connectors */}
            {canvasSize.width > 0 && canvasSize.height > 0 && (
              <svg
                aria-hidden="true"
                width={canvasSize.width}
                height={canvasSize.height}
                className="hidden sm:block pointer-events-none absolute inset-0 z-0"
              >
                {edges.map((edge) => {
                  if (edge.state === 'unlocked') {
                    return (
                      <g key={edge.key}>
                        <path
                          d={edge.d}
                          fill="none"
                          stroke="#10B981"
                          strokeOpacity={0.22}
                          strokeWidth={7}
                          strokeLinecap="round"
                        />
                        <path
                          d={edge.d}
                          fill="none"
                          stroke="#34D399"
                          strokeWidth={2.4}
                          strokeLinecap="round"
                        />
                        <polygon points={edge.arrowPoints} fill="#34D399" />
                      </g>
                    );
                  }

                  if (edge.state === 'frontier') {
                    return (
                      <g key={edge.key}>
                        <path
                          d={edge.d}
                          fill="none"
                          stroke="#F59E0B"
                          strokeOpacity={0.24}
                          strokeWidth={7}
                          strokeLinecap="round"
                        />
                        <path
                          d={edge.d}
                          fill="none"
                          stroke="#FBBF24"
                          strokeWidth={2.5}
                          strokeLinecap="round"
                        />
                        <path
                          d={edge.d}
                          fill="none"
                          stroke="#FEF3C7"
                          strokeWidth={2}
                          strokeDasharray="5 10"
                          strokeLinecap="round"
                        >
                          <animate
                            attributeName="stroke-dashoffset"
                            from="30"
                            to="0"
                            dur="1.4s"
                            repeatCount="indefinite"
                          />
                        </path>
                        <polygon points={edge.arrowPoints} fill="#FBBF24" />
                      </g>
                    );
                  }

                  return (
                    <g key={edge.key}>
                      <path
                        d={edge.d}
                        fill="none"
                        stroke="#475569"
                        strokeOpacity={0.7}
                        strokeWidth={1.6}
                        strokeDasharray="5 5"
                        strokeLinecap="round"
                      />
                      <polygon points={edge.arrowPoints} fill="#64748B" />
                    </g>
                  );
                })}
              </svg>
            )}

            {/* Era Sections & Focus Rows */}
            {erasWithRows.map(({ era, rows }, eraIdx) => (
              <div
                key={era.id}
                ref={(el) => {
                  eraRefs.current[era.id] = el;
                }}
                className="relative z-10 scroll-mt-24 space-y-10"
              >
                {/* Compact Non-Blocking HOI Act Banner (lets central SVG Bezier lines glide behind/cleanly) */}
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-slate-900/95 border border-slate-700/90 shadow-xs">
                    <span className="text-[11px] font-bold text-amber-400 tabular-nums">
                      {era.code} · {era.period}
                    </span>
                    <span className="text-xs font-bold text-slate-100">{era.title}</span>
                  </div>
                  {eraIdx > 0 && (
                    <span className="hidden sm:inline-block text-[11px] text-slate-400 bg-slate-900/90 px-2.5 py-1 rounded border border-slate-800">
                      시대상 전환
                    </span>
                  )}
                </div>

                {/* Chronological Focus Rows */}
                <div className="space-y-11">
                  {rows.map(({ rowNum, nodes }) => {
                    const isParallel = nodes.length > 1;
                    const leftNode = nodes.find((n) => n.lane === 'left');
                    const rightNode = nodes.find((n) => n.lane === 'right');
                    const centerNode = nodes.find((n) => n.lane === 'center');

                    const renderFocusPlaque = (node: HistoryFlowNode) => {
                      const status = getNodeStatus(node);
                      const isSelected = selectedId === node.id;
                      const isUnlocked = status === 'unlocked';
                      const isAvailable = status === 'available';
                      const isLocked = status === 'locked';
                      const isJustCompleted = justUnlockedId === node.id;

                      const completedPrereqCount = node.prereqIds.filter((id) =>
                        unlockedSet.has(id)
                      ).length;

                      let plaqueBg =
                        'bg-slate-800/80 border-slate-700 text-slate-200 hover:border-slate-500';
                      let topBarBg = 'bg-slate-700/60 text-slate-300 border-slate-700';

                      if (isUnlocked) {
                        plaqueBg =
                          'bg-[#132524] border-emerald-500/70 text-slate-100 hover:border-emerald-400 shadow-sm';
                        topBarBg = 'bg-emerald-950/90 text-emerald-300 border-emerald-700/60';
                      } else if (isAvailable) {
                        plaqueBg =
                          'bg-[#251E14] border-2 border-amber-400 text-amber-50 hover:bg-[#2C2417] shadow-md';
                        topBarBg = 'bg-amber-950/90 text-amber-300 border-amber-600/70';
                      } else if (isLocked) {
                        plaqueBg = reviewAllMode
                          ? 'bg-slate-900/90 border-dashed border-slate-500 text-slate-200 hover:border-slate-400'
                          : 'bg-slate-900/75 border-dashed border-slate-700/90 text-slate-400 hover:border-slate-600';
                        topBarBg = 'bg-slate-900 text-slate-400 border-slate-800';
                      }

                      return (
                        <button
                          key={node.id}
                          ref={(el) => {
                            nodeRefs.current[node.id] = el;
                          }}
                          type="button"
                          onClick={() => handleSelectTreeNode(node.id)}
                          className={`w-full text-left rounded-lg border overflow-hidden transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${plaqueBg} ${
                            isSelected
                              ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0F172A]'
                              : ''
                          } ${isJustCompleted ? 'scale-[1.01]' : ''}`}
                        >
                          {/* HOI Focus Plaque Metallic Header Strip */}
                          <div
                            className={`px-3 py-1.5 border-b flex items-center justify-between gap-2 text-[11px] font-semibold ${topBarBg}`}
                          >
                            <span className="tabular-nums truncate">
                              {node.periodLabel} · {node.categoryLabel}
                            </span>

                            {isUnlocked && (
                              <span className="inline-flex items-center gap-1 text-emerald-300 shrink-0">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                완료
                              </span>
                            )}
                            {isAvailable && (
                              <span className="inline-flex items-center gap-1 text-amber-300 shrink-0">
                                <Compass className="w-3.5 h-3.5" />
                                진행 가능
                              </span>
                            )}
                            {isLocked && (
                              <span className="inline-flex items-center gap-1 text-slate-400 shrink-0 tabular-nums">
                                <Lock className="w-3 h-3" />
                                {reviewAllMode
                                  ? '열람'
                                  : node.prereqIds.length > 1
                                    ? `${completedPrereqCount}/${node.prereqIds.length}`
                                    : '잠김'}
                              </span>
                            )}
                          </div>

                          {/* Plaque Body */}
                          <div className="p-3.5">
                            <div className="flex items-center justify-between gap-2">
                              <div
                                className={`text-sm font-bold leading-snug ${
                                  isLocked && !reviewAllMode ? 'text-slate-300' : 'text-white'
                                }`}
                              >
                                {node.title}
                              </div>
                            </div>
                            <div
                              className={`mt-1 text-xs leading-relaxed ${
                                isLocked && !reviewAllMode ? 'text-slate-400' : 'text-slate-300'
                              }`}
                            >
                              {isLocked && !reviewAllMode
                                ? '선행 중점을 완료하면 이 시대의 전개가 열립니다.'
                                : node.shortSubtitle}
                            </div>
                          </div>
                        </button>
                      );
                    };

                    return (
                      <div key={rowNum}>
                        {isParallel ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                            <div>{leftNode && renderFocusPlaque(leftNode)}</div>
                            <div>{rightNode && renderFocusPlaque(rightNode)}</div>
                          </div>
                        ) : (
                          <div className="max-w-[420px] mx-auto">
                            {centerNode && renderFocusPlaque(centerNode)}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: Sticky Detailed Historical Briefing & Decision Deck */}
        <aside
          ref={inspectorRef}
          className="lg:col-span-5 xl:col-span-5 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-5 sm:p-6 space-y-5 shadow-xs"
        >
          {/* Selected Focus Header */}
          <div className="space-y-2 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-amber-800 dark:text-amber-300 tabular-nums">
                {eraMetaForSelected?.code} · {selectedNode.periodLabel} · {selectedNode.unitCode} ·{' '}
                {selectedNode.categoryLabel}
              </span>

              {selectedStatus === 'unlocked' && (
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-800 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  중점 해금 완료
                </span>
              )}
              {selectedStatus === 'available' && (
                <span className="inline-flex items-center gap-1 font-semibold text-amber-800 dark:text-amber-300">
                  <Compass className="w-4 h-4" />
                  현재 진행 중점
                </span>
              )}
              {selectedStatus === 'locked' && (
                <span className="inline-flex items-center gap-1 font-semibold text-slate-500 dark:text-slate-400">
                  <Lock className="w-3.5 h-3.5" />
                  선행 중점 필요
                </span>
              )}
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
              {selectedNode.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{selectedNode.shortSubtitle}</p>
          </div>

          {/* LOCKED STATE */}
          {selectedStatus === 'locked' && !reviewAllMode ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  선행 중점을 먼저 완료해야 해금됩니다
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  호이 중점 트리처럼 앞 시대의 원인을 짚어야 다음 시대가 열립니다. 전체 흐름과 상세 해설을 바로 읽어보고 싶다면 상단의 <strong>복습용 전체 보기</strong>를 켜세요.
                </p>
              </div>

              {/* Jump-unlock controls in case progress was reset or user wants to start here */}
              <div className="p-4 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 space-y-2.5">
                <div className="text-xs font-bold text-amber-950 dark:text-amber-200">
                  초기화 복구 · 이 중점까지 바로 해금하기
                </div>
                <p className="text-xs text-amber-900/90 dark:text-amber-200/90 leading-relaxed">
                  앞선 {missingAncestorIds.length}개 중점을 한 번에 해금하고 바로 이곳부터 이어서 학습할 수 있습니다.
                </p>
                <div className="flex flex-col gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => handleUnlockUpToSelected(true)}
                    className="w-full py-2.5 px-3.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    이 중점까지 모두 해금하기 ({missingAncestorIds.length + 1}개)
                  </button>
                  {missingAncestorIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleUnlockUpToSelected(false)}
                      className="w-full py-2 px-3 rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 hover:bg-amber-50 dark:hover:bg-amber-950/50 text-amber-950 dark:text-amber-200 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      직전까지만 해금하고 이 중점 문제 풀기 ({missingAncestorIds.length}개)
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-300">먼저 완료해야 할 선행 중점</div>
                <div className="space-y-2">
                  {prereqNodes.map((pre) => {
                    const preDone = unlockedSet.has(pre.id);
                    return (
                      <button
                        key={pre.id}
                        type="button"
                        onClick={() => handleSelectTreeNode(pre.id, true)}
                        className="w-full flex items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800/70 text-left cursor-pointer transition-colors"
                      >
                        <div>
                          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                            {pre.periodLabel} · {pre.categoryLabel}
                          </div>
                          <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {pre.title}
                          </div>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                            preDone ? 'text-emerald-800 dark:text-emerald-400' : 'text-amber-800 dark:text-amber-300'
                          }`}
                        >
                          {preDone ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" /> 완료
                            </>
                          ) : (
                            <>
                              이동 <ArrowRight className="w-3.5 h-3.5" />
                            </>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Just-unlocked smooth celebratory banner */}
              {justUnlockedId === selectedNode.id && (
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-950 dark:text-emerald-200">
                    <Sparkles className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span>중점 완료! 아래 상세 해설을 확인한 뒤 다음 중점으로 이어가세요.</span>
                  </div>
                </div>
              )}

              {/* Situation Brief */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 space-y-1.5">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-300">당시 정세 브리핑</div>
                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {selectedNode.situationBrief}
                </p>
              </div>

              {/* AVAILABLE FRONTIER MODE: Prompt + Causal Options */}
              {selectedStatus === 'available' && (
                <div className="space-y-4">
                  <div className="space-y-2.5">
                    <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {selectedNode.causalPrompt}
                    </div>

                    <div className="space-y-2">
                      {selectedNode.options.map((opt, idx) => {
                        const isPickedWrong = currentWrongIds.includes(opt.id);
                        const isLatestWrong = activeWrongFeedbackOption?.id === opt.id;
                        const labelNum = ['①', '②', '③', '④'][idx] ?? `${idx + 1}.`;

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handlePickOption(selectedNode, opt.id, opt.isCorrect)}
                            className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                              isPickedWrong
                                ? isLatestWrong
                                  ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-400 dark:border-rose-600 text-rose-950 dark:text-rose-200'
                                  : 'bg-rose-50/60 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-300'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 hover:bg-slate-50/70 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2.5">
                              <div className="text-xs sm:text-sm font-medium leading-relaxed">
                                <span className="font-bold mr-1.5">{labelNum}</span>
                                {opt.label}
                              </div>
                              {isPickedWrong && (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 dark:text-rose-400 shrink-0 mt-0.5">
                                  <XCircle className="w-4 h-4" />
                                  오답
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Wrong Answer Historical Causality Explanation */}
                  {activeWrongFeedbackOption && (
                    <div
                      role="status"
                      className="p-4 rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/75 dark:bg-rose-950/40 space-y-2"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800 dark:text-rose-300">
                        <XCircle className="w-4 h-4 shrink-0" />
                        <span>오답 · 왜 역사가 그렇게 흐르지 않았을까?</span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                        {activeWrongFeedbackOption.causalityFeedback}
                      </p>
                      <div className="text-[11px] font-medium text-rose-800 dark:text-rose-300 pt-1">
                        위 인과관계를 바탕으로 당시 실제로 전개된 방향을 다시 선택해 주세요.
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* UNLOCKED OR REVIEW-ALL MODE: Rich Detailed Event Explanation & HOI Focus Effects */}
              {(selectedStatus === 'unlocked' || reviewAllMode) && (
                <div className="space-y-4">
                  {/* 1. Detailed Event Narrative */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        사건 상세 해설 (배경 · 전개 · 핵심 맥락)
                      </span>
                      {selectedStatus === 'unlocked' && (
                        <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-400">
                          {cleanFirstTrySet.has(selectedNode.id)
                            ? '한 번에 흐름 파악'
                            : '인과 복습 후 해금'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {selectedNode.detailedExplanation}
                    </p>

                    {/* Key Historical Terms */}
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-700 flex flex-wrap gap-1.5">
                      {selectedNode.keyTerms.map((term) => (
                        <span
                          key={term}
                          className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300"
                        >
                          {term}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* 2. HOI-Style Focus Effects Box */}
                  <div className="rounded-xl border border-slate-800 dark:border-slate-700 bg-slate-900 text-slate-100 p-4 space-y-2">
                    <div className="text-xs font-bold text-amber-300">
                      중점 완료 파급 효과 (역사적 결과)
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-200 leading-relaxed">
                      {selectedNode.focusEffects.map((eff, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-emerald-400 font-bold mt-0.5">▸</span>
                          <span>{eff}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 3. 3-Step Causal Chain */}
                  <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-4 space-y-2.5">
                    <div className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                      한눈에 보는 3단계 인과 사슬
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="bg-white dark:bg-slate-900 rounded-lg border border-emerald-200/70 dark:border-emerald-800/50 p-2.5">
                        <span className="font-bold text-slate-500 dark:text-slate-400 mr-1.5">원인</span>
                        <span className="text-slate-800 dark:text-slate-200">{selectedNode.causalChain.cause}</span>
                      </div>
                      <div className="flex justify-center text-emerald-700 dark:text-emerald-400">
                        <ArrowDown className="w-3.5 h-3.5" />
                      </div>
                      <div className="bg-white dark:bg-slate-900 rounded-lg border border-emerald-200/70 dark:border-emerald-800/50 p-2.5">
                        <span className="font-bold text-emerald-800 dark:text-emerald-400 mr-1.5">전개</span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {selectedNode.causalChain.event}
                        </span>
                      </div>
                      <div className="flex justify-center text-emerald-700 dark:text-emerald-400">
                        <ArrowDown className="w-3.5 h-3.5" />
                      </div>
                      <div className="bg-white dark:bg-slate-900 rounded-lg border border-emerald-200/70 dark:border-emerald-800/50 p-2.5">
                        <span className="font-bold text-amber-800 dark:text-amber-300 mr-1.5">영향</span>
                        <span className="text-slate-800 dark:text-slate-200">{selectedNode.causalChain.effect}</span>
                      </div>
                    </div>
                  </div>

                  {/* 4. Exam Distinction Tip */}
                  <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/40 p-3.5 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-300">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>내신 1등급 구분 포인트</span>
                    </div>
                    <p className="text-xs text-amber-950 dark:text-amber-200 leading-relaxed">{selectedNode.examTip}</p>
                  </div>

                  {/* Next Frontier CTAs */}
                  {childNodes.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        다음 연결 중점으로 이어가기
                      </div>
                      <div className="space-y-2">
                        {childNodes.map((child) => {
                          const cStatus = getNodeStatus(child);
                          return (
                            <button
                              key={child.id}
                              type="button"
                              onClick={() => handleSelectTreeNode(child.id, true)}
                              className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                                cStatus === 'available'
                                  ? 'bg-slate-900 border-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:border-slate-100 dark:text-slate-900 dark:hover:bg-white'
                                  : 'bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800'
                              }`}
                            >
                              <div>
                                <div
                                  className={`text-[11px] font-medium tabular-nums ${
                                    cStatus === 'available' ? 'text-amber-300 dark:text-amber-700' : 'text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  {child.periodLabel} · {child.categoryLabel}
                                </div>
                                <div className="text-xs sm:text-sm font-semibold">
                                  {child.title}
                                </div>
                              </div>
                              <span className="inline-flex items-center gap-1 text-xs font-semibold shrink-0">
                                {cStatus === 'available'
                                  ? '다음 중점 진행'
                                  : cStatus === 'unlocked'
                                    ? '해설 보기'
                                    : '대기 중'}
                                <ArrowRight className="w-4 h-4" />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Optional Review of Wrong-Option Explanations */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setShowReviewQuiz((v) => !v)}
                      className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                    >
                      {showReviewQuiz
                        ? '▲ 선택지·오답 인과 해설 접기'
                        : '▼ 이 중점의 선택지·오답 인과 해설 보기'}
                    </button>

                    {showReviewQuiz && (
                      <div className="mt-3 space-y-2.5">
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {selectedNode.causalPrompt}
                        </div>
                        {selectedNode.options.map((opt) => (
                          <div
                            key={opt.id}
                            className={`p-3 rounded-lg border text-xs leading-relaxed ${
                              opt.isCorrect
                                ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/70 text-emerald-950 dark:text-emerald-200'
                                : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <div className="font-semibold flex items-center gap-1.5">
                              {opt.isCorrect ? (
                                <span className="inline-flex items-center gap-1 text-emerald-800 dark:text-emerald-400">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> 정답
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-400">
                                  <XCircle className="w-3.5 h-3.5" /> 오답
                                </span>
                              )}
                              <span>{opt.label}</span>
                            </div>
                            {!opt.isCorrect && opt.causalityFeedback && (
                              <p className="mt-1.5 text-slate-600 dark:text-slate-300 pl-5">
                                {opt.causalityFeedback}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  );
};
