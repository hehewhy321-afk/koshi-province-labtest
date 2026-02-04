import { useState, useRef } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { parseCSV, type ParsedTest } from '@/lib/csvParser';
import { useBulkCreateLabTests } from '@/hooks/useLabTests';
import { useToast } from '@/hooks/use-toast';

export function CSVImporter() {
  const [isDragging, setIsDragging] = useState(false);
  const [parsedTests, setParsedTests] = useState<ParsedTest[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const bulkCreate = useBulkCreateLabTests();

  const handleFile = async (file: File) => {
    setError(null);
    setParsedTests([]);

    if (!file.name.endsWith('.csv')) {
      setError('Please upload a CSV file');
      return;
    }

    try {
      const text = await file.text();
      const tests = parseCSV(text);

      if (tests.length === 0) {
        setError('No valid tests found in the CSV file');
        return;
      }

      setParsedTests(tests);
    } catch (err) {
      setError('Failed to parse CSV file');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleImport = async () => {
    try {
      await bulkCreate.mutateAsync(parsedTests);
      toast({
        title: 'Import successful',
        description: `${parsedTests.length} tests imported successfully`,
      });
      setParsedTests([]);
    } catch (err) {
      toast({
        title: 'Import failed',
        description: 'Failed to import tests. Please try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Card className="border-border/50 shadow-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5 text-primary" />
          Import Tests from CSV
        </CardTitle>
        <CardDescription>
          Upload a CSV file with columns: Category, Test Name, Sample Type, Collection, Reporting
          Time, Rate
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Drop Zone */}
        <div
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
            isDragging
              ? 'border-primary bg-primary/5'
              : 'border-border hover:border-primary/50 hover:bg-accent/30'
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-sm text-muted-foreground mb-2">
            Drag and drop your CSV file here, or click to browse
          </p>
          <p className="text-xs text-muted-foreground">Supports .csv files</p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
        </div>

        {/* Error */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Preview */}
        {parsedTests.length > 0 && (
          <div className="space-y-4">
            <Alert>
              <CheckCircle className="h-4 w-4 text-success" />
              <AlertDescription>
                Found {parsedTests.length} tests ready to import
              </AlertDescription>
            </Alert>

            <div className="max-h-60 overflow-y-auto rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 sticky top-0">
                  <tr>
                    <th className="text-left p-2">Category</th>
                    <th className="text-left p-2">Test Name</th>
                    <th className="text-right p-2">Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {parsedTests.slice(0, 10).map((test, i) => (
                    <tr key={i} className="border-t border-border/50">
                      <td className="p-2 text-muted-foreground">{test.category}</td>
                      <td className="p-2">{test.test_name}</td>
                      <td className="p-2 text-right">Rs. {test.rate}/-</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {parsedTests.length > 10 && (
                <p className="text-center text-sm text-muted-foreground py-2 bg-muted/30">
                  ... and {parsedTests.length - 10} more tests
                </p>
              )}
            </div>

            <Button
              onClick={handleImport}
              disabled={bulkCreate.isPending}
              className="w-full"
            >
              {bulkCreate.isPending ? 'Importing...' : `Import ${parsedTests.length} Tests`}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
