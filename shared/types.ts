import * as z from 'zod';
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
export type Currency = 'USD' | 'EUR' | 'GBP';
export interface Group {
  id: string;
  name: string;
  createdBy: string;
  createdAt: string;
  currency: Currency;
}
export interface GroupMember {
  id: string;
  groupId: string;
  userId: string;
  role: 'admin' | 'member';
}
export interface HydratedGroupMember extends GroupMember {
  user: User;
}
export interface Expense {
  id: string;
  groupId: string;
  description: string;
  category: string;
  totalAmount: number;
  currency: Currency;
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
export interface AuthResponse {
  user: User;
  token: string;
}
export const LoginFormDataSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});
export type LoginFormData = z.infer<typeof LoginFormDataSchema>;
export const SignupFormDataSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});
export type SignupFormData = z.infer<typeof SignupFormDataSchema>;