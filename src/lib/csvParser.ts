export interface ParsedTest {
  category: string;
  test_name: string;
  sample_type: string;
  collection: string;
  reporting_time: string;
  rate: number;
}

export function parseCSV(csvText: string): ParsedTest[] {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map((h) => h.trim());
  const tests: ParsedTest[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length < headers.length) continue;

    const rateStr = values[5] || '0';
    const rate = parseRate(rateStr);

    tests.push({
      category: values[0]?.trim() || 'GENERAL',
      test_name: values[1]?.trim() || '',
      sample_type: values[2]?.trim() || '',
      collection: values[3]?.trim() || '',
      reporting_time: values[4]?.trim() || '',
      rate,
    });
  }

  return tests.filter((t) => t.test_name);
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

function parseRate(rateStr: string): number {
  // Handle formats like "Rs. 600/-", "600", "Rs.600", etc.
  const match = rateStr.match(/[\d,]+/);
  if (match) {
    return parseInt(match[0].replace(/,/g, ''), 10) || 0;
  }
  return 0;
}

export function groupByCategory(tests: ParsedTest[]): Record<string, ParsedTest[]> {
  return tests.reduce(
    (acc, test) => {
      const category = test.category || 'GENERAL';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(test);
      return acc;
    },
    {} as Record<string, ParsedTest[]>
  );
}
