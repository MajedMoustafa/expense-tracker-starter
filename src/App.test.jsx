import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import App from './App'

const headline = () => document.querySelector('.split-headline').textContent;
const detail = () => document.querySelector('.split-detail').textContent;

const rows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1);

const spending = () =>
  screen.queryAllByRole('listitem').map(li => [...li.children].slice(1).map(el => el.textContent));

const addTransaction = ({ description, amount, type, category }) => {
  fireEvent.change(screen.getByLabelText('Description'), { target: { value: description } });
  fireEvent.change(screen.getByLabelText('Amount'), { target: { value: amount } });
  fireEvent.change(screen.getByLabelText('Type'), { target: { value: type } });
  fireEvent.change(screen.getByLabelText('Category'), { target: { value: category } });
  fireEvent.click(screen.getByRole('button', { name: `Add ${type}` }));
};

beforeEach(() => {
  render(<App />);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('income split', () => {
  it('says how much income is left and spent', () => {
    expect(headline()).toBe('$4,230 of your $5,800 income is left');
    expect(detail()).toBe("You've spent $1,570, or 27% of it.");
  });

  it('says how far spending is over income and marks where income ends', () => {
    addTransaction({ description: 'Car', amount: '5000', type: 'expense', category: 'other' });

    expect(headline()).toBe("You're $770 over your $5,800 income");
    expect(screen.getByText('Income ends here')).toBeTruthy();
    expect(document.querySelector('.split-left')).toBeNull();
  });

  it('works without income, and without any transactions', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.click(screen.getByRole('button', { name: 'Delete Salary' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete Freelance Work' }));
    expect(headline()).toBe("You've spent $1,570");
    expect(spending()[0]).toEqual(['food', '$215']);

    screen.getAllByRole('button', { name: /^Delete/ }).forEach(button => fireEvent.click(button));
    expect(headline()).toBe('Nothing to split yet');
    expect(screen.getByText('Add your first transaction to start tracking.')).toBeTruthy();
  });

  it('does not say 100% while some income is left', () => {
    addTransaction({ description: 'Car', amount: '4220', type: 'expense', category: 'other' });

    expect(headline()).toBe('$10 of your $5,800 income is left');
    expect(detail()).toBe("You've spent $5,790, or >99% of it.");
  });

  it('stops highlighting a category once it is gone', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.mouseEnter(screen.getAllByRole('listitem')[2]);
    expect(document.querySelectorAll('.is-dimmed')).toHaveLength(5);

    fireEvent.click(screen.getByRole('button', { name: 'Delete Electric Bill' }));
    expect(document.querySelectorAll('.is-dimmed')).toHaveLength(0);
  });

  it('lists each spending category with its share of income', () => {
    expect(spending()).toEqual([
      ['food', '$215', '4% of income'],
      ['housing', '$1,200', '21% of income'],
      ['utilities', '$95', '2% of income'],
      ['transport', '$45', '1% of income'],
      ['entertainment', '$15', '<1% of income'],
    ]);
  });

  it('does not count income as spending', () => {
    addTransaction({ description: 'Bonus', amount: '200', type: 'income', category: 'food' });

    expect(headline()).toBe('$4,430 of your $6,000 income is left');
    expect(spending()[0]).toEqual(['food', '$215', '4% of income']);
  });
});

describe('adding a transaction', () => {
  it('adds the amount to the totals as a number and resets the form', () => {
    addTransaction({ description: 'Coffee', amount: '30', type: 'expense', category: 'food' });

    expect(rows()).toHaveLength(9);
    expect(detail()).toContain("You've spent $1,600,");
    expect(headline()).toContain('$4,200 of your');
    expect(screen.getByLabelText('Description').value).toBe('');
    expect(screen.getByLabelText('Amount').value).toBe('');
  });

  it('accepts cents and shows both digits', () => {
    addTransaction({ description: 'Lunch', amount: '12.50', type: 'expense', category: 'food' });

    expect(rows()[8].textContent).toContain('-$12.50');
    expect(detail()).toContain("You've spent $1,582.50,");
    expect(headline()).toContain('$4,217.50 of your');
  });

  it.each(['-20', '0', '1.005'])('rejects an amount of %s', (amount) => {
    addTransaction({ description: 'Invalid', amount, type: 'expense', category: 'food' });

    expect(rows()).toHaveLength(8);
  });

  it('rejects a negative amount even without browser validation', () => {
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Invalid' } });
    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '-20' } });
    fireEvent.submit(screen.getByLabelText('Amount').form);

    expect(rows()).toHaveLength(8);
  });

  it.each([
    ['Africa/Cairo', '2027-01-01T22:30:00Z', 'Jan 2, 2027'],
    ['America/Los_Angeles', '2027-01-02T02:30:00Z', 'Jan 1, 2027'],
  ])('uses the local date in %s', (zone, now, expected) => {
    vi.stubEnv('TZ', zone);
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(now) });
    addTransaction({ description: 'Coffee', amount: '3', type: 'expense', category: 'food' });

    expect(rows()[8].textContent).toContain(expected);
  });

  it('trims the description and rejects one made only of spaces', () => {
    addTransaction({ description: '   ', amount: '3', type: 'expense', category: 'food' });
    expect(rows()).toHaveLength(8);
    fireEvent.submit(screen.getByLabelText('Amount').form);
    expect(rows()).toHaveLength(8);

    addTransaction({ description: ' Coffee ', amount: '3', type: 'expense', category: 'food' });
    expect(rows()[8].querySelector('.transaction-name').textContent).toBe('Coffee');
  });

  it('gives transactions added at the same moment their own ids', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    addTransaction({ description: 'One', amount: '3', type: 'expense', category: 'food' });
    addTransaction({ description: 'Two', amount: '3', type: 'expense', category: 'food' });
    fireEvent.click(screen.getByRole('button', { name: 'Delete One' }));

    expect(rows()).toHaveLength(9);
    expect(screen.getByText('Two')).toBeTruthy();
  });

  it('ignores an empty form', () => {
    fireEvent.click(screen.getByRole('button', { name: 'Add expense' }));

    expect(rows()).toHaveLength(8);
  });
});

describe('deleting a transaction', () => {
  it('removes it after confirmation', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.click(screen.getByRole('button', { name: 'Delete Rent' }));

    expect(rows()).toHaveLength(7);
    expect(screen.queryByText('Rent')).toBeNull();
    expect(detail()).toContain("You've spent $370,");
  });

  it('moves focus to a neighboring row, then to the heading when none are left', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const remove = name => fireEvent.click(screen.getByRole('button', { name: `Delete ${name}` }));

    remove('Rent');
    expect(document.activeElement.getAttribute('aria-label')).toBe('Delete Groceries');
    remove('Netflix');
    expect(document.activeElement.getAttribute('aria-label')).toBe('Delete Gas');

    screen.getAllByRole('button', { name: /^Delete/ }).forEach(button => fireEvent.click(button));
    expect(document.activeElement.textContent).toBe('Transactions');
  });

  it('keeps it when the confirmation is cancelled', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    fireEvent.click(screen.getByRole('button', { name: 'Delete Rent' }));

    expect(rows()).toHaveLength(8);
    expect(detail()).toContain("You've spent $1,570,");
  });
});

describe('filters', () => {
  it('filters the table by type and category without changing the totals', () => {
    fireEvent.change(screen.getByDisplayValue('All types'), { target: { value: 'expense' } });
    fireEvent.change(screen.getByDisplayValue('All categories'), { target: { value: 'food' } });

    expect(rows().map(row => row.querySelector('.transaction-name').textContent)).toEqual(['Groceries', 'Dinner Out']);
    expect(detail()).toContain("You've spent $1,570,");
  });
});

describe('transaction list', () => {
  it('shows the stored date without shifting it by a day', () => {
    expect(rows()[0].textContent).toContain('Jan 1, 2025');
  });

  it('explains when no transactions match the filters', () => {
    fireEvent.change(screen.getByLabelText('Filter by category'), { target: { value: 'other' } });

    expect(screen.getByText('No transactions match these filters.')).toBeTruthy();
  });
});
