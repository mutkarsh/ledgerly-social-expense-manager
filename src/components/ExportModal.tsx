import React, { useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, FileText, FileSpreadsheet } from 'lucide-react';
import { GroupState } from 'worker/entities';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import Papa from 'papaparse';
interface ExportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  group: GroupState;
}
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];
export function ExportModal({ open, onOpenChange, group }: ExportModalProps) {
  const categoryData = useMemo(() => {
    const categoryMap = new Map<string, number>();
    group.expenses.forEach(exp => {
      const current = categoryMap.get(exp.category) || 0;
      categoryMap.set(exp.category, current + exp.totalAmount);
    });
    return Array.from(categoryMap.entries()).map(([name, value]) => ({ name, value }));
  }, [group.expenses]);
  const handleExportCSV = () => {
    const data = group.expenses.map(exp => ({
      Date: new Date(exp.date).toLocaleDateString(),
      Description: exp.description,
      Category: exp.category,
      Amount: exp.totalAmount.toFixed(2),
      Currency: exp.currency,
      'Paid By': group.members.find(m => m.userId === exp.createdBy)?.user.name || 'Unknown',
    }));
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, `${group.name}_expenses.csv`);
  };
  const handleExportPDF = () => {
    const doc = new jsPDF();
    const membersMap = new Map(group.members.map(m => [m.userId, m.user.name]));
    doc.setFontSize(18);
    doc.text(`Expense Report for ${group.name}`, 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on ${new Date().toLocaleDateString()}`, 14, 30);
    (doc as any).autoTable({
      startY: 40,
      head: [['Date', 'Description', 'Category', 'Paid By', 'Amount']],
      body: group.expenses.map(exp => [
        new Date(exp.date).toLocaleDateString(),
        exp.description,
        exp.category,
        membersMap.get(exp.createdBy) || 'Unknown',
        `${exp.totalAmount.toFixed(2)} ${exp.currency}`,
      ]),
      theme: 'striped',
      headStyles: { fillColor: [34, 34, 34] },
    });
    doc.save(`${group.name}_report.pdf`);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Export Report</DialogTitle>
          <DialogDescription>
            Download a summary of your group's expenses in CSV or PDF format.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <h3 className="font-semibold mb-2 text-center">Category Breakdown</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  nameKey="name"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4">
            <Button variant="outline" onClick={handleExportCSV}>
              <FileSpreadsheet className="mr-2 h-4 w-4" /> Export as CSV
            </Button>
            <Button variant="outline" onClick={handleExportPDF}>
              <FileText className="mr-2 h-4 w-4" /> Export as PDF
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}