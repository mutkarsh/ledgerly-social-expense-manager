import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { PlusCircle, ArrowLeft, Users, BarChart2, Settings, Copy } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Toaster, toast } from '@/components/ui/sonner';
import { ImportCSV } from '@/components/ImportCSV';
import { ExpenseForm } from '@/components/ExpenseForm';
import { SettlementModal } from '@/components/SettlementModal';
import { ExportModal } from '@/components/ExportModal';
import { api } from '@/lib/api-client';
import type { GroupState } from 'worker/entities';
import type { BalanceResponse, SettlementSuggestion, User } from '@shared/types';
const fetchGroup = async (groupId: string): Promise<GroupState> => {
  return api(`/api/groups/${groupId}`);
};
const fetchBalances = async (groupId: string): Promise<BalanceResponse> => {
  return api(`/api/groups/${groupId}/balances`);
};
export function GroupDetail() {
  const { id } = useParams<{ id: string }>();
  const [isExpenseFormOpen, setIsExpenseFormOpen] = useState(false);
  const [isSettlementModalOpen, setIsSettlementModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const { data: group, isLoading: isGroupLoading, error: groupError } = useQuery({
    queryKey: ['group', id],
    queryFn: () => fetchGroup(id!),
    enabled: !!id,
  });
  const { data: balanceData, isLoading: isBalanceLoading } = useQuery({
    queryKey: ['group-balances', id],
    queryFn: () => fetchBalances(id!),
    enabled: !!id,
  });
  const membersMap = useMemo(() => {
    if (!group) return new Map<string, User>();
    return new Map(group.members.map(m => [m.userId, m.user]));
  }, [group]);
  const handleCopyInvite = () => {
    const inviteLink = `${window.location.origin}/join/${id}`;
    navigator.clipboard.writeText(inviteLink);
    toast.success('Invite link copied to clipboard!');
  };
  if (isGroupLoading) return <GroupDetailSkeleton />;
  if (groupError || !group) return <div>Error loading group: {groupError?.message || 'Group not found'}</div>;
  return (
    <div className="min-h-screen bg-muted/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
            <div>
              <Link to="/groups" className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-2">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Groups
              </Link>
              <h1 className="text-3xl font-bold text-foreground">{group.name}</h1>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button onClick={() => setIsExpenseFormOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Expense
              </Button>
              <Button variant="outline" onClick={() => setIsSettlementModalOpen(true)}>Settle Up</Button>
              <ThemeToggle className="relative top-0 right-0" />
            </div>
          </header>
          <main>
            <Tabs defaultValue="expenses">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="expenses">Expenses</TabsTrigger>
                <TabsTrigger value="balances">Balances</TabsTrigger>
                <TabsTrigger value="members">Members</TabsTrigger>
                <TabsTrigger value="reports">Reports</TabsTrigger>
                <TabsTrigger value="import">Import CSV</TabsTrigger>
              </TabsList>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                <TabsContent value="expenses" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Expense History</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Description</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Paid by</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {group.expenses.length > 0 ? group.expenses.map(exp => (
                            <TableRow key={exp.id}>
                              <TableCell className="font-medium">{exp.description}</TableCell>
                              <TableCell>{new Date(exp.date).toLocaleDateString()}</TableCell>
                              <TableCell>{membersMap.get(exp.createdBy)?.name || 'Unknown'}</TableCell>
                              <TableCell className="text-right">${exp.totalAmount.toFixed(2)}</TableCell>
                            </TableRow>
                          )) : <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No expenses yet.</TableCell></TableRow>}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="balances" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Group Balances</CardTitle>
                      <CardDescription>Who owes whom in this group.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {isBalanceLoading ? <Skeleton className="h-24 w-full" /> : balanceData?.balances && Object.entries(balanceData.balances).map(([userId, balance]) => (
                        <div key={userId} className="flex items-center justify-between p-3 border-b last:border-b-0">
                          <div className="flex items-center">
                            <Avatar className="h-9 w-9 mr-3">
                              <AvatarFallback>{membersMap.get(userId)?.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{membersMap.get(userId)?.name}</span>
                          </div>
                          <div className={`font-semibold ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {balance > 0.01 ? `is owed $${balance.toFixed(2)}` : balance < -0.01 ? `owes $${Math.abs(balance).toFixed(2)}` : 'is settled up'}
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="members" className="mt-6">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <div>
                        <CardTitle>Members</CardTitle>
                        <CardDescription>{group.members.length} people in this group.</CardDescription>
                      </div>
                      <Button variant="outline" size="sm" onClick={handleCopyInvite}>
                        <Copy className="mr-2 h-4 w-4" /> Invite
                      </Button>
                    </CardHeader>
                    <CardContent>
                      {group.members.map(member => (
                        <div key={member.userId} className="flex items-center p-3 border-b last:border-b-0">
                          <Avatar className="h-9 w-9 mr-3"><AvatarFallback>{member.user.name.charAt(0)}</AvatarFallback></Avatar>
                          <span className="font-medium">{member.user.name}</span>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="reports" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Reports & Exports</CardTitle>
                      <CardDescription>Analyze spending and export data.</CardDescription>
                    </CardHeader>
                    <CardContent className="text-center">
                      <Button onClick={() => setIsExportModalOpen(true)}>
                        <BarChart2 className="mr-2 h-4 w-4" /> Open Exporter
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="import" className="mt-6">
                  <ImportCSV groupId={id!} />
                </TabsContent>
              </motion.div>
            </Tabs>
          </main>
        </div>
      </div>
      <ExpenseForm
        open={isExpenseFormOpen}
        onOpenChange={setIsExpenseFormOpen}
        groupId={id!}
        members={group.members}
        onExpenseAdded={() => console.log('Expense added')}
      />
      {balanceData && (
        <SettlementModal
          open={isSettlementModalOpen}
          onOpenChange={setIsSettlementModalOpen}
          groupId={id!}
          members={group.members}
          balances={balanceData.balances}
          suggestions={balanceData.suggestions}
        />
      )}
      <ExportModal
        open={isExportModalOpen}
        onOpenChange={setIsExportModalOpen}
        group={group}
      />
      <Toaster richColors />
    </div>
  );
}
function GroupDetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 lg:py-12">
      <header className="flex items-center justify-between mb-8">
        <div>
          <Skeleton className="h-4 w-24 mb-2" />
          <Skeleton className="h-9 w-48" />
        </div>
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-24" />
        </div>
      </header>
      <main>
        <Skeleton className="h-10 w-full mb-6" />
        <Card>
          <CardHeader><Skeleton className="h-6 w-40" /></CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}