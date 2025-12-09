import { IndexedEntity } from "./core-utils";
import type { User, Group, GroupMember, Expense, ExpenseParticipant, Settlement } from "@shared/types";
import { MOCK_USERS, MOCK_GROUPS, MOCK_GROUP_MEMBERS, MOCK_EXPENSES, MOCK_EXPENSE_PARTICIPANTS } from "@shared/mock-data";
// USER ENTITY
export class UserEntity extends IndexedEntity<User> {
  static readonly entityName = "user";
  static readonly indexName = "users";
  static readonly initialState: User = { id: "", name: "" };
  static seedData = MOCK_USERS;
}
// GROUP ENTITY
// For this app, we'll store members and expenses within the group state for simplicity.
// For larger scale, expenses and members could be their own IndexedEntity.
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
  settlements: [],
}));
export class GroupEntity extends IndexedEntity<GroupState> {
  static readonly entityName = "group";
  static readonly indexName = "groups";
  static readonly initialState: GroupState = { id: "", name: "", createdBy: "", createdAt: "", members: [], expenses: [], settlements: [] };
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
}