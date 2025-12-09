import React, { useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, FileText, FileSpreadsheet, Calendar as CalendarIcon } from 'lucide-react';
import { GroupState } from 'worker/entities';
import { HydratedGroupMember } from '@shared/types';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import Papa from 'papaparse';
import { motion } from 'framer-motion';
import { DateRange } from 'react-day-picker';
import { addDays, format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';
interface ExportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  group: GroupState & { hydratedMembers: HydratedGroupMember[] };
}
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];
export function ExportModal({ open, onOpenChange, group }: ExportModalProps) {
  const [date, setDate] = useState<DateRange | undefined>({
    from: new Date(2023, 0, 1),
    to: addDays(new Date(), 1),
  });
  const filteredExpenses = useMemo(() => {
    return group.expenses.filter(exp => {
      const expDate = new Date(exp.date);
      if (date?.from && expDate < date.from) return false;
      if (date?.to && expDate > date.to) return false;
      return true;
    });
  }, [group.expenses, date]);
  const categoryData = useMemo(() => {
    const categoryMap = new Map<string, number>();
    filteredExpenses.forEach(exp => {
      const current = categoryMap.get(exp.category) || 0;
      categoryMap.set(exp.category, current + exp.totalAmount);
    });
    return Array.from(categoryMap.entries()).map(([name, value]) => ({ name, value }));
  }, [filteredExpenses]);
  const handleExportCSV = () => {
    const data = filteredExpenses.map(exp => ({
      Date: new Date(exp.date).toLocaleDateString(),
      Description: exp.description,
      Category: exp.category,
      Amount: exp.totalAmount.toFixed(2),
      Currency: exp.currency,
      'Paid By': group.hydratedMembers.find(m => m.userId === exp.createdBy)?.user.name || 'Unknown',
    }));
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, `${group.name}_expenses.csv`);
  };
  const handleExportPDF = () => {
    const doc = new jsPDF();
    const membersMap = new Map(group.hydratedMembers.map(m => [m.userId, m.user.name]));
    const total = filteredExpenses.reduce((sum, e) => sum + e.totalAmount, 0).toFixed(2);
    doc.setFontSize(18);
    doc.text(`Expense Report for ${group.name}`, 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on ${new Date().toLocaleDateString()}`, 14, 30);
    (doc as any).autoTable({
      startY: 40,
      head: [['Date', 'Description', 'Category', 'Paid By', 'Amount']],
      body: filteredExpenses.map(exp => [
        new Date(exp.date).toLocaleDateString(),
        exp.description,
        exp.category,
        membersMap.get(exp.createdBy) || 'Unknown',
        `${exp.totalAmount.toFixed(2)} ${exp.currency}`,
      ]),
      theme: 'striped',
      headStyles: { fillColor: [34, 34, 34] },
      didDrawPage: (data: any) => {
        doc.setFontSize(12);
        doc.text(`Total: ${total} ${group.currency}`, data.settings.margin.left, doc.internal.pageSize.height - 10);
      }
    });
    doc.save(`${group.name}_report.pdf`);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Export Report</DialogTitle>
          <DialogDescription>Download a summary of your group's expenses.</DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div>
            <Label>Date Range</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id="date"
                  variant={"outline"}
                  className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date?.from ? (date.to ? (<>{format(date.from, "LLL dd, y")} - {format(date.to, "LLL dd, y")}</>) : (format(date.from, "LLL dd, y"))) : (<span>Pick a date</span>)}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar initialFocus mode="range" defaultMonth={date?.from} selected={date} onSelect={setDate} numberOfMonths={2} />
              </PopoverContent>
            </Popover>
          </div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            <h3 className="font-semibold mb-2 text-center">Category Breakdown</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" labelLine={false} outerRadius={80} fill="#8884d8" dataKey="value" nameKey="name" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {categoryData.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `${value.toFixed(2)}`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
          <div className="mt-6 grid grid-cols-2 gap-4">
            <Button variant="outline" onClick={handleExportCSV} disabled={filteredExpenses.length === 0}><FileSpreadsheet className="mr-2 h-4 w-4" /> Export as CSV</Button>
            <Button variant="outline" onClick={handleExportPDF} disabled={filteredExpenses.length === 0}><FileText className="mr-2 h-4 w-4" /> Export as PDF</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}