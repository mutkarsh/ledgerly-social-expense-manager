import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Users, ArrowRight, Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Toaster, toast } from '@/components/ui/sonner';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { Group } from '@shared/types';
import { motion } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter, SheetClose } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
const fetchGroups = async (): Promise<(Group & { memberCount: number })[]> => api('/api/groups');
export function GroupsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const authUser = JSON.parse(localStorage.getItem('authUser') || '{}');
  useEffect(() => {
    if (!localStorage.getItem('authToken')) {
      navigate('/login');
    }
  }, [navigate]);
  const { data: groups, isLoading } = useQuery({
    queryKey: ['groups'],
    queryFn: fetchGroups,
  });
  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) {
      toast.error('Group name cannot be empty.');
      return;
    }
    setIsCreating(true);
    try {
      await api('/api/groups', {
        method: 'POST',
        body: JSON.stringify({ name: newGroupName, createdBy: authUser.id }),
      });
      toast.success(`Group "${newGroupName}" created!`);
      await queryClient.invalidateQueries({ queryKey: ['groups'] });
      setIsCreateGroupOpen(false);
      setNewGroupName('');
    } catch (error) {
      toast.error('Failed to create group.', {
        description: error instanceof Error ? error.message : 'An unknown error occurred.',
      });
    } finally {
      setIsCreating(false);
    }
  };
  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } },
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
            <div><h1 className="text-3xl font-bold text-foreground">Your Groups</h1><p className="text-muted-foreground">All your shared expense groups.</p></div>
            <div className="flex items-center gap-4"><Button onClick={() => setIsCreateGroupOpen(true)}><PlusCircle className="mr-2 h-4 w-4" /> Create Group</Button><ThemeToggle className="relative top-0 right-0" /></div>
          </header>
          <motion.main variants={containerVariants} initial="hidden" animate="show" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {isLoading ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-48 w-full" />)
              : groups?.map((group) => (
                <motion.div key={group.id} variants={itemVariants}>
                  <Card className="flex flex-col h-full hover:shadow-lg transition-shadow duration-200">
                    <CardHeader><CardTitle>{group.name}</CardTitle><CardDescription className="flex items-center"><Users className="mr-2 h-4 w-4" /> {group.memberCount} members</CardDescription></CardHeader>
                    <CardContent className="flex-grow"><div className="text-sm text-muted-foreground">Balances are shown on the group page.</div></CardContent>
                    <CardFooter className="flex justify-between items-center">
                      <div className="flex -space-x-2"><Avatar className="border-2 border-background"><AvatarFallback>G</AvatarFallback></Avatar></div>
                      <Link to={`/groups/${group.id}`}><Button variant="ghost" size="sm">View Group <ArrowRight className="ml-2 h-4 w-4" /></Button></Link>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
          </motion.main>
        </div>
      </div>
      <Sheet open={isCreateGroupOpen} onOpenChange={setIsCreateGroupOpen}>
        <SheetContent>
          <SheetHeader><SheetTitle>Create a new group</SheetTitle><SheetDescription>Give your group a name to get started.</SheetDescription></SheetHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-2"><Label htmlFor="group-name">Group Name</Label><Input id="group-name" value={newGroupName} onChange={(e) => setNewGroupName(e.target.value)} placeholder="e.g., Trip to Bali" /></div>
          </div>
          <SheetFooter><SheetClose asChild><Button type="button" variant="outline">Cancel</Button></SheetClose><Button onClick={handleCreateGroup} disabled={isCreating}>{isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Create Group</Button></SheetFooter>
        </SheetContent>
      </Sheet>
      <Toaster richColors />
    </div>
  );
}