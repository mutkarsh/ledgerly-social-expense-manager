import React, { useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Toaster } from '@/components/ui/sonner';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { Group, BalanceResponse } from '@shared/types';
import { motion } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';
const fetchGroups = async (): Promise<Group[]> => api('/api/groups');
const fetchAllBalances = async (groupIds: string[]): Promise<Record<string, BalanceResponse>> => {
  const balancePromises = groupIds.map(id => api<BalanceResponse>(`/api/groups/${id}/balances`).then(res => ({ [id]: res })));
  const results = await Promise.all(balancePromises);
  return Object.assign({}, ...results);
};
export function Dashboard() {
  const navigate = useNavigate();
  const authUser = JSON.parse(localStorage.getItem('authUser') || '{}');
  useEffect(() => {
    if (!localStorage.getItem('authToken')) {
      navigate('/login');
    }
  }, [navigate]);
  const { data: groups, isLoading: groupsLoading } = useQuery({
    queryKey: ['groups'],
    queryFn: fetchGroups,
  });
  const groupIds = useMemo(() => groups?.map(g => g.id) || [], [groups]);
  const { data: allBalances, isLoading: balancesLoading } = useQuery({
    queryKey: ['allBalances', groupIds],
    queryFn: () => fetchAllBalances(groupIds),
    enabled: groupIds.length > 0,
  });
  const netBalance = useMemo(() => {
    if (!allBalances || !authUser.id) return { owed: 0, owes: 0 };
    let totalOwed = 0;
    let totalOwes = 0;
    Object.values(allBalances).forEach(groupBalance => {
      const userBalance = groupBalance.balances[authUser.id] || 0;
      if (userBalance > 0) totalOwed += userBalance;
      else totalOwes += Math.abs(userBalance);
    });
    return { owed: totalOwed, owes: totalOwes };
  }, [allBalances, authUser.id]);
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 },
  };
  return (
    <div className="min-h-screen bg-muted/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <header className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
              <p className="text-muted-foreground">Welcome back, {authUser.name || 'User'}!</p>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/groups"><Button>View Groups</Button></Link>
              <ThemeToggle className="relative top-0 right-0" />
            </div>
          </header>
          <motion.main
            className="grid gap-6 md:grid-cols-2 lg:grid-cols-4"
            variants={containerVariants}
            initial="hidden"
            animate="show"
          >
            <motion.div variants={itemVariants} className="lg:col-span-2">
              <Card>
                <CardHeader><CardTitle>Net Balance</CardTitle><CardDescription>Your overall financial position.</CardDescription></CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  {balancesLoading ? <><Skeleton className="h-24" /><Skeleton className="h-24" /></> : <>
                    <div className="p-4 rounded-lg bg-green-50 dark:bg-green-900/20"><div className="flex items-center text-green-600 dark:text-green-400"><ArrowUpRight className="h-5 w-5 mr-2" /><span className="text-sm font-medium">You are owed</span></div><p className="text-2xl font-bold mt-1 text-green-700 dark:text-green-300">${netBalance.owed.toFixed(2)}</p></div>
                    <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20"><div className="flex items-center text-red-600 dark:text-red-400"><ArrowDownRight className="h-5 w-5 mr-2" /><span className="text-sm font-medium">You owe</span></div><p className="text-2xl font-bold mt-1 text-red-700 dark:text-red-300">${netBalance.owes.toFixed(2)}</p></div>
                  </>}
                </CardContent>
              </Card>
            </motion.div>
            <motion.div variants={itemVariants}>
              <Card><CardHeader><CardTitle>Total Groups</CardTitle><CardDescription>Active shared spaces</CardDescription></CardHeader><CardContent>{groupsLoading ? <Skeleton className="h-12 w-1/2" /> : <p className="text-3xl font-bold">{groups?.length || 0}</p>}</CardContent></Card>
            </motion.div>
            <motion.div variants={itemVariants}>
              <Card><CardHeader><CardTitle>Total Spent</CardTitle><CardDescription>This month (mock)</CardDescription></CardHeader><CardContent><p className="text-3xl font-bold">$1,850.00</p><p className="text-sm text-muted-foreground">+15% from last month</p></CardContent></Card>
            </motion.div>
            <motion.div variants={itemVariants} className="md:col-span-2 lg:col-span-4">
              <Card>
                <CardHeader><CardTitle>Monthly Spend (Mock Data)</CardTitle></CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[{ name: 'Jan', spend: 4000 }, { name: 'Feb', spend: 3000 }, { name: 'Mar', spend: 2000 }, { name: 'Apr', spend: 2780 }, { name: 'May', spend: 1890 }, { name: 'Jun', spend: 2390 }]}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" /><YAxis /><Tooltip /><Legend /><Bar dataKey="spend" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>
          </motion.main>
        </div>
      </div>
      <Toaster richColors />
    </div>
  );
}