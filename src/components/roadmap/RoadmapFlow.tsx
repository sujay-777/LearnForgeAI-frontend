import { useEffect } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { RoadmapNode } from './RoadmapNode';
import { useAgentStore } from '@/store/useAgentStore';
import { useNavigate } from 'react-router-dom';

const nodeTypes = {
  custom: RoadmapNode,
};

export const RoadmapFlow = ({ roadmapData }: { roadmapData: any }) => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const navigate = useNavigate();
  const { setActiveAgent } = useAgentStore();

  useEffect(() => {
    if (roadmapData && roadmapData.reactflow_nodes) {
      // Map JSON to React Flow format
      const formattedNodes = roadmapData.reactflow_nodes.map((n: any, i: number) => ({
        id: n.id,
        type: 'custom',
        position: n.position || { x: (i % 4) * 250 + 100, y: Math.floor(i / 4) * 150 + 100 },
        data: {
          label: n.data?.label || n.label || `Node ${n.id}`,
          phase: n.data?.phase || n.phase || 'Foundation',
          status: n.data?.status || n.status || 'not_started',
          progress: n.data?.progress ?? 0,
          onNodeClick: () => {
            // Navigate to detailed roadmap node view
            const topic = n.data?.label || n.label;
            const nodeId = topic.toLowerCase().replace(/\s+/g, '-');
            localStorage.setItem('currentTopic', topic);
            navigate(`/roadmap/${nodeId}`);
          }
        }
      }));

      const formattedEdges = roadmapData.reactflow_edges.map((e: any) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        animated: true,
        style: { stroke: '#4F8EF7', strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#4F8EF7' },
      }));

      setNodes(formattedNodes);
      setEdges(formattedEdges);
    }
  }, [roadmapData]);

  return (
    <div className="h-[600px] w-full rounded-2xl border border-bg-border overflow-hidden bg-bg-surface">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
      >
        <Controls className="bg-bg-elevated border-bg-border fill-white" />
        <Background color="#1E2240" gap={16} />
      </ReactFlow>
    </div>
  );
};
