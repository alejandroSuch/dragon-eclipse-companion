import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import PersistentResources from '../PersistentResources';

const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

describe('PersistentResources', () => {
  const mockOnSilverChange = vi.fn();
  const mockOnEssenceChange = vi.fn();

  const defaultProps = {
    silver: 5,
    essence: 3,
    onSilverChange: mockOnSilverChange,
    onEssenceChange: mockOnEssenceChange,
  };

  beforeEach(() => {
    mockOnSilverChange.mockClear();
    mockOnEssenceChange.mockClear();
  });

  describe('Rendering', () => {
    it('renders the persistent section header with lock icon', () => {
      renderWithI18n(<PersistentResources {...defaultProps} />);

      expect(screen.getByText(/persistent/i)).toBeInTheDocument();
      expect(screen.getByText('🔒')).toBeInTheDocument();
    });

    it('renders silver value display', () => {
      renderWithI18n(<PersistentResources {...defaultProps} silver={5} />);

      expect(screen.getByText('5 / 10')).toBeInTheDocument();
    });

    it('renders essence value display', () => {
      renderWithI18n(<PersistentResources {...defaultProps} essence={3} />);

      expect(screen.getByText('3 / 6')).toBeInTheDocument();
    });

    it('renders two progress bars', () => {
      const { container } = renderWithI18n(<PersistentResources {...defaultProps} />);

      const progressBars = container.querySelectorAll('[role="progressbar"]');
      expect(progressBars).toHaveLength(2);
    });
  });

  describe('Silver counter', () => {
    it('calls onSilverChange with +1 when +1 is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<PersistentResources {...defaultProps} silver={5} />);

      await user.click(screen.getByLabelText(/increase silver by 1/i));

      expect(mockOnSilverChange).toHaveBeenCalledWith(6);
    });

    it('calls onSilverChange with +5 when +5 is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<PersistentResources {...defaultProps} silver={5} />);

      await user.click(screen.getByLabelText(/increase silver by 5/i));

      expect(mockOnSilverChange).toHaveBeenCalledWith(10);
    });

    it('calls onSilverChange with -1 when -1 is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<PersistentResources {...defaultProps} silver={5} />);

      await user.click(screen.getByLabelText(/decrease silver by 1/i));

      expect(mockOnSilverChange).toHaveBeenCalledWith(4);
    });

    it('disables +1 and +5 when silver is at max (10)', () => {
      renderWithI18n(<PersistentResources {...defaultProps} silver={10} />);

      expect(screen.getByLabelText(/increase silver by 1/i)).toBeDisabled();
      expect(screen.getByLabelText(/increase silver by 5/i)).toBeDisabled();
    });

    it('disables -1 when silver is 0', () => {
      renderWithI18n(<PersistentResources {...defaultProps} silver={0} />);

      expect(screen.getByLabelText(/decrease silver by 1/i)).toBeDisabled();
    });

    it('shows MAX badge when silver is at max', () => {
      renderWithI18n(<PersistentResources {...defaultProps} silver={10} />);

      expect(screen.getByText(/max/i)).toBeInTheDocument();
    });

    it('does not show MAX badge when silver is below max', () => {
      renderWithI18n(<PersistentResources {...defaultProps} silver={9} />);

      expect(screen.queryByText(/max/i)).not.toBeInTheDocument();
    });
  });

  describe('Essence counter', () => {
    it('calls onEssenceChange with +1 when +1 is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<PersistentResources {...defaultProps} essence={3} />);

      await user.click(screen.getByLabelText(/increase essence by 1/i));

      expect(mockOnEssenceChange).toHaveBeenCalledWith(4);
    });

    it('calls onEssenceChange with -1 when -1 is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<PersistentResources {...defaultProps} essence={3} />);

      await user.click(screen.getByLabelText(/decrease essence by 1/i));

      expect(mockOnEssenceChange).toHaveBeenCalledWith(2);
    });

    it('does not render a +5 button for essence', () => {
      renderWithI18n(<PersistentResources {...defaultProps} />);

      expect(screen.queryByLabelText(/increase essence by 5/i)).not.toBeInTheDocument();
    });

    it('disables +1 when essence is at max (6)', () => {
      renderWithI18n(<PersistentResources {...defaultProps} essence={6} />);

      expect(screen.getByLabelText(/increase essence by 1/i)).toBeDisabled();
    });

    it('disables -1 when essence is 0', () => {
      renderWithI18n(<PersistentResources {...defaultProps} essence={0} />);

      expect(screen.getByLabelText(/decrease essence by 1/i)).toBeDisabled();
    });

    it('shows MAX badge when essence is at max', () => {
      renderWithI18n(<PersistentResources {...defaultProps} essence={6} />);

      expect(screen.getByText(/max/i)).toBeInTheDocument();
    });
  });
});
