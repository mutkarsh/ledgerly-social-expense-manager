import Papa from 'papaparse';
import { Expense, ExpenseParticipant, User, Currency } from '@shared/types';
export interface CsvRow {
  Date: string;
  Description: string;
  Category: string;
  Cost: string;
  Currency: string;
  [key: string]: string; // For dynamic user columns
}
export interface ParsedCsvResult {
  expenses: (Omit<Expense, 'id' | 'groupId' | 'createdBy'> & { participants: Omit<ExpenseParticipant, 'id' | 'expenseId'>[] })[];
  members: string[];
  errors: string[];
}
export const parseCsvFile = (file: File): Promise<ParsedCsvResult> => {
  return new Promise((resolve, reject) => {
    Papa.parse<CsvRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const errors: string[] = [];
        const members = new Set<string>();
        const expenses: ParsedCsvResult['expenses'] = [];
        const knownColumns = ['Date', 'Description', 'Category', 'Cost', 'Currency'];
        if (results.data.length > 0) {
          const firstRow = results.data[0];
          Object.keys(firstRow).forEach(header => {
            if (!knownColumns.includes(header)) {
              members.add(header);
            }
          });
        }
        results.data.forEach((row, index) => {
          const rowNum = index + 2;
          const cost = parseFloat(row.Cost);
          if (isNaN(cost)) {
            errors.push(`Row ${rowNum}: Invalid 'Cost' value: ${row.Cost}`);
            return;
          }
          const participants: Omit<ExpenseParticipant, 'id' | 'expenseId'>[] = [];
          let totalPaid = 0;
          let totalOwed = 0;
          members.forEach(memberName => {
            const valueStr = row[memberName];
            if (valueStr && valueStr.trim() !== '') {
              const value = parseFloat(valueStr);
              if (isNaN(value)) {
                errors.push(`Row ${rowNum}: Invalid amount for member ${memberName}: ${valueStr}`);
                return;
              }
              const participant: Partial<Omit<ExpenseParticipant, 'id' | 'expenseId'>> = { userId: memberName };
              if (value < 0) {
                participant.amountPaid = Math.abs(value);
                totalPaid += participant.amountPaid;
              } else {
                participant.amountOwed = value;
                totalOwed += participant.amountOwed;
              }
              participants.push(participant as Omit<ExpenseParticipant, 'id' | 'expenseId'>);
            }
          });
          // Basic validation
          if (Math.abs(totalPaid - cost) > 0.01) {
             // errors.push(`Row ${rowNum}: Total paid (${totalPaid.toFixed(2)}) does not match Cost (${cost.toFixed(2)})`);
          }
          if (Math.abs(totalOwed - cost) > 0.01) {
            // errors.push(`Row ${rowNum}: Total owed (${totalOwed.toFixed(2)}) does not match Cost (${cost.toFixed(2)})`);
          }
          expenses.push({
            date: new Date(row.Date).toISOString(),
            description: row.Description,
            category: row.Category,
            totalAmount: cost,
            currency: (row.Currency as Currency) || 'USD',
            participants,
          });
        });
        resolve({
          expenses,
          members: Array.from(members),
          errors,
        });
      },
      error: (error: Error) => {
        reject(error);
      },
    });
  });
};