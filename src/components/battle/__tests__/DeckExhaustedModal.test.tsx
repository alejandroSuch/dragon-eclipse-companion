import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import DeckExhaustedModal from '../DeckExhaustedModal';

const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

describe('DeckExhaustedModal', () => {
  it('renders with role="dialog"', () => {
    renderWithI18n(<DeckExhaustedModal onDismiss={vi.fn()} />);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('shows fatigue warning text', () => {
    renderWithI18n(<DeckExhaustedModal onDismiss={vi.fn()} />);

    expect(screen.getByText(/fatigue/i)).toBeInTheDocument();
  });

  it('shows dismiss button', () => {
    renderWithI18n(<DeckExhaustedModal onDismiss={vi.fn()} />);

    expect(screen.getByRole('button', { name: /got it/i })).toBeInTheDocument();
  });

  it('calls onDismiss when dismiss button is clicked', async () => {
    const user = userEvent.setup();
    const mockDismiss = vi.fn();
    renderWithI18n(<DeckExhaustedModal onDismiss={mockDismiss} />);

    await user.click(screen.getByRole('button', { name: /got it/i }));

    expect(mockDismiss).toHaveBeenCalledTimes(1);
  });
});
