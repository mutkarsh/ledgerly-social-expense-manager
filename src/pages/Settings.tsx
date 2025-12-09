import React, { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Toaster, toast } from '@/components/ui/sonner';
import { Copy, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { Group, User } from '@shared/types';
import { motion } from 'framer-motion';
const fetchGroups = async (): Promise<Group[]> => api('/api/groups');
export function Settings() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const authUser: User = JSON.parse(localStorage.getItem('authUser') || '{}');
  useEffect(() => {
    if (!localStorage.getItem('authToken')) {
      navigate('/login');
    }
  }, [navigate]);
  const { data: groups, isLoading: groupsLoading } = useQuery({
    queryKey: ['groups'],
    queryFn: fetchGroups,
  });
  const ownedGroups = groups?.filter(g => g.createdBy === authUser.id);
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };
  return (
    <div className="min-h-screen bg-muted/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <header className="flex items-center justify-between mb-8">
            <div><h1 className="text-3xl font-bold text-foreground">Settings</h1><p className="text-muted-foreground">Manage your account and preferences.</p></div>
            <ThemeToggle className="relative top-0 right-0" />
          </header>
          <Tabs defaultValue="profile" className="w-full">
            <TabsList className="grid w-full grid-cols-3"><TabsTrigger value="profile">Profile</TabsTrigger><TabsTrigger value="groups">Groups</TabsTrigger><TabsTrigger value="preferences">Preferences</TabsTrigger></TabsList>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <TabsContent value="profile" className="mt-6">
                <Card>
                  <CardHeader><CardTitle>Your Profile</CardTitle><CardDescription>Update your personal information.</CardDescription></CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center space-x-4"><Avatar className="h-20 w-20"><AvatarImage src={authUser.avatar} /><AvatarFallback>{authUser.name?.charAt(0)}</AvatarFallback></Avatar><Button variant="outline">Change Avatar</Button></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4"><div className="space-y-2"><Label htmlFor="name">Name</Label><Input id="name" defaultValue={authUser.name} /></div><div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" defaultValue={authUser.email} /></div></div>
                    <Button onClick={() => toast.info('Profile update coming soon!')}>Save Changes</Button>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="groups" className="mt-6">
                <Card>
                  <CardHeader><CardTitle>Group Management</CardTitle><CardDescription>Manage groups you've created.</CardDescription></CardHeader>
                  <CardContent className="space-y-4">
                    {groupsLoading ? <Loader2 className="animate-spin" /> : ownedGroups?.map(group => (
                      <div key={group.id} className="flex items-center justify-between p-3 border rounded-md">
                        <span className="font-medium">{group.name}</span>
                        <div className="flex items-center gap-2">
                          <div className="relative"><Input readOnly value={`${window.location.origin}/join/${group.id}`} className="pr-10 text-sm h-9" /><Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7" onClick={() => handleCopy(`${window.location.origin}/join/${group.id}`)}><Copy className="h-4 w-4" /></Button></div>
                          <Button variant="destructive" size="sm" onClick={() => toast.error('Delete functionality coming soon!')}>Delete</Button>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="preferences" className="mt-6">
                <Card>
                  <CardHeader><CardTitle>App Preferences</CardTitle><CardDescription>Customize your Ledgerly experience.</CardDescription></CardHeader>
                  <CardContent className="space-y-4"><p className="text-sm text-muted-foreground">More preferences coming soon!</p></CardContent>
                </Card>
              </TabsContent>
            </motion.div>
          </Tabs>
        </div>
      </div>
      <Toaster richColors />
    </div>
  );
}