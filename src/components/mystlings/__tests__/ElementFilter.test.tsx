import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import ElementFilter from '../ElementFilter';
import type { MystlingElement } from '@/types';

const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

describe('ElementFilter', () => {
  const mockOnFilterChange = vi.fn();

  beforeEach(() => {
    mockOnFilterChange.mockClear();
  });

  describe('Rendering', () => {
    it('should render all element buttons', () => {
      renderWithI18n(
        <ElementFilter selectedElements={[]} onFilterChange={mockOnFilterChange} />
      );

      expect(screen.getByText(/filter by element/i)).toBeInTheDocument();
      expect(screen.getByText(/all/i)).toBeInTheDocument();
      expect(screen.getByText(/fire/i)).toBeInTheDocument();
      expect(screen.getByText(/water/i)).toBeInTheDocument();
      expect(screen.getByText(/earth/i)).toBeInTheDocument();
      expect(screen.getByText(/air/i)).toBeInTheDocument();
      expect(screen.getByText(/dark/i)).toBeInTheDocument();
      expect(screen.getByText(/light/i)).toBeInTheDocument();
    });

    it('should render element icons', () => {
      const { container } = renderWithI18n(
        <ElementFilter selectedElements={[]} onFilterChange={mockOnFilterChange} />
      );

      expect(container.textContent).toContain('🔥');
      expect(container.textContent).toContain('💧');
      expect(container.textContent).toContain('🌍');
      expect(container.textContent).toContain('🌬️');
      expect(container.textContent).toContain('🌑');
      expect(container.textContent).toContain('☀️');
    });

    it('should highlight "All" button when no elements selected', () => {
      renderWithI18n(
        <ElementFilter selectedElements={[]} onFilterChange={mockOnFilterChange} />
      );

      const allButton = screen.getByRole('button', { name: /all/i });
      expect(allButton).toHaveClass('bg-primary');
    });

    it('should highlight "All" button when all elements selected', () => {
      const allElements: MystlingElement[] = ['fire', 'water', 'earth', 'air', 'dark', 'light'];
      renderWithI18n(
        <ElementFilter selectedElements={allElements} onFilterChange={mockOnFilterChange} />
      );

      const allButton = screen.getByRole('button', { name: /all/i });
      expect(allButton).toHaveClass('bg-primary');
    });

    it('should highlight selected elements', () => {
      renderWithI18n(
        <ElementFilter selectedElements={['fire', 'water']} onFilterChange={mockOnFilterChange} />
      );

      const fireButton = screen.getByRole('button', { name: /🔥.*fire/i });
      const waterButton = screen.getByRole('button', { name: /💧.*water/i });
      const earthButton = screen.getByRole('button', { name: /🌍.*earth/i });

      expect(fireButton).toHaveClass('bg-primary');
      expect(waterButton).toHaveClass('bg-primary');
      expect(earthButton).not.toHaveClass('bg-primary');
    });
  });

  describe('Interactions', () => {
    it('should call onFilterChange with empty array when "All" is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <ElementFilter selectedElements={['fire']} onFilterChange={mockOnFilterChange} />
      );

      const allButton = screen.getByRole('button', { name: /all/i });
      await user.click(allButton);

      expect(mockOnFilterChange).toHaveBeenCalledWith([]);
    });

    it('should add element when clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <ElementFilter selectedElements={[]} onFilterChange={mockOnFilterChange} />
      );

      const fireButton = screen.getByRole('button', { name: /🔥.*fire/i });
      await user.click(fireButton);

      expect(mockOnFilterChange).toHaveBeenCalledWith(['fire']);
    });

    it('should remove element when clicked again', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <ElementFilter selectedElements={['fire', 'water']} onFilterChange={mockOnFilterChange} />
      );

      const fireButton = screen.getByRole('button', { name: /🔥.*fire/i });
      await user.click(fireButton);

      expect(mockOnFilterChange).toHaveBeenCalledWith(['water']);
    });

    it('should add multiple elements', async () => {
      const user = userEvent.setup();
      const { rerender } = renderWithI18n(
        <ElementFilter selectedElements={[]} onFilterChange={mockOnFilterChange} />
      );

      const fireButton = screen.getByRole('button', { name: /🔥.*fire/i });
      await user.click(fireButton);

      expect(mockOnFilterChange).toHaveBeenCalledWith(['fire']);

      // Simulate state update
      rerender(
        <I18nextProvider i18n={i18n}>
          <ElementFilter selectedElements={['fire']} onFilterChange={mockOnFilterChange} />
        </I18nextProvider>
      );

      const waterButton = screen.getByRole('button', { name: /💧.*water/i });
      await user.click(waterButton);

      expect(mockOnFilterChange).toHaveBeenCalledWith(['fire', 'water']);
    });

    it('should handle clicking all elements', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <ElementFilter selectedElements={[]} onFilterChange={mockOnFilterChange} />
      );

      const elements = ['fire', 'water', 'earth', 'air', 'dark', 'light'];
      const icons = ['🔥', '💧', '🌍', '🌬️', '🌑', '☀️'];

      for (let i = 0; i < elements.length; i++) {
        const button = screen.getByRole('button', { name: new RegExp(`${icons[i]}.*${elements[i]}`, 'i') });
        await user.click(button);

        expect(mockOnFilterChange).toHaveBeenCalledWith(
          expect.arrayContaining([elements[i]])
        );
      }
    });
  });

  describe('Visual States', () => {
    it('should show dimmed state for unselected elements when some are selected', () => {
      renderWithI18n(
        <ElementFilter selectedElements={['fire']} onFilterChange={mockOnFilterChange} />
      );

      const fireButton = screen.getByRole('button', { name: /🔥.*fire/i });
      const waterButton = screen.getByRole('button', { name: /💧.*water/i });

      expect(fireButton).toHaveClass('bg-primary');
      expect(waterButton).toHaveClass('bg-gray-200');
    });

    it('should show all elements in gray when "All" is selected', () => {
      renderWithI18n(
        <ElementFilter selectedElements={[]} onFilterChange={mockOnFilterChange} />
      );

      const fireButton = screen.getByRole('button', { name: /🔥.*fire/i });
      const waterButton = screen.getByRole('button', { name: /💧.*water/i });

      expect(fireButton).toHaveClass('bg-gray-100');
      expect(waterButton).toHaveClass('bg-gray-100');
    });
  });
});
