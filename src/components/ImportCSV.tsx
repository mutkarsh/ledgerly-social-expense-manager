import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { Upload, FileCheck2, AlertCircle, Loader2 } from 'lucide-react';
import { parseCsvFile, ParsedCsvResult } from '@/lib/csv';
import { toast } from 'sonner';
import { api } from '@/lib/api-client';
import { useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
interface ImportCSVProps {
  groupId: string;
}
const BATCH_SIZE = 50;
export function ImportCSV({ groupId }: ImportCSVProps) {
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedCsvResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setIsLoading(true);
      setParsedData(null);
      setProgress(0);
      try {
        const result = await parseCsvFile(selectedFile);
        setParsedData(result);
        if (result.errors.length > 0) {
          toast.warning("CSV parsed with some errors.", {
            description: `${result.errors.length} rows had issues. Check the error log below.`
          });
        } else {
          toast.success("CSV parsed successfully!");
        }
      } catch (error) {
        toast.error("Failed to parse CSV file.", {
          description: error instanceof Error ? error.message : "An unknown error occurred."
        });
      } finally {
        setIsLoading(false);
      }
    }
  };
  const handleCommit = async () => {
    if (!parsedData || parsedData.expenses.length === 0) {
      toast.error("No expenses to import.");
      return;
    }
    setIsLoading(true);
    setProgress(0);
    const totalExpenses = parsedData.expenses.length;
    const batches = [];
    for (let i = 0; i < totalExpenses; i += BATCH_SIZE) {
      batches.push(parsedData.expenses.slice(i, i + BATCH_SIZE));
    }
    let importedCount = 0;
    try {
      for (const batch of batches) {
        await api<{ importedCount: number }>(`/api/groups/${groupId}/import-batch`, {
          method: 'POST',
          body: JSON.stringify({ expenses: batch }),
        });
        importedCount += batch.length;
        setProgress((importedCount / totalExpenses) * 100);
      }
      toast.success(`${importedCount} expenses imported successfully!`);
      await queryClient.invalidateQueries({ queryKey: ['group', groupId] });
      setFile(null);
      setParsedData(null);
      if(fileInputRef.current) fileInputRef.current.value = "";
    } catch (error) {
      toast.error("Failed to import expenses.", {
        description: error instanceof Error ? error.message : 'An unknown error occurred.',
      });
    } finally {
      setIsLoading(false);
      setProgress(0);
    }
  };
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Import Expenses from CSV</CardTitle>
          <CardDescription>Upload a CSV file to bulk-add expenses to this group.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-4">
            <Input ref={fileInputRef} type="file" accept=".csv" onChange={handleFileChange} className="hidden" id="csv-upload" />
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button onClick={() => fileInputRef.current?.click()}>
                <Upload className="mr-2 h-4 w-4" />
                {file ? 'Change File' : 'Select CSV File'}
              </Button>
            </motion.div>
            {file && (
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <FileCheck2 className="h-5 w-5 text-green-500" />
                <span>{file.name}</span>
              </div>
            )}
          </div>
          {isLoading && !parsedData && (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-4 text-muted-foreground">Parsing CSV...</span>
            </div>
          )}
        </CardContent>
      </Card>
      {parsedData?.errors && parsedData.errors.length > 0 && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Parsing Errors</AlertTitle>
          <AlertDescription>
            <ScrollArea className="h-24"><ul className="list-disc pl-5">{parsedData.errors.map((error, i) => (<li key={i} className="text-xs">{error}</li>))}</ul></ScrollArea>
          </AlertDescription>
        </Alert>
      )}
      {parsedData && (
        <Card>
          <CardHeader>
            <CardTitle>Preview Import</CardTitle>
            <CardDescription>Found {parsedData.expenses.length} expenses and {parsedData.members.length} potential members. Review before committing.</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-96 border rounded-md"><Table><TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Description</TableHead><TableHead className="text-right">Cost</TableHead><TableHead className="text-center">Participants</TableHead></TableRow></TableHeader><TableBody>{parsedData.expenses.map((exp, i) => (<TableRow key={i}><TableCell>{new Date(exp.date).toLocaleDateString()}</TableCell><TableCell>{exp.description}</TableCell><TableCell className="text-right">{exp.totalAmount.toFixed(2)} {exp.currency}</TableCell><TableCell className="text-center">{exp.participants.length}</TableCell></TableRow>))}</TableBody></Table></ScrollArea>
            {isLoading && progress > 0 && <Progress value={progress} className="w-full mt-4" />}
            <div className="mt-6 flex justify-end">
              <Button onClick={handleCommit} disabled={isLoading || parsedData.expenses.length === 0}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Commit {parsedData.expenses.length} Expenses
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}