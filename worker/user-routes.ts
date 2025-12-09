import { Hono } from "hono";
import type { Env } from './core-utils';
import { UserEntity, GroupEntity } from "./entities";
import { ok, bad, notFound, isStr } from './core-utils';
import type { Expense, ExpenseParticipant, Settlement, User } from "@shared/types";
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  app.get('/api/test', (c) => c.json({ success: true, data: { name: 'Ledgerly API' }}));
  // Seed data for demo
  app.post('/api/seed', async (c) => {
    await UserEntity.ensureSeed(c.env);
    await GroupEntity.ensureSeed(c.env);
    return ok(c, { seeded: true });
  });
  // USERS
  app.get('/api/users', async (c) => {
    const page = await UserEntity.list(c.env);
    return ok(c, page.items);
  });
  app.post('/api/users', async (c) => {
    const { name } = await c.req.json<{ name: string }>();
    if (!isStr(name)) return bad(c, 'name required');
    const user = await UserEntity.create(c.env, { id: crypto.randomUUID(), name: name.trim() });
    return ok(c, user);
  });
  // GROUPS
  app.get('/api/groups', async (c) => {
    const page = await GroupEntity.list(c.env);
    const simplifiedGroups = page.items.map(({ id, name, createdBy, createdAt, members }) => ({ id, name, createdBy, createdAt, memberCount: members.length }));
    return ok(c, simplifiedGroups);
  });
  app.post('/api/groups', async (c) => {
    const { name, createdBy } = (await c.req.json()) as { name?: string, createdBy?: string };
    if (!isStr(name) || !isStr(createdBy)) return bad(c, 'name and createdBy required');
    const userExists = await new UserEntity(c.env, createdBy).exists();
    if (!userExists) return bad(c, 'Creator user not found');
    const groupData = {
      id: crypto.randomUUID(),
      name: name.trim(),
      createdBy,
      createdAt: new Date().toISOString(),
      members: [],
      expenses: [],
      settlements: [],
    };
    const group = await GroupEntity.create(c.env, groupData);
    const groupInstance = new GroupEntity(c.env, group.id);
    await groupInstance.addMember(createdBy, 'admin');
    return ok(c, await groupInstance.getState());
  });
  app.get('/api/groups/:id', async (c) => {
    const id = c.req.param('id');
    const group = new GroupEntity(c.env, id);
    if (!await group.exists()) return notFound(c, 'Group not found');
    const groupState = await group.getState();
    const userIds = groupState.members.map(m => m.userId);
    const users = await Promise.all(userIds.map(uid => new UserEntity(c.env, uid).getState().catch(() => null)));
    const usersMap = new Map(users.filter(Boolean).map(u => [u!.id, u!]));
    const hydratedState = {
      ...groupState,
      members: groupState.members.map(m => ({...m, user: usersMap.get(m.userId) || { id: m.userId, name: 'Unknown User' }})),
    };
    return ok(c, hydratedState);
  });
  // EXPENSES
  app.post('/api/groups/:id/expenses', async (c) => {
    const groupId = c.req.param('id');
    const group = new GroupEntity(c.env, groupId);
    if (!await group.exists()) return notFound(c, 'Group not found');
    const { expense, participants } = (await c.req.json()) as { expense: Omit<Expense, 'id' | 'groupId'>, participants: Omit<ExpenseParticipant, 'id' | 'expenseId'>[] };
    if (!expense || !participants) return bad(c, 'expense and participants data required');
    const newExpense = await group.addExpense(expense, participants);
    return ok(c, newExpense);
  });
  // IMPORT
  app.post('/api/groups/:id/import', async (c) => {
    const groupId = c.req.param('id');
    const group = new GroupEntity(c.env, groupId);
    if (!await group.exists()) return notFound(c, 'Group not found');
    const { expenses } = (await c.req.json()) as { expenses: (Omit<Expense, 'id' | 'groupId'> & { participants: Omit<ExpenseParticipant, 'id' | 'expenseId'>[] })[] };
    if (!Array.isArray(expenses)) return bad(c, 'expenses array required');
    // In a real app, you'd check for new users and add them. Here we'll just import.
    let importedCount = 0;
    for (const exp of expenses) {
      await group.addExpense({
        description: exp.description,
        category: exp.category,
        totalAmount: exp.totalAmount,
        currency: exp.currency,
        date: exp.date,
        createdBy: 'u1' // Mock creator for imported expenses
      }, exp.participants);
      importedCount++;
    }
    return ok(c, { importedCount });
  });
  // BALANCES & SETTLEMENTS
  app.get('/api/groups/:id/balances', async (c) => {
    const groupId = c.req.param('id');
    const group = new GroupEntity(c.env, groupId);
    if (!await group.exists()) return notFound(c, 'Group not found');
    await group.getState(); // ensure state is loaded
    const balances = group.computeBalances();
    const suggestions = group.suggestSettlements(balances);
    return ok(c, { balances, suggestions });
  });
  app.post('/api/groups/:id/settlements', async (c) => {
    const groupId = c.req.param('id');
    const group = new GroupEntity(c.env, groupId);
    if (!await group.exists()) return notFound(c, 'Group not found');
    const settlementData = (await c.req.json()) as Omit<Settlement, 'id' | 'groupId'>;
    const newSettlement = await group.addSettlement(settlementData);
    return ok(c, newSettlement);
  });
  // INVITES (Mock)
  app.post('/api/groups/:id/invite', async (c) => {
    const groupId = c.req.param('id');
    const group = new GroupEntity(c.env, groupId);
    if (!await group.exists()) return notFound(c, 'Group not found');
    // In a real app, this would generate a unique, expiring token.
    return ok(c, { link: `/join/${groupId}?invite_code=mock123` });
  });
}