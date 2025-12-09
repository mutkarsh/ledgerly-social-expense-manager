import { Hono } from "hono";
import type { Env } from './core-utils';
import { UserEntity, GroupEntity } from "./entities";
import { ok, bad, notFound, isStr } from './core-utils';
import type { Expense, ExpenseParticipant, Settlement, User, SignupFormData } from "@shared/types";
import { MOCK_USERS } from "@shared/mock-data";
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  app.get('/api/test', (c) => c.json({ success: true, data: { name: 'Ledgerly API' }}));
  app.post('/api/seed', async (c) => {
    await UserEntity.ensureSeed(c.env);
    await GroupEntity.ensureSeed(c.env);
    return ok(c, { seeded: true });
  });
  // AUTH
  app.post('/api/auth/login', async (c) => {
    const { email, password } = await c.req.json<{ email?: string; password?: string }>();
    if (!email || !password) return bad(c, 'Email and password required');
    // Mock authentication
    const user = MOCK_USERS.find(u => u.email === email);
    if (user && password === 'password') {
      return ok(c, { user, token: 'mock-jwt-for-' + user.id });
    }
    return bad(c, 'Invalid credentials');
  });
  app.post('/api/auth/signup', async (c) => {
    const { name, email, password } = await c.req.json<SignupFormData>();
    if (!isStr(name) || !isStr(email) || !isStr(password)) return bad(c, 'Name, email, and password required');
    // In a real app, you'd check if the user exists. Here we just create.
    const newUser: User = { id: crypto.randomUUID(), name, email };
    await UserEntity.create(c.env, newUser);
    return ok(c, { user: newUser, token: 'mock-jwt-for-' + newUser.id });
  });
  // USERS
  app.get('/api/users', async (c) => {
    const page = await UserEntity.list(c.env);
    return ok(c, page.items);
  });
  app.put('/api/users/:id', async (c) => {
    const id = c.req.param('id');
    const { name, email } = await c.req.json<{ name?: string; email?: string }>();
    const user = new UserEntity(c.env, id);
    if (!await user.exists()) return notFound(c, 'User not found');
    await user.patch({ name, email });
    return ok(c, await user.getState());
  });
  // GROUPS
  app.get('/api/groups', async (c) => {
    const page = await GroupEntity.list(c.env);
    const simplifiedGroups = page.items.map(({ id, name, createdBy, createdAt, members, currency }) => ({ id, name, createdBy, createdAt, memberCount: members.length, currency }));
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
      currency: 'USD' as const,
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
    const usersMap = new Map(users.filter((u): u is User => u !== null).map(u => [u.id, u]));
    const hydratedState = {
      ...groupState,
      hydratedMembers: groupState.members.map(m => ({...m, user: usersMap.get(m.userId) || { id: m.userId, name: 'Unknown User' }})),
    };
    return ok(c, hydratedState);
  });
  app.delete('/api/groups/:id', async (c) => {
    const id = c.req.param('id');
    // Mock auth check: in real app, check if auth user is creator
    const existed = await GroupEntity.delete(c.env, id);
    return ok(c, { deleted: existed });
  });
  // EXPENSES & IMPORT
  app.post('/api/groups/:id/expenses', async (c) => {
    const groupId = c.req.param('id');
    const group = new GroupEntity(c.env, groupId);
    if (!await group.exists()) return notFound(c, 'Group not found');
    const { expense, participants } = (await c.req.json()) as { expense: Omit<Expense, 'id' | 'groupId'>, participants: Omit<ExpenseParticipant, 'id' | 'expenseId'>[] };
    if (!expense || !participants) return bad(c, 'expense and participants data required');
    const newExpense = await group.addExpense(expense, participants);
    return ok(c, newExpense);
  });
  app.post('/api/groups/:id/import-batch', async (c) => {
    const groupId = c.req.param('id');
    const group = new GroupEntity(c.env, groupId);
    if (!await group.exists()) return notFound(c, 'Group not found');
    const { expenses } = (await c.req.json()) as { expenses: (Omit<Expense, 'id' | 'groupId'> & { participants: Omit<ExpenseParticipant, 'id' | 'expenseId'>[] })[] };
    if (!Array.isArray(expenses)) return bad(c, 'expenses array required');
    let importedCount = 0;
    for (const exp of expenses) {
      await group.addExpense({ ...exp, createdBy: exp.createdBy || 'u1' }, exp.participants);
      importedCount++;
    }
    return ok(c, { importedCount });
  });
  // BALANCES & SETTLEMENTS
  app.get('/api/groups/:id/balances', async (c) => {
    const groupId = c.req.param('id');
    const group = new GroupEntity(c.env, groupId);
    if (!await group.exists()) return notFound(c, 'Group not found');
    await group.getState();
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
}