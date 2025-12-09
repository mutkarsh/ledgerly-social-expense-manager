import type { User, Group, GroupMember, Expense, ExpenseParticipant, Settlement } from './types';
export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Alice', email: 'alice@example.com' },
  { id: 'u2', name: 'Bob', email: 'bob@example.com' },
  { id: 'u3', name: 'Charlie', email: 'charlie@example.com' },
  { id: 'u4', name: 'Diana', email: 'diana@example.com' },
];
export const MOCK_GROUPS: Group[] = [
  { id: 'g1', name: 'Apartment Rent', createdBy: 'u1', createdAt: new Date().toISOString(), currency: 'USD' },
  { id: 'g2', name: 'Vacation Trip', createdBy: 'u2', createdAt: new Date().toISOString(), currency: 'USD' },
];
export const MOCK_GROUP_MEMBERS: GroupMember[] = [
  // Group 1: Apartment
  { id: 'gm1', groupId: 'g1', userId: 'u1', role: 'admin' },
  { id: 'gm2', groupId: 'g1', userId: 'u2', role: 'member' },
  { id: 'gm3', groupId: 'g1', userId: 'u3', role: 'member' },
  // Group 2: Trip
  { id: 'gm4', groupId: 'g2', userId: 'u1', role: 'member' },
  { id: 'gm5', groupId: 'g2', userId: 'u2', role: 'admin' },
  { id: 'gm6', groupId: 'g2', userId: 'u4', role: 'member' },
];
export const MOCK_EXPENSES: Expense[] = [
  { id: 'e1', groupId: 'g1', description: 'Monthly Rent', category: 'Rent', totalAmount: 1200, currency: 'USD', date: new Date('2023-10-01').toISOString(), createdBy: 'u1' },
  { id: 'e2', groupId: 'g1', description: 'Groceries', category: 'Food', totalAmount: 150, currency: 'USD', date: new Date('2023-10-05').toISOString(), createdBy: 'u2' },
  { id: 'e3', groupId: 'g2', description: 'Flights', category: 'Travel', totalAmount: 800, currency: 'USD', date: new Date('2023-09-20').toISOString(), createdBy: 'u2' },
  { id: 'e4', groupId: 'g1', description: 'Internet Bill', category: 'Utilities', totalAmount: 60, currency: 'USD', date: new Date('2023-10-02').toISOString(), createdBy: 'u3' },
];
export const MOCK_EXPENSE_PARTICIPANTS: ExpenseParticipant[] = [
  // Expense 1: Rent (Paid by Alice, split equally)
  { id: 'ep1', expenseId: 'e1', userId: 'u1', amountPaid: 1200, amountOwed: 400 },
  { id: 'ep2', expenseId: 'e1', userId: 'u2', amountPaid: 0, amountOwed: 400 },
  { id: 'ep3', expenseId: 'e1', userId: 'u3', amountPaid: 0, amountOwed: 400 },
  // Expense 2: Groceries (Paid by Bob, split equally)
  { id: 'ep4', expenseId: 'e2', userId: 'u1', amountPaid: 0, amountOwed: 50 },
  { id: 'ep5', expenseId: 'e2', userId: 'u2', amountPaid: 150, amountOwed: 50 },
  { id: 'ep6', expenseId: 'e2', userId: 'u3', amountPaid: 0, amountOwed: 50 },
  // Expense 3: Flights (Paid by Bob, split between Bob and Diana)
  { id: 'ep7', expenseId: 'e3', userId: 'u2', amountPaid: 800, amountOwed: 400 },
  { id: 'ep8', expenseId: 'e3', userId: 'u4', amountPaid: 0, amountOwed: 400 },
  // Expense 4: Internet (Paid by Charlie, split equally)
  { id: 'ep9', expenseId: 'e4', userId: 'u1', amountPaid: 0, amountOwed: 20 },
  { id: 'ep10', expenseId: 'e4', userId: 'u2', amountPaid: 0, amountOwed: 20 },
  { id: 'ep11', expenseId: 'e4', userId: 'u3', amountPaid: 60, amountOwed: 20 },
];
export const MOCK_SETTLEMENTS: Settlement[] = [
    { id: 's1', groupId: 'g2', paidBy: 'u4', paidTo: 'u2', amount: 100, date: new Date('2023-09-25').toISOString(), mode: 'Cash' }
];