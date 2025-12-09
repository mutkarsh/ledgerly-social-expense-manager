import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter, SheetClose } from '@/components/ui/sheet';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HydratedGroupMember } from '@shared/types';
import { toast } from 'sonner';
import { api } from '@/lib/api-client';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2, Paperclip } from 'lucide-react';
import { motion } from 'framer-motion';
type SplitMethod = 'Equal' | 'Percentage' | 'Shares' | 'Exact';
const expenseFormSchema = z.object({
  description: z.string().min(1, 'Description is required.'),
  totalAmount: z.number().positive('Amount must be positive.'),
  currency: z.enum(['USD', 'EUR', 'GBP']),
  paidBy: z.string().min(1, 'Payer is required.'),
  splitMethod: z.enum(['Equal', 'Percentage', 'Shares', 'Exact']),
  participants: z.array(z.object({
    userId: z.string(),
    value: z.number().min(0),
    checked: z.boolean(),
  })).min(1, 'At least one participant is required.'),
});
type ExpenseFormValues = z.infer<typeof expenseFormSchema>;
interface ExpenseFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  members: HydratedGroupMember[];
}
export function ExpenseForm({ open, onOpenChange, groupId, members }: ExpenseFormProps) {
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: {
      description: '',
      totalAmount: 0,
      currency: 'USD',
      paidBy: members[0]?.userId,
      splitMethod: 'Equal',
      participants: members.map(m => ({ userId: m.userId, value: 1, checked: true })),
    },
  });
  const { fields, update } = useFieldArray({
    control: form.control,
    name: "participants",
  });
  const { splitMethod, totalAmount, participants } = form.watch();
  const calculateSplit = () => {
    const activeParticipants = participants.filter(p => p.checked);
    if (activeParticipants.length === 0 || totalAmount <= 0) {
      return participants.map(p => ({ ...p, amountOwed: 0 }));
    }
    let calculatedParticipants = participants.map(p => ({ ...p, amountOwed: 0 }));
    switch (splitMethod) {
      case 'Equal':
        const perPerson = totalAmount / activeParticipants.length;
        calculatedParticipants.forEach(p => {
          if (p.checked) p.amountOwed = perPerson;
        });
        break;
      case 'Exact':
        calculatedParticipants.forEach(p => {
          if (p.checked) p.amountOwed = p.value;
        });
        break;
      case 'Percentage':
      case 'Shares':
        const totalValue = activeParticipants.reduce((sum, p) => sum + p.value, 0);
        if (totalValue > 0) {
          calculatedParticipants.forEach(p => {
            if (p.checked) p.amountOwed = (p.value / totalValue) * totalAmount;
          });
        }
        break;
    }
    return calculatedParticipants;
  };
  const splitPreview = calculateSplit();
  const totalOwedPreview = splitPreview.reduce((sum, p) => sum + p.amountOwed, 0);
  useEffect(() => {
    form.reset({
      description: '',
      totalAmount: 0,
      currency: 'USD',
      paidBy: members[0]?.userId,
      splitMethod: 'Equal',
      participants: members.map(m => ({ userId: m.userId, value: 1, checked: true })),
    });
  }, [open, members, form]);
  const onSubmit = async (data: ExpenseFormValues) => {
    setIsSubmitting(true);
    const finalParticipants = calculateSplit()
      .filter(p => p.checked)
      .map(p => ({
        userId: p.userId,
        amountPaid: p.userId === data.paidBy ? data.totalAmount : 0,
        amountOwed: p.amountOwed,
      }));
    const totalOwed = finalParticipants.reduce((sum, p) => sum + p.amountOwed, 0);
    if (Math.abs(totalOwed - data.totalAmount) > 0.01) {
      toast.error("Split amounts don't add up to the total.", {
        description: `Total is ${data.totalAmount.toFixed(2)}, but split amounts sum to ${totalOwed.toFixed(2)}.`,
      });
      setIsSubmitting(false);
      return;
    }
    const expensePayload = {
      expense: {
        description: data.description,
        category: 'General',
        totalAmount: data.totalAmount,
        currency: data.currency,
        date: new Date().toISOString(),
        createdBy: data.paidBy,
      },
      participants: finalParticipants,
    };
    try {
      await api(`/api/groups/${groupId}/expenses`, {
        method: 'POST',
        body: JSON.stringify(expensePayload),
      });
      toast.success('Expense added successfully!');
      await queryClient.invalidateQueries({ queryKey: ['group', groupId] });
      await queryClient.invalidateQueries({ queryKey: ['group-balances', groupId] });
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
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem><FormLabel>Description</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="totalAmount" render={({ field }) => (
                <FormItem><FormLabel>Amount</FormLabel><FormControl><Input type="number" step="0.01" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="currency" render={({ field }) => (
                <FormItem><FormLabel>Currency</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="USD">USD</SelectItem><SelectItem value="EUR">EUR</SelectItem><SelectItem value="GBP">GBP</SelectItem></SelectContent></Select><FormMessage /></FormItem>
              )} />
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="paidBy" render={({ field }) => (
                <FormItem><FormLabel>Paid by</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select who paid" /></SelectTrigger></FormControl><SelectContent>{members.map(member => (<SelectItem key={member.userId} value={member.userId}>{member.user.name}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="splitMethod" render={({ field }) => (
                <FormItem><FormLabel>Split Method</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select split method" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Equal">Equally</SelectItem><SelectItem value="Exact">By exact amounts</SelectItem><SelectItem value="Percentage">By percentage</SelectItem><SelectItem value="Shares">By shares</SelectItem></SelectContent></Select><FormMessage /></FormItem>
              )} />
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
              <Card>
                <CardHeader><CardTitle>Participants</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {fields.map((field, index) => {
                      const member = members.find(m => m.userId === field.userId);
                      return (
                        <div key={field.id} className="flex items-center gap-2">
                          <Controller control={form.control} name={`participants.${index}.checked`} render={({ field: checkField }) => (
                            <input type="checkbox" checked={checkField.value} onChange={checkField.onChange} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                          )} />
                          <Label className="flex-1">{member?.user.name}</Label>
                          {(splitMethod === 'Exact' || splitMethod === 'Percentage' || splitMethod === 'Shares') && (
                            <Controller control={form.control} name={`participants.${index}.value`} render={({ field: valueField }) => (
                              <Input type="number" {...valueField} onChange={e => valueField.onChange(parseFloat(e.target.value) || 0)} className="w-24 h-8" disabled={!participants[index].checked} />
                            )} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-4 text-sm font-medium flex justify-between">
                    <span>Total:</span>
                    <span className={Math.abs(totalOwedPreview - totalAmount) > 0.01 ? 'text-red-500' : 'text-green-500'}>
                      ${totalOwedPreview.toFixed(2)} of ${totalAmount.toFixed(2)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
            <SheetFooter>
              <SheetClose asChild><Button type="button" variant="outline">Cancel</Button></SheetClose>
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