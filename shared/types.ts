export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
export interface User {
  id: string;
  name: string;
  email?: string;
  avatar?: string;
}
export interface Group {
  id: string;
  name: string;
  createdBy: string;
  createdAt: string;
}
export interface GroupMember {
  id: string;
  groupId: string;
  userId: string;
  role: 'admin' | 'member';
}
export interface Expense {
  id: string;
  groupId: string;
  description: string;
  category: string;
  totalAmount: number;
  currency: string;
  date: string; // ISO 8601 string
  createdBy: string;
}
export interface ExpenseParticipant {
  id: string;
  expenseId: string;
  userId: string;
  amountPaid: number;
  amountOwed: number;
}
export interface Settlement {
  id: string;
  groupId: string;
  paidBy: string;
  paidTo: string;
  amount: number;
  date: string; // ISO 8601 string
  mode: 'UPI' | 'Bank' | 'Cash' | 'Other';
  referenceId?: string;
}
// New types for Phase 2
export interface BalanceResponse {
  balances: Record<string, number>; // userId -> net balance
  suggestions: SettlementSuggestion[];
}
export interface SettlementSuggestion {
  from: string; // userId
  to: string; // userId
  amount: number;
}
export interface InviteLink {
  link: string;
  expires?: string;
}