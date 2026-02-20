import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import ScenarioResources from '../ScenarioResources';
import type { ScenarioResources as ScenarioResourcesType } from '@/types';

const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

const emptyResources: ScenarioResourcesType = {
  silver: 0,
  tokenAB: 0,
  universal: 0,
  damage: 0,
  burn: 0,
  other: {},
};

describe('ScenarioResources', () => {
  const mockOnUpdate = vi.fn();
  const mockOnAddCustom = vi.fn();
  const mockOnDeleteCustom = vi.fn();

  const defaultProps = {
    resources: emptyResources,
    onUpdate: mockOnUpdate,
    onAddCustom: mockOnAddCustom,
    onDeleteCustom: mockOnDeleteCustom,
  };

  beforeEach(() => {
    mockOnUpdate.mockClear();
    mockOnAddCustom.mockClear();
    mockOnDeleteCustom.mockClear();
  });

  describe('Rendering', () => {
    it('renders section header with reset icon', () => {
      renderWithI18n(<ScenarioResources {...defaultProps} />);

      expect(screen.getByText('🔄')).toBeInTheDocument();
      expect(screen.getByText(/scenario.*resets/i)).toBeInTheDocument();
    });

    it('renders all 5 pre-defined counters', () => {
      renderWithI18n(<ScenarioResources {...defaultProps} />);

      expect(screen.getByText(/scenario silver/i)).toBeInTheDocument();
      expect(screen.getByText(/a\/b tokens/i)).toBeInTheDocument();
      expect(screen.getByText(/universal tokens/i)).toBeInTheDocument();
      expect(screen.getByText(/damage tokens/i)).toBeInTheDocument();
      expect(screen.getByText(/burn tokens/i)).toBeInTheDocument();
    });

    it('renders Add Custom Token button', () => {
      renderWithI18n(<ScenarioResources {...defaultProps} />);

      expect(screen.getByRole('button', { name: /add custom token/i })).toBeInTheDocument();
    });

    it('renders custom tokens when present in other', () => {
      renderWithI18n(
        <ScenarioResources
          {...defaultProps}
          resources={{ ...emptyResources, other: { 'Silence Tokens': 3 } }}
        />
      );

      expect(screen.getByText(/silence tokens/i)).toBeInTheDocument();
    });
  });

  describe('Scenario Silver', () => {
    it('has -5 and +5 steps', () => {
      renderWithI18n(<ScenarioResources {...defaultProps} />);

      expect(screen.getByLabelText(/decrease scenario silver by 5/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/increase scenario silver by 5/i)).toBeInTheDocument();
    });

    it('calls onUpdate with silver key', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <ScenarioResources {...defaultProps} resources={{ ...emptyResources, silver: 5 }} />
      );

      await user.click(screen.getByLabelText(/increase scenario silver by 1/i));

      expect(mockOnUpdate).toHaveBeenCalledWith('silver', 6);
    });
  });

  describe('Pre-defined token counters', () => {
    it('calls onUpdate with tokenAB key', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <ScenarioResources {...defaultProps} resources={{ ...emptyResources, tokenAB: 2 }} />
      );

      await user.click(screen.getByLabelText(/increase a\/b tokens by 1/i));

      expect(mockOnUpdate).toHaveBeenCalledWith('tokenAB', 3);
    });

    it('calls onUpdate with damage key', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <ScenarioResources {...defaultProps} resources={{ ...emptyResources, damage: 1 }} />
      );

      await user.click(screen.getByLabelText(/increase damage tokens by 1/i));

      expect(mockOnUpdate).toHaveBeenCalledWith('damage', 2);
    });
  });

  describe('Custom tokens', () => {
    it('opens add form when Add Custom Token is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<ScenarioResources {...defaultProps} />);

      await user.click(screen.getByRole('button', { name: /add custom token/i }));

      expect(screen.getByRole('textbox', { name: /token name/i })).toBeInTheDocument();
    });

    it('calls onAddCustom with trimmed name on submit', async () => {
      const user = userEvent.setup();
      renderWithI18n(<ScenarioResources {...defaultProps} />);

      await user.click(screen.getByRole('button', { name: /add custom token/i }));
      await user.type(screen.getByRole('textbox', { name: /token name/i }), 'Poison Tokens');
      await user.click(screen.getByRole('button', { name: /^add$/i }));

      expect(mockOnAddCustom).toHaveBeenCalledWith('Poison Tokens');
    });

    it('calls onAddCustom when Enter is pressed', async () => {
      const user = userEvent.setup();
      renderWithI18n(<ScenarioResources {...defaultProps} />);

      await user.click(screen.getByRole('button', { name: /add custom token/i }));
      await user.type(
        screen.getByRole('textbox', { name: /token name/i }),
        'Ice Tokens{Enter}'
      );

      expect(mockOnAddCustom).toHaveBeenCalledWith('Ice Tokens');
    });

    it('does not call onAddCustom when name is empty', async () => {
      const user = userEvent.setup();
      renderWithI18n(<ScenarioResources {...defaultProps} />);

      await user.click(screen.getByRole('button', { name: /add custom token/i }));
      await user.click(screen.getByRole('button', { name: /^add$/i }));

      expect(mockOnAddCustom).not.toHaveBeenCalled();
    });

    it('cancel closes the add form', async () => {
      const user = userEvent.setup();
      renderWithI18n(<ScenarioResources {...defaultProps} />);

      await user.click(screen.getByRole('button', { name: /add custom token/i }));
      await user.click(screen.getByRole('button', { name: /cancel/i }));

      expect(screen.queryByRole('textbox', { name: /token name/i })).not.toBeInTheDocument();
    });

    it('shows delete button on custom tokens', () => {
      renderWithI18n(
        <ScenarioResources
          {...defaultProps}
          resources={{ ...emptyResources, other: { 'Silence Tokens': 0 } }}
        />
      );

      expect(screen.getByLabelText(/delete silence tokens/i)).toBeInTheDocument();
    });

    it('shows confirmation dialog when delete is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <ScenarioResources
          {...defaultProps}
          resources={{ ...emptyResources, other: { 'Silence Tokens': 0 } }}
        />
      );

      await user.click(screen.getByLabelText(/delete silence tokens/i));

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('calls onDeleteCustom when delete is confirmed', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <ScenarioResources
          {...defaultProps}
          resources={{ ...emptyResources, other: { 'Silence Tokens': 0 } }}
        />
      );

      await user.click(screen.getByLabelText(/delete silence tokens/i));
      await user.click(screen.getByRole('button', { name: /^delete$/i }));

      expect(mockOnDeleteCustom).toHaveBeenCalledWith('Silence Tokens');
    });

    it('does not call onDeleteCustom when delete is cancelled', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <ScenarioResources
          {...defaultProps}
          resources={{ ...emptyResources, other: { 'Silence Tokens': 0 } }}
        />
      );

      await user.click(screen.getByLabelText(/delete silence tokens/i));
      await user.click(screen.getByRole('button', { name: /cancel/i }));

      expect(mockOnDeleteCustom).not.toHaveBeenCalled();
    });

    it('calls onUpdate with custom token name as key', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <ScenarioResources
          {...defaultProps}
          resources={{ ...emptyResources, other: { 'Silence Tokens': 2 } }}
        />
      );

      await user.click(screen.getByLabelText(/increase silence tokens by 1/i));

      expect(mockOnUpdate).toHaveBeenCalledWith('Silence Tokens', 3);
    });
  });
});
