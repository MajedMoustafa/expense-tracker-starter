import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import App from './App'

const total = (title) =>
  screen.getByText(title, { selector: 'dt' }).nextSibling.textContent;

const rows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1);

const legend = () =>
  screen.queryAllByRole('listitem').map(li => [...li.children].slice(1).map(el => el.textContent));

const addTransaction = ({ description, amount, type, category }) => {
  fireEvent.change(screen.getByLabelText('Description'), { target: { value: description } });
  fireEvent.change(screen.getByLabelText('Amount'), { target: { value: amount } });
  fireEvent.change(screen.getByLabelText('Type'), { target: { value: type } });
  fireEvent.change(screen.getByLabelText('Category'), { target: { value: category } });
  fireEvent.click(screen.getByRole('button', { name: 'Add transaction' }));
};

beforeEach(() => {
  render(<App />);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('summary', () => {
  it('adds up income, expenses and balance', () => {
    expect(total('Income')).toBe('$5,800');
    expect(total('Expenses')).toBe('$1,570');
    expect(total('Balance')).toBe('$4,230');
    expect(screen.getByText("You've spent 27% of your income.")).toBeTruthy();
  });

  it('says how far spending is over income', () => {
    addTransaction({ description: 'Car', amount: '5000', type: 'expense', category: 'other' });

    expect(total('Balance')).toBe('-$770');
    expect(screen.getByText("You've spent $770 more than your income.")).toBeTruthy();
  });
});

describe('adding a transaction', () => {
  it('adds the amount to the totals as a number and resets the form', () => {
    addTransaction({ description: 'Coffee', amount: '30', type: 'expense', category: 'food' });

    expect(rows()).toHaveLength(9);
    expect(total('Expenses')).toBe('$1,600');
    expect(total('Balance')).toBe('$4,200');
    expect(screen.getByLabelText('Description').value).toBe('');
    expect(screen.getByLabelText('Amount').value).toBe('');
  });

  it('accepts cents and shows both digits', () => {
    addTransaction({ description: 'Lunch', amount: '12.50', type: 'expense', category: 'food' });

    expect(rows()[8].textContent).toContain('-$12.50');
    expect(total('Expenses')).toBe('$1,582.50');
    expect(total('Balance')).toBe('$4,217.50');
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

  it('ignores an empty form', () => {
    fireEvent.click(screen.getByRole('button', { name: 'Add transaction' }));

    expect(rows()).toHaveLength(8);
  });
});

describe('deleting a transaction', () => {
  it('removes it after confirmation', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.click(screen.getByRole('button', { name: 'Delete Rent' }));

    expect(rows()).toHaveLength(7);
    expect(screen.queryByText('Rent')).toBeNull();
    expect(total('Expenses')).toBe('$370');
  });

  it('keeps it when the confirmation is cancelled', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    fireEvent.click(screen.getByRole('button', { name: 'Delete Rent' }));

    expect(rows()).toHaveLength(8);
    expect(total('Expenses')).toBe('$1,570');
  });
});

describe('filters', () => {
  it('filters the table by type and category without changing the totals', () => {
    fireEvent.change(screen.getByDisplayValue('All types'), { target: { value: 'expense' } });
    fireEvent.change(screen.getByDisplayValue('All categories'), { target: { value: 'food' } });

    expect(rows().map(row => row.querySelector('.transaction-name').textContent)).toEqual(['Groceries', 'Dinner Out']);
    expect(total('Expenses')).toBe('$1,570');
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

describe('spending chart', () => {
  it('lists each category with its amount and share', () => {
    expect(legend()).toEqual([
      ['food', '$215', '14%'],
      ['housing', '$1,200', '76%'],
      ['utilities', '$95', '6%'],
      ['transport', '$45', '3%'],
      ['entertainment', '$15', '1%'],
    ]);
  });

  it('does not count income', () => {
    const before = legend();
    addTransaction({ description: 'Bonus', amount: '999', type: 'income', category: 'food' });

    expect(legend()).toEqual(before);
  });
});
