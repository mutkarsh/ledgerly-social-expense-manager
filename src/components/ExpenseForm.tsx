import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { GroupMember, User } from '@shared/types';
import { toast } from 'sonner';
import { api } from '@/lib/api-client';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2, Paperclip } from 'lucide-react';
type SplitMethod = 'Equal' | 'Percentage' | 'Shares' | 'Exact';
const expenseFormSchema = z.object({
  description: z.string().min(1, 'Description is required.'),
  totalAmount: z.coerce.number().positive('Amount must be positive.'),
  paidBy: z.string().min(1, 'Payer is required.'),
  splitMethod: z.enum(['Equal', 'Percentage', 'Shares', 'Exact']),
  participants: z.array(z.object({
    userId: z.string(),
    value: z.coerce.number().min(0),
  })).min(1, 'At least one participant is required.'),
});
type ExpenseFormValues = z.infer<typeof expenseFormSchema>;
interface ExpenseFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  members: (GroupMember & { user: User })[];
  onExpenseAdded: () => void;
}
export function ExpenseForm({ open, onOpenChange, groupId, members, onExpenseAdded }: ExpenseFormProps) {
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: {
      description: '',
      totalAmount: 0,
      paidBy: members[0]?.userId,
      splitMethod: 'Equal',
      participants: members.map(m => ({ userId: m.userId, value: 0 })),
    },
  });
  const { fields } = useFieldArray({
    control: form.control,
    name: "participants",
  });
  const splitMethod = form.watch('splitMethod');
  const totalAmount = form.watch('totalAmount');
  useEffect(() => {
    form.reset({
      description: '',
      totalAmount: 0,
      paidBy: members[0]?.userId,
      splitMethod: 'Equal',
      participants: members.map(m => ({ userId: m.userId, value: 0 })),
    });
  }, [open, members, form]);
  const onSubmit = async (data: ExpenseFormValues) => {
    setIsSubmitting(true);
    // TODO: Add client-side split calculation logic for API payload
    const expensePayload = {
      expense: {
        description: data.description,
        category: 'General', // Placeholder
        totalAmount: data.totalAmount,
        currency: 'USD', // Placeholder
        date: new Date().toISOString(),
        createdBy: data.paidBy,
      },
      participants: members.map(m => ({
        userId: m.userId,
        amountPaid: m.userId === data.paidBy ? data.totalAmount : 0,
        amountOwed: data.totalAmount / members.length, // Simplified equal split
      })),
    };
    try {
      await api(`/api/groups/${groupId}/expenses`, {
        method: 'POST',
        body: JSON.stringify(expensePayload),
      });
      toast.success('Expense added successfully!');
      await queryClient.invalidateQueries({ queryKey: ['group', groupId] });
      onExpenseAdded();
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to add expense.', {
        description: error instanceof Error ? error.message : 'An unknown error occurred.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Add a new expense</SheetTitle>
          <SheetDescription>Enter the details of the shared expense.</SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="totalAmount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="paidBy"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Paid by</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select who paid" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {members.map(member => (
                        <SelectItem key={member.userId} value={member.userId}>{member.user.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="splitMethod"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Split Method</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select split method" /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="Equal">Equally</SelectItem>
                      <SelectItem value="Exact">By exact amounts</SelectItem>
                      <SelectItem value="Percentage">By percentage</SelectItem>
                      <SelectItem value="Shares">By shares</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="space-y-2">
              <Label>Attachment (Optional)</Label>
              <div className="flex items-center justify-center w-full">
                <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Paperclip className="w-8 h-8 mb-2 text-muted-foreground" />
                    <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                  </div>
                  <Input id="dropzone-file" type="file" className="hidden" />
                </label>
              </div>
            </div>
            <SheetFooter>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save expense
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}