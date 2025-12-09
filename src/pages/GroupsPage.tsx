import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Users, ArrowRight } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Toaster } from '@/components/ui/sonner';
import { Link } from 'react-router-dom';
// Mock data for groups
const groups = [
  { id: 'g1', name: 'Apartment Rent', balance: { owed: 400, owes: 0 }, members: ['A', 'B', 'C'] },
  { id: 'g2', name: 'Vacation Trip', balance: { owed: 0, owes: 120 }, members: ['A', 'B', 'D'] },
  { id: 'g3', name: 'Office Lunch', balance: { owed: 25, owes: 10 }, members: ['A', 'C', 'D', 'E'] },
];
export function GroupsPage() {
  return (
    <div className="min-h-screen bg-muted/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <header className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Your Groups</h1>
              <p className="text-muted-foreground">All your shared expense groups.</p>
            </div>
            <div className="flex items-center gap-4">
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" /> Create Group
              </Button>
              <ThemeToggle className="relative top-0 right-0" />
            </div>
          </header>
          <main className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {groups.map((group) => (
              <Card key={group.id} className="flex flex-col hover:shadow-lg transition-shadow duration-200">
                <CardHeader>
                  <CardTitle>{group.name}</CardTitle>
                  <CardDescription className="flex items-center">
                    <Users className="mr-2 h-4 w-4" /> {group.members.length} members
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  <div className="space-y-2">
                    {group.balance.owed > 0 && (
                      <div className="text-sm text-green-600">You are owed: <span className="font-bold">${group.balance.owed.toFixed(2)}</span></div>
                    )}
                    {group.balance.owes > 0 && (
                      <div className="text-sm text-red-600">You owe: <span className="font-bold">${group.balance.owes.toFixed(2)}</span></div>
                    )}
                    {group.balance.owed === 0 && group.balance.owes === 0 && (
                      <div className="text-sm text-muted-foreground">You are all settled up.</div>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between items-center">
                  <div className="flex -space-x-2">
                    {group.members.slice(0, 4).map((m, i) => (
                      <Avatar key={i} className="border-2 border-background">
                        <AvatarFallback>{m}</AvatarFallback>
                      </Avatar>
                    ))}
                  </div>
                  <Link to={`/groups/${group.id}`}>
                    <Button variant="ghost" size="sm">
                      View Group <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </main>
        </div>
      </div>
      <Toaster richColors />
    </div>
  );
}