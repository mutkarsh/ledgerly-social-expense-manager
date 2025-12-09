import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { GroupMember, User } from '@shared/types';
import { toast } from 'sonner';
type SplitMethod = 'Equal' | 'Percentage' | 'Shares' | 'Exact';
interface ExpenseFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  members: (GroupMember & { user: User })[];
  onExpenseAdded: () => void;
}
export function ExpenseForm({ open, onOpenChange, groupId, members, onExpenseAdded }: ExpenseFormProps) {
  const [description, setDescription] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [paidBy, setPaidBy] = useState<string | undefined>(members[0]?.userId);
  const [splitMethod, setSplitMethod] = useState<SplitMethod>('Equal');
  const [participants, setParticipants] = useState<Record<string, string>>({});
  const handleAmountChange = (value: string) => {
    const numericValue = value.replace(/[^0-9.]/g, '');
    setTotalAmount(numericValue);
  };
  const handleSubmit = async () => {
    // Basic validation
    if (!description || !totalAmount || !paidBy) {
      toast.error('Please fill all required fields.');
      return;
    }
    const amount = parseFloat(totalAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid amount.');
      return;
    }
    // TODO: Implement split logic and API call
    console.log({
      groupId,
      description,
      totalAmount: amount,
      paidBy,
      splitMethod,
      participants,
    });
    toast.success('Expense added successfully!');
    onExpenseAdded();
    onOpenChange(false);
    // Reset form
    setDescription('');
    setTotalAmount('');
  };
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Add a new expense</SheetTitle>
          <SheetDescription>
            Enter the details of the shared expense.
          </SheetDescription>
        </SheetHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">
              Description
            </Label>
            <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="amount" className="text-right">
              Amount
            </Label>
            <Input id="amount" value={totalAmount} onChange={(e) => handleAmountChange(e.target.value)} className="col-span-3" placeholder="0.00" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="paidBy" className="text-right">
              Paid by
            </Label>
            <Select value={paidBy} onValueChange={setPaidBy}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select who paid" />
              </SelectTrigger>
              <SelectContent>
                {members.map(member => (
                  <SelectItem key={member.userId} value={member.userId}>{member.user.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="splitMethod" className="text-right">
              Split
            </Label>
            <Select value={splitMethod} onValueChange={(v) => setSplitMethod(v as SplitMethod)}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select split method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Equal">Equally</SelectItem>
                <SelectItem value="Exact">By exact amounts</SelectItem>
                <SelectItem value="Percentage">By percentage</SelectItem>
                <SelectItem value="Shares">By shares</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <SheetFooter>
          <Button type="submit" onClick={handleSubmit}>Save expense</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}