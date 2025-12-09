import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Toaster } from '@/components/ui/sonner';
import { Link } from 'react-router-dom';
const monthlySpendData = [
  { name: 'Jan', spend: 4000 }, { name: 'Feb', spend: 3000 },
  { name: 'Mar', spend: 2000 }, { name: 'Apr', spend: 2780 },
  { name: 'May', spend: 1890 }, { name: 'Jun', spend: 2390 },
];
const categoryData = [
  { name: 'Groceries', value: 400 }, { name: 'Rent', value: 1200 },
  { name: 'Utilities', value: 300 }, { name: 'Transport', value: 150 },
];
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];
export function Dashboard() {
  return (
    <div className="min-h-screen bg-muted/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <header className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
              <p className="text-muted-foreground">Welcome back, Alice!</p>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/groups/g1">
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Expense
                </Button>
              </Link>
              <ThemeToggle className="relative top-0 right-0" />
            </div>
          </header>
          <main className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Net Balance</CardTitle>
                <CardDescription>Your overall financial position across all groups.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-green-50 dark:bg-green-900/20">
                  <div className="flex items-center text-green-600 dark:text-green-400">
                    <ArrowUpRight className="h-5 w-5 mr-2" />
                    <span className="text-sm font-medium">You are owed</span>
                  </div>
                  <p className="text-2xl font-bold mt-1 text-green-700 dark:text-green-300">$125.50</p>
                </div>
                <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20">
                  <div className="flex items-center text-red-600 dark:text-red-400">
                    <ArrowDownRight className="h-5 w-5 mr-2" />
                    <span className="text-sm font-medium">You owe</span>
                  </div>
                  <p className="text-2xl font-bold mt-1 text-red-700 dark:text-red-300">$40.00</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Top Spender</CardTitle>
                <CardDescription>This month</CardDescription>
              </CardHeader>
              <CardContent className="flex items-center space-x-4">
                 <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-xl">B</div>
                <div>
                  <p className="font-semibold">Bob</p>
                  <p className="text-lg font-bold">$450.75</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Total Spent</CardTitle>
                <CardDescription>This month</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">$1,850.00</p>
                <p className="text-sm text-muted-foreground">+15% from last month</p>
              </CardContent>
            </Card>
            <Card className="md:col-span-2 lg:col-span-4">
              <CardHeader>
                <CardTitle>Monthly Spend</CardTitle>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlySpendData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="spend" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
      <Toaster richColors />
    </div>
  );
}