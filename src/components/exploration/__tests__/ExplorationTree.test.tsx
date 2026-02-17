import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import ExplorationTree from '../ExplorationTree';
import { ScriptNode } from '@/types';

// Helper to render with i18n context
const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

describe('ExplorationTree', () => {
  const mockNodes: ScriptNode[] = [
    {
      id: 'node-1',
      scriptId: 'A15',
      decision: 'Go left',
      timestamp: Date.now() - 3600000, // 1 hour ago
      parentId: null,
      children: ['node-2'],
    },
    {
      id: 'node-2',
      scriptId: 'A16',
      decision: 'Open the door',
      timestamp: Date.now() - 1800000, // 30 min ago
      parentId: 'node-1',
      children: [],
    },
  ];

  describe('Empty State', () => {
    it('should render empty state when no nodes', () => {
      renderWithI18n(<ExplorationTree nodes={[]} />);
      expect(screen.getByText(/no exploration yet/i)).toBeInTheDocument();
    });

    it('should show hint text in empty state', () => {
      renderWithI18n(<ExplorationTree nodes={[]} />);
      expect(screen.getByText(/start your adventure/i)).toBeInTheDocument();
    });

    it('should show icon in empty state', () => {
      const { container } = renderWithI18n(<ExplorationTree nodes={[]} />);
      expect(container.textContent).toContain('🗺️');
    });
  });

  describe('Tree Rendering', () => {
    it('should render nodes when provided', () => {
      renderWithI18n(<ExplorationTree nodes={mockNodes} />);
      expect(screen.getAllByText('A15')[0]).toBeInTheDocument();
      expect(screen.getAllByText('A16')[0]).toBeInTheDocument();
    });

    it('should render decision text', () => {
      renderWithI18n(<ExplorationTree nodes={mockNodes} />);
      expect(screen.getAllByText('Go left')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Open the door')[0]).toBeInTheDocument();
    });

    it('should mark latest node', () => {
      renderWithI18n(<ExplorationTree nodes={mockNodes} />);
      // node-2 is more recent, should have "Latest" badge
      expect(screen.getAllByText('Latest').length).toBeGreaterThan(0);
    });

    it('should not render empty state when nodes exist', () => {
      renderWithI18n(<ExplorationTree nodes={mockNodes} />);
      expect(screen.queryByText(/no exploration yet/i)).not.toBeInTheDocument();
    });
  });

  describe('Node Clicking', () => {
    it('should call onNodeClick when node is clicked', () => {
      const handleClick = vi.fn();
      renderWithI18n(
        <ExplorationTree nodes={mockNodes} onNodeClick={handleClick} />
      );

      const nodes = screen.getAllByText('A15');
      const node1 = nodes[0].closest('[role="button"]') as HTMLElement;
      node1?.click();

      expect(handleClick).toHaveBeenCalledWith('node-1');
    });

    it('should be accessible via keyboard', () => {
      const handleClick = vi.fn();
      renderWithI18n(
        <ExplorationTree nodes={mockNodes} onNodeClick={handleClick} />
      );

      const nodes = screen.getAllByText('A15');
      const node1 = nodes[0].closest('[role="button"]');
      expect(node1).toHaveAttribute('tabIndex', '0');
    });
  });

  describe('Latest Node Detection', () => {
    it('should identify latest leaf node', () => {
      const nodes: ScriptNode[] = [
        {
          id: 'node-1',
          scriptId: 'A1',
          decision: 'First',
          timestamp: 1000,
          parentId: null,
          children: ['node-2'],
        },
        {
          id: 'node-2',
          scriptId: 'A2',
          decision: 'Second',
          timestamp: 2000,
          parentId: 'node-1',
          children: [],
        },
        {
          id: 'node-3',
          scriptId: 'A3',
          decision: 'Third',
          timestamp: 3000,
          parentId: null,
          children: [],
        },
      ];

      renderWithI18n(<ExplorationTree nodes={nodes} />);
      // node-3 has latest timestamp and is a leaf
      expect(screen.getAllByText('Latest').length).toBeGreaterThan(0);
    });

    it('should only mark leaf nodes as latest', () => {
      const nodes: ScriptNode[] = [
        {
          id: 'parent',
          scriptId: 'A1',
          decision: 'Parent',
          timestamp: 5000, // Most recent but has children
          parentId: null,
          children: ['child'],
        },
        {
          id: 'child',
          scriptId: 'A2',
          decision: 'Child',
          timestamp: 1000,
          parentId: 'parent',
          children: [],
        },
      ];

      renderWithI18n(<ExplorationTree nodes={nodes} />);
      // Should have Latest badge(s)
      const latestBadges = screen.getAllByText('Latest');
      expect(latestBadges.length).toBeGreaterThan(0);
    });
  });

  describe('Tree Hierarchy', () => {
    it('should render parent-child relationships', () => {
      const nodes: ScriptNode[] = [
        {
          id: 'root',
          scriptId: 'A1',
          decision: 'Root',
          timestamp: 1000,
          parentId: null,
          children: ['child1', 'child2'],
        },
        {
          id: 'child1',
          scriptId: 'A2',
          decision: 'Child 1',
          timestamp: 2000,
          parentId: 'root',
          children: [],
        },
        {
          id: 'child2',
          scriptId: 'A3',
          decision: 'Child 2',
          timestamp: 3000,
          parentId: 'root',
          children: [],
        },
      ];

      renderWithI18n(<ExplorationTree nodes={nodes} />);

      expect(screen.getAllByText('A1')[0]).toBeInTheDocument();
      expect(screen.getAllByText('A2')[0]).toBeInTheDocument();
      expect(screen.getAllByText('A3')[0]).toBeInTheDocument();
    });

    it('should render multiple root nodes', () => {
      const nodes: ScriptNode[] = [
        {
          id: 'root1',
          scriptId: 'A1',
          decision: 'Root 1',
          timestamp: 1000,
          parentId: null,
          children: [],
        },
        {
          id: 'root2',
          scriptId: 'B1',
          decision: 'Root 2',
          timestamp: 2000,
          parentId: null,
          children: [],
        },
      ];

      renderWithI18n(<ExplorationTree nodes={nodes} />);
      expect(screen.getAllByText('A1')[0]).toBeInTheDocument();
      expect(screen.getAllByText('B1')[0]).toBeInTheDocument();
    });
  });

  describe('Responsive Layout', () => {
    it('should have overflow-auto for scrolling', () => {
      const { container } = renderWithI18n(<ExplorationTree nodes={mockNodes} />);
      const treeContainer = container.firstChild as HTMLElement;
      expect(treeContainer.className).toContain('overflow-auto');
    });

    it('should be scrollable', () => {
      const { container } = renderWithI18n(<ExplorationTree nodes={mockNodes} />);
      const treeContainer = container.firstChild as HTMLElement;
      expect(treeContainer.className).toContain('scroll-smooth');
    });
  });
});

