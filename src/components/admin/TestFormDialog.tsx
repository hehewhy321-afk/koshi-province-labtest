import { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCreateLabTest, useUpdateLabTest } from '@/hooks/useLabTests';
import { useToast } from '@/hooks/use-toast';
import type { LabTest } from '@/contexts/CartContext';

const testSchema = z.object({
  category: z.string().min(1, 'Category is required'),
  test_name: z.string().min(1, 'Test name is required'),
  sample_type: z.string().optional(),
  collection: z.string().optional(),
  reporting_time: z.string().optional(),
  rate: z.coerce.number().min(0, 'Rate must be positive'),
});

type TestFormData = z.infer<typeof testSchema>;

const CATEGORIES = [
  'ENDOCRINOLOGY',
  'MICROBIOLOGY',
  'PARASITOLOGY',
  'SEROLOGY',
  'HEMATOLOGY',
  'BIOCHEMISTRY',
  'MOLECULAR',
  'CYTOPATHOLOGY',
  'RADIOLOGY',
  'GENERAL',
];

interface TestFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  test?: LabTest | null;
}

export function TestFormDialog({ open, onOpenChange, test }: TestFormDialogProps) {
  const { toast } = useToast();
  const createTest = useCreateLabTest();
  const updateTest = useUpdateLabTest();

  const form = useForm<TestFormData>({
    resolver: zodResolver(testSchema),
    defaultValues: {
      category: '',
      test_name: '',
      sample_type: '',
      collection: '',
      reporting_time: '',
      rate: 0,
    },
  });

  // Update form values when test prop changes
  useEffect(() => {
    if (test) {
      form.reset({
        category: test.category || '',
        test_name: test.test_name || '',
        sample_type: test.sample_type || '',
        collection: test.collection || '',
        reporting_time: test.reporting_time || '',
        rate: test.rate || 0,
      });
    } else {
      form.reset({
        category: '',
        test_name: '',
        sample_type: '',
        collection: '',
        reporting_time: '',
        rate: 0,
      });
    }
  }, [test, form]);

  const onSubmit = async (data: TestFormData) => {
    try {
      if (test) {
        await updateTest.mutateAsync({ id: test.id, ...data });
        toast({ title: 'Test updated successfully' });
      } else {
        await createTest.mutateAsync({
          category: data.category,
          test_name: data.test_name,
          sample_type: data.sample_type || null,
          collection: data.collection || null,
          reporting_time: data.reporting_time || null,
          rate: data.rate,
        });
        toast({ title: 'Test created successfully' });
      }
      onOpenChange(false);
      form.reset();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save test',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{test ? 'Edit Test' : 'Add New Test'}</DialogTitle>
          <DialogDescription>
            {test ? 'Update the test details below.' : 'Fill in the details for the new lab test.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="test_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Test Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Complete Blood Count" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="sample_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sample Type</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Blood" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="collection"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Collection</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Daily" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="reporting_time"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reporting Time</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Same Day" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="rate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rate (Rs.)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={createTest.isPending || updateTest.isPending}
              >
                {test ? 'Update' : 'Create'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
