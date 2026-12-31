import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import App from './App'

const total = (title) =>
  screen.getByRole('heading', { name: title, level: 3 }).nextSibling.textContent;

const rows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1);

const legend = () =>
  screen.queryAllByRole('listitem').map(li => [...li.children].slice(1).map(el => el.textContent));

const addTransaction = ({ description, amount, type, category }) => {
  fireEvent.change(screen.getByPlaceholderText('Description'), { target: { value: description } });
  fireEvent.change(screen.getByPlaceholderText('Amount'), { target: { value: amount } });
  const [typeSelect, categorySelect] = screen.getAllByRole('combobox');
  fireEvent.change(typeSelect, { target: { value: type } });
  fireEvent.change(categorySelect, { target: { value: category } });
  fireEvent.click(screen.getByRole('button', { name: 'Add' }));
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
    expect(total('Income')).toBe('$5800');
    expect(total('Expenses')).toBe('$1570');
    expect(total('Balance')).toBe('$4230');
  });
});

describe('adding a transaction', () => {
  it('adds the amount to the totals as a number and resets the form', () => {
    addTransaction({ description: 'Coffee', amount: '30', type: 'expense', category: 'food' });

    expect(rows()).toHaveLength(9);
    expect(total('Expenses')).toBe('$1600');
    expect(total('Balance')).toBe('$4200');
    expect(screen.getByPlaceholderText('Description').value).toBe('');
    expect(screen.getByPlaceholderText('Amount').value).toBe('');
  });

  it('ignores an empty form', () => {
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));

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
    expect(total('Expenses')).toBe('$1570');
  });
});

describe('filters', () => {
  it('filters the table by type and category without changing the totals', () => {
    fireEvent.change(screen.getByDisplayValue('All Types'), { target: { value: 'expense' } });
    fireEvent.change(screen.getByDisplayValue('All Categories'), { target: { value: 'food' } });

    expect(rows().map(row => row.children[1].textContent)).toEqual(['Groceries', 'Dinner Out']);
    expect(total('Expenses')).toBe('$1570');
  });
});

describe('spending chart', () => {
  it('lists each category with its amount and share', () => {
    expect(legend()).toEqual([
      ['food', '$215', '14%'],
      ['housing', '$1200', '76%'],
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
