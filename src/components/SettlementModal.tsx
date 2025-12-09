import React, { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { ArrowRight, Loader2 } from 'lucide-react';
import { HydratedGroupMember, SettlementSuggestion, User } from '@shared/types';
import { api } from '@/lib/api-client';
import { useQueryClient } from '@tanstack/react-query';
interface SettlementModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  members: HydratedGroupMember[];
  balances: Record<string, number>;
  suggestions: SettlementSuggestion[];
}
export function SettlementModal({ open, onOpenChange, groupId, members, balances, suggestions }: SettlementModalProps) {
  const [selectedSuggestion, setSelectedSuggestion] = useState<SettlementSuggestion | null>(null);
  const [mode, setMode] = useState<'Cash' | 'Bank' | 'UPI' | 'Other'>('Cash');
  const [referenceId, setReferenceId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const queryClient = useQueryClient();
  const membersMap = useMemo(() => new Map(members.map(m => [m.userId, m.user])), [members]);
  const handleRecordPayment = async () => {
    if (!selectedSuggestion) {
      toast.error('Please select a settlement to record.');
      return;
    }
    if (!localStorage.getItem('authToken')) {
      toast.error('You must be logged in to record a payment.');
      return;
    }
    setIsSubmitting(true);
    try {
      await api(`/api/groups/${groupId}/settlements`, {
        method: 'POST',
        body: JSON.stringify({
          paidBy: selectedSuggestion.from,
          paidTo: selectedSuggestion.to,
          amount: selectedSuggestion.amount,
          date: new Date().toISOString(),
          mode,
          referenceId: referenceId || undefined,
        }),
      });
      toast.success('Settlement recorded successfully!');
      await queryClient.invalidateQueries({ queryKey: ['group', groupId] });
      await queryClient.invalidateQueries({ queryKey: ['group-balances', groupId] });
      setSelectedSuggestion(null);
      setReferenceId('');
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to record settlement.', {
        description: error instanceof Error ? error.message : 'An unknown error occurred.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Settle Up</DialogTitle>
          <DialogDescription>
            Here are the suggested transactions to settle all debts. Record payments as they happen.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4 max-h-[60vh] overflow-y-auto">
          <div>
            <h3 className="font-semibold mb-2">Suggested Settlements</h3>
            {suggestions.length > 0 ? (
              <div className="space-y-2">
                {suggestions.map((s, i) => (
                  <Card
                    key={i}
                    suggestion={s}
                    membersMap={membersMap}
                    isSelected={selectedSuggestion === s}
                    onSelect={() => setSelectedSuggestion(s)}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Everyone is settled up!</p>
            )}
          </div>
          <div>
            <h3 className="font-semibold mb-2">Record a Payment</h3>
            {selectedSuggestion ? (
              <div className="p-4 border rounded-lg space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span>From: <span className="font-medium">{membersMap.get(selectedSuggestion.from)?.name}</span></span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  <span>To: <span className="font-medium">{membersMap.get(selectedSuggestion.to)?.name}</span></span>
                </div>
                <p className="text-2xl font-bold text-center">${selectedSuggestion.amount.toFixed(2)}</p>
                <div className="space-y-2"><Label htmlFor="payment-mode">Payment Mode</Label><Select value={mode} onValueChange={(v) => setMode(v as any)}><SelectTrigger id="payment-mode"><SelectValue placeholder="Select mode" /></SelectTrigger><SelectContent><SelectItem value="Cash">Cash</SelectItem><SelectItem value="Bank">Bank Transfer</SelectItem><SelectItem value="UPI">UPI</SelectItem><SelectItem value="Other">Other</SelectItem></SelectContent></Select></div>
                <div className="space-y-2"><Label htmlFor="reference-id">Reference ID (Optional)</Label><Input id="reference-id" value={referenceId} onChange={(e) => setReferenceId(e.target.value)} placeholder="e.g., Transaction ID" /></div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button className="w-full" disabled={isSubmitting}>Record Payment</Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader><AlertDialogTitle>Confirm Payment</AlertDialogTitle><AlertDialogDescription>Are you sure you want to record this payment of ${selectedSuggestion.amount.toFixed(2)} from {membersMap.get(selectedSuggestion.from)?.name} to {membersMap.get(selectedSuggestion.to)?.name}?</AlertDialogDescription></AlertDialogHeader>
                    <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={handleRecordPayment} disabled={isSubmitting}>{isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Confirm</AlertDialogAction></AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            ) : (
              <div className="p-4 border rounded-lg text-center text-sm text-muted-foreground h-full flex items-center justify-center">
                Select a suggested settlement to record it.
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
function Card({ suggestion, membersMap, isSelected, onSelect }: { suggestion: SettlementSuggestion; membersMap: Map<string, User>; isSelected: boolean; onSelect: () => void; }) {
  return (
    <button onClick={onSelect} className={`w-full text-left p-3 border rounded-lg transition-all duration-200 ${isSelected ? 'ring-2 ring-primary bg-primary/10' : 'hover:bg-muted/50'}`}>
      <div className="flex items-center justify-between">
        <div className="text-sm">
          <span className="font-medium">{membersMap.get(suggestion.from)?.name ?? 'Unknown'}</span>
          <span className="text-muted-foreground"> pays </span>
          <span className="font-medium">{membersMap.get(suggestion.to)?.name ?? 'Unknown'}</span>
        </div>
        <div className="font-bold text-primary">${suggestion.amount.toFixed(2)}</div>
      </div>
    </button>
  );
}