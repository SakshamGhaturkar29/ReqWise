import React, { useMemo } from 'react';
import { Background, Controls, MarkerType, ReactFlow } from '@xyflow/react';

export default function BlockerGraphTab({ dependencies = [] }) {
  const { nodes, edges } = useMemo(() => {
    const leftMap = new Map();
    const rightMap = new Map();
    const builtEdges = [];

    dependencies.forEach((dep, i) => {
      if (!leftMap.has(dep.blocker)) {
        leftMap.set(dep.blocker, {
          id: `L-${leftMap.size}`,
          label: dep.blocker,
          type: dep.type || 'missing',
        });
      }
      if (!rightMap.has(dep.blocks)) {
        rightMap.set(dep.blocks, {
          id: `R-${rightMap.size}`,
          label: dep.blocks,
        });
      }

      const src = leftMap.get(dep.blocker);
      const tgt = rightMap.get(dep.blocks);

      builtEdges.push({
        id: `e-${i}`,
        source: src.id,
        target: tgt.id,
        animated: true,
        label: 'blocks',
        style: { stroke: src.type === 'missing' ? '#e11d48' : '#d97706', strokeWidth: 2 },
        labelStyle: { fontSize: 10, fill: '#64748b', fontWeight: 600 },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: src.type === 'missing' ? '#e11d48' : '#d97706',
        },
      });
    });

    const leftNodes = Array.from(leftMap.values()).map((n, idx) => ({
      id: n.id,
      position: { x: 20, y: idx * 95 + 20 },
      data: { label: n.label },
      style: {
        width: 230,
        borderRadius: 12,
        padding: 10,
        fontSize: 12,
        fontWeight: 600,
        border: n.type === 'missing' ? '2px solid #fda4af' : '2px solid #fcd34d',
        background: n.type === 'missing' ? '#fff1f2' : '#fffbeb',
        color: '#0f172a',
      },
    }));

    const rightNodes = Array.from(rightMap.values()).map((n, idx) => ({
      id: n.id,
      position: { x: 360, y: idx * 95 + 20 },
      data: { label: n.label },
      style: {
        width: 230,
        borderRadius: 12,
        padding: 10,
        fontSize: 12,
        fontWeight: 600,
        border: '2px solid #6ee7b7',
        background: '#ecfdf5',
        color: '#0f172a',
      },
    }));

    return { nodes: [...leftNodes, ...rightNodes], edges: builtEdges };
  }, [dependencies]);

  if (dependencies.length === 0) {
    return (
      <div className="flex h-[420px] items-center justify-center rounded-xl border border-dashed border-slate-300 text-sm text-slate-500">
        No blocking dependencies detected for this request.
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Visual map of missing/unclear gaps blocking confirmed deliverables.</span>
        <span className="font-semibold text-slate-700">Drag nodes to rearrange</span>
      </div>
      <div className="h-[460px] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
        <ReactFlow nodes={nodes} edges={edges} fitView>
          <Background gap={16} color="#cbd5e1" />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
}