import { IndexedEntity } from "./core-utils";
import type { User, Group, GroupMember, Expense, ExpenseParticipant, Settlement, SettlementSuggestion, Currency } from "@shared/types";
import { MOCK_USERS, MOCK_GROUPS, MOCK_GROUP_MEMBERS, MOCK_EXPENSES, MOCK_EXPENSE_PARTICIPANTS, MOCK_SETTLEMENTS } from "@shared/mock-data";
// USER ENTITY
export class UserEntity extends IndexedEntity<User> {
  static readonly entityName = "user";
  static readonly indexName = "users";
  static readonly initialState: User = { id: "", name: "" };
  static seedData = MOCK_USERS;
}
// GROUP ENTITY
export type GroupState = Group & {
  members: GroupMember[];
  expenses: (Expense & { participants: ExpenseParticipant[] })[];
  settlements: Settlement[];
};
const SEED_GROUPS: GroupState[] = MOCK_GROUPS.map(g => ({
  ...g,
  members: MOCK_GROUP_MEMBERS.filter(m => m.groupId === g.id),
  expenses: MOCK_EXPENSES.filter(e => e.groupId === g.id).map(e => ({
    ...e,
    participants: MOCK_EXPENSE_PARTICIPANTS.filter(p => p.expenseId === e.id),
  })),
  settlements: MOCK_SETTLEMENTS.filter(s => s.groupId === g.id),
}));
export class GroupEntity extends IndexedEntity<GroupState> {
  static readonly entityName = "group";
  static readonly indexName = "groups";
  static readonly initialState: GroupState = { id: "", name: "", createdBy: "", createdAt: "", currency: 'USD', members: [], expenses: [], settlements: [] };
  static seedData = SEED_GROUPS;
  async addMember(userId: string, role: 'admin' | 'member'): Promise<GroupMember> {
    const member: GroupMember = { id: crypto.randomUUID(), groupId: this.id, userId, role };
    await this.mutate(s => ({ ...s, members: [...s.members, member] }));
    return member;
  }
  async addExpense(expenseData: Omit<Expense, 'id' | 'groupId'>, participantsData: Omit<ExpenseParticipant, 'id' | 'expenseId'>[]): Promise<Expense> {
    const expenseId = crypto.randomUUID();
    const expense: Expense & { participants: ExpenseParticipant[] } = {
      ...expenseData,
      id: expenseId,
      groupId: this.id,
      participants: participantsData.map(p => ({
        ...p,
        id: crypto.randomUUID(),
        expenseId: expenseId,
      })),
    };
    await this.mutate(s => ({ ...s, expenses: [...s.expenses, expense] }));
    return expense;
  }
  async addSettlement(settlementData: Omit<Settlement, 'id' | 'groupId'>): Promise<Settlement> {
    const settlement: Settlement = {
      ...settlementData,
      id: crypto.randomUUID(),
      groupId: this.id,
    };
    await this.mutate(s => ({ ...s, settlements: [...s.settlements, settlement] }));
    return settlement;
  }
  computeBalances(): Record<string, number> {
    const balances = new Map<string, number>();
    this.state.members.forEach(m => balances.set(m.userId, 0));
    // V1: Ignores multi-currency, assumes all are in group's default currency
    this.state.expenses.forEach(expense => {
      expense.participants.forEach(p => {
        const currentBalance = balances.get(p.userId) || 0;
        balances.set(p.userId, currentBalance + (p.amountPaid - p.amountOwed));
      });
    });
    this.state.settlements.forEach(settlement => {
      const paidByBalance = balances.get(settlement.paidBy) || 0;
      balances.set(settlement.paidBy, paidByBalance + settlement.amount);
      const paidToBalance = balances.get(settlement.paidTo) || 0;
      balances.set(settlement.paidTo, paidToBalance - settlement.amount);
    });
    return Object.fromEntries(balances);
  }
  suggestSettlements(balances: Record<string, number>): SettlementSuggestion[] {
    const creditors: { userId: string, amount: number }[] = [];
    const debtors: { userId: string, amount: number }[] = [];
    for (const userId in balances) {
      const balance = balances[userId];
      if (balance > 0.01) {
        creditors.push({ userId, amount: balance });
      } else if (balance < -0.01) {
        debtors.push({ userId, amount: Math.abs(balance) });
      }
    }
    creditors.sort((a, b) => b.amount - a.amount);
    debtors.sort((a, b) => b.amount - a.amount);
    const settlements: SettlementSuggestion[] = [];
    let i = 0, j = 0;
    while (i < creditors.length && j < debtors.length) {
      const creditor = creditors[i];
      const debtor = debtors[j];
      const amount = Math.min(creditor.amount, debtor.amount);
      settlements.push({ from: debtor.userId, to: creditor.userId, amount });
      creditor.amount -= amount;
      debtor.amount -= amount;
      if (creditor.amount < 0.01) i++;
      if (debtor.amount < 0.01) j++;
    }
    return settlements;
  }
}