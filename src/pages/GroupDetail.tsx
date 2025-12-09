import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { PlusCircle, ArrowLeft, Upload } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Toaster } from '@/components/ui/sonner';
import { ImportCSV } from '@/components/ImportCSV';
import { ExpenseForm } from '@/components/ExpenseForm';
// Mock data for a single group
const groupData = {
  id: 'g1',
  name: 'Apartment Rent',
  members: [
    { id: 'u1', name: 'Alice', balance: 800 },
    { id: 'u2', name: 'Bob', balance: -400 },
    { id: 'u3', name: 'Charlie', balance: -400 },
  ],
  expenses: [
    { id: 'e1', description: 'Monthly Rent', amount: 1200, date: '2023-10-01', paidBy: 'Alice' },
    { id: 'e2', description: 'Groceries', amount: 150, date: '2023-10-05', paidBy: 'Bob' },
  ],
};
export function GroupDetail() {
  const { id } = useParams<{ id: string }>();
  const [isExpenseFormOpen, setIsExpenseFormOpen] = useState(false);
  if (!id) return <div>Group not found</div>;
  return (
    <div className="min-h-screen bg-muted/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <header className="flex items-center justify-between mb-8">
            <div>
              <Link to="/groups" className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-2">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Groups
              </Link>
              <h1 className="text-3xl font-bold text-foreground">{groupData.name}</h1>
            </div>
            <div className="flex items-center gap-4">
              <Button onClick={() => setIsExpenseFormOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Expense
              </Button>
              <Button variant="outline">Settle Up</Button>
              <ThemeToggle className="relative top-0 right-0" />
            </div>
          </header>
          <main>
            <Tabs defaultValue="expenses">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="expenses">Expenses</TabsTrigger>
                <TabsTrigger value="balances">Balances</TabsTrigger>
                <TabsTrigger value="members">Members</TabsTrigger>
                <TabsTrigger value="import">Import CSV</TabsTrigger>
              </TabsList>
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
                        {groupData.expenses.map(exp => (
                          <TableRow key={exp.id}>
                            <TableCell className="font-medium">{exp.description}</TableCell>
                            <TableCell>{new Date(exp.date).toLocaleDateString()}</TableCell>
                            <TableCell>{exp.paidBy}</TableCell>
                            <TableCell className="text-right">${exp.amount.toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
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
                    {groupData.members.map(member => (
                      <div key={member.id} className="flex items-center justify-between p-3 border-b last:border-b-0">
                        <div className="flex items-center">
                          <Avatar className="h-9 w-9 mr-3">
                            <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{member.name}</span>
                        </div>
                        <div className={`font-semibold ${member.balance > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {member.balance > 0 ? `is owed $${member.balance.toFixed(2)}` : `owes $${Math.abs(member.balance).toFixed(2)}`}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="members" className="mt-6">
                 <Card>
                  <CardHeader><CardTitle>Members</CardTitle></CardHeader>
                  <CardContent>
                    {groupData.members.map(member => (
                      <div key={member.id} className="flex items-center p-3 border-b last:border-b-0">
                        <Avatar className="h-9 w-9 mr-3"><AvatarFallback>{member.name.charAt(0)}</AvatarFallback></Avatar>
                        <span className="font-medium">{member.name}</span>
                      </div>
                    ))}
                  </CardContent>
                 </Card>
              </TabsContent>
              <TabsContent value="import" className="mt-6">
                <ImportCSV groupId={id} />
              </TabsContent>
            </Tabs>
          </main>
        </div>
      </div>
      <ExpenseForm 
        open={isExpenseFormOpen} 
        onOpenChange={setIsExpenseFormOpen} 
        groupId={id}
        members={groupData.members.map(m => ({ id: m.id, groupId: groupData.id, userId: m.id, role: 'member', user: { id: m.id, name: m.name } }))}
        onExpenseAdded={() => console.log('Expense added')}
      />
      <Toaster richColors />
    </div>
  );
}