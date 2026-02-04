import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Package, Plus, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCreatePackage, useUpdatePackage, usePackageWithTests } from '@/hooks/usePackages';
import { useToast } from '@/hooks/use-toast';
import type { LabTest } from '@/contexts/CartContext';

const packageSchema = z.object({
  name: z.string().min(2, 'Package name must be at least 2 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.string().min(1, 'Category is required'),
  original_price: z.number().min(1, 'Original price must be greater than 0'),
  price: z.number().min(1, 'Price must be greater than 0'),
  discount_percentage: z.number().min(0).max(100),
});

type PackageFormData = z.infer<typeof packageSchema>;

interface PackageFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  package?: any;
  tests: LabTest[];
}

const categories = [
  'General',
  'Diabetes',
  'Cardiac',
  'Orthopedic',
  'Women Health',
  'Senior Care',
  'Pediatric',
  'Infectious Disease',
  'Allergy',
  'Nutrition',
];

// Package Form Dialog Component
export function PackageFormDialog({ open, onOpenChange, package: editPackage, tests }: PackageFormDialogProps) {
  const [selectedTests, setSelectedTests] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isLoadingExistingTests, setIsLoadingExistingTests] = useState(false);

  const createPackage = useCreatePackage();
  const updatePackage = useUpdatePackage();
  const { data: packageWithTests, isLoading: isLoadingPackageTests } = usePackageWithTests(editPackage?.id || '');
  const { toast } = useToast();

  const form = useForm<PackageFormData>({
    resolver: zodResolver(packageSchema),
    defaultValues: {
      name: '',
      description: '',
      category: '',
      original_price: 0,
      price: 0,
      discount_percentage: 0,
    },
  });

  useEffect(() => {
    // Reset form and selected tests when dialog opens/closes or package changes
    if (!open) {
      setSelectedTests([]);
      setSearchQuery('');
      setSelectedCategory('all');
    }
  }, [open]);

  useEffect(() => {
    if (editPackage) {
      form.reset({
        name: editPackage.name,
        description: editPackage.description || '',
        category: editPackage.category,
        original_price: editPackage.original_price,
        price: editPackage.price,
        discount_percentage: editPackage.discount_percentage,
      });
    } else {
      form.reset({
        name: '',
        description: '',
        category: '',
        original_price: 0,
        price: 0,
        discount_percentage: 0,
      });
      setSelectedTests([]);
    }
  }, [editPackage, form]);

  // Separate effect for loading existing tests
  useEffect(() => {
    if (editPackage && packageWithTests?.tests && !isLoadingPackageTests) {
      setIsLoadingExistingTests(true);
      const existingTestIds = packageWithTests.tests
        .map(item => item.test_id)
        .filter(Boolean); // Remove any null/undefined values
      
      console.log('Loading existing tests for package:', editPackage.name, existingTestIds);
      setSelectedTests(existingTestIds);
      setIsLoadingExistingTests(false);
    } else if (!editPackage) {
      setSelectedTests([]);
    }
  }, [editPackage, packageWithTests, isLoadingPackageTests]);

  const testCategories = Array.from(new Set(tests.map(t => t.category))).sort();

  const filteredTests = tests.filter(test => {
    const matchesSearch = test.test_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || test.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const selectedTestsData = tests.filter(test => selectedTests.includes(test.id));
  const totalOriginalPrice = selectedTestsData.reduce((sum, test) => sum + test.rate, 0);

  const handleTestToggle = (testId: string) => {
    setSelectedTests(prev => 
      prev.includes(testId) 
        ? prev.filter(id => id !== testId)
        : [...prev, testId]
    );
  };

  const handlePriceChange = (field: 'original_price' | 'price', value: number) => {
    form.setValue(field, value);
    
    if (field === 'original_price' || field === 'price') {
      const originalPrice = field === 'original_price' ? value : form.getValues('original_price');
      const price = field === 'price' ? value : form.getValues('price');
      
      if (originalPrice > 0 && price > 0) {
        const discount = Math.round(((originalPrice - price) / originalPrice) * 100);
        form.setValue('discount_percentage', Math.max(0, discount));
      }
    }
  };

  const onSubmit = async (data: PackageFormData) => {
    if (selectedTests.length === 0) {
      toast({
        title: 'No tests selected',
        description: 'Please select at least one test for the package.',
        variant: 'destructive',
      });
      return;
    }

    try {
      if (editPackage) {
        await updatePackage.mutateAsync({
          id: editPackage.id,
          name: data.name,
          description: data.description,
          category: data.category,
          price: data.price,
          original_price: data.original_price,
          discount_percentage: data.discount_percentage,
          test_ids: selectedTests,
        });
        toast({
          title: 'Package updated',
          description: 'Package has been successfully updated.',
        });
      } else {
        await createPackage.mutateAsync({
          name: data.name,
          description: data.description,
          category: data.category,
          price: data.price,
          original_price: data.original_price,
          discount_percentage: data.discount_percentage,
          test_ids: selectedTests,
        });
        toast({
          title: 'Package created',
          description: 'New package has been successfully created.',
        });
      }
      
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save package. Please try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            {editPackage ? 'Edit Package' : 'Create New Package'}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              {/* Package Details */}
              <div className="space-y-4">
                <h3 className="font-medium">Package Information</h3>
                
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Package Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Basic Health Checkup" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe what this package includes and who it's for..."
                          rows={3}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories.map(category => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="original_price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Original Price (Rs.)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number"
                            placeholder="0"
                            {...field}
                            onChange={(e) => handlePriceChange('original_price', parseInt(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Package Price (Rs.)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number"
                            placeholder="0"
                            {...field}
                            onChange={(e) => handlePriceChange('price', parseInt(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="discount_percentage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Discount Percentage (%)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number"
                          min="0"
                          max="100"
                          {...field}
                          readOnly
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Price Summary */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Price Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Tests Total:</span>
                      <span>Rs. {totalOriginalPrice.toLocaleString()}/-</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Package Price:</span>
                      <span className="font-medium">Rs. {form.watch('price').toLocaleString()}/-</span>
                    </div>
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Customer Saves:</span>
                      <span className="font-medium">
                        Rs. {Math.max(0, totalOriginalPrice - form.watch('price')).toLocaleString()}/-
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Test Selection */}
              <div className="space-y-4">
                <h3 className="font-medium">
                  Select Tests ({selectedTests.length})
                  {editPackage && isLoadingPackageTests && (
                    <span className="text-xs text-muted-foreground ml-2">Loading existing tests...</span>
                  )}
                </h3>
                
                <div className="space-y-2">
                  <Input
                    placeholder="Search tests..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Filter by category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {testCategories.map(category => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Selected Tests */}
                {selectedTests.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">
                        Selected Tests ({selectedTests.length})
                        {editPackage && packageWithTests?.tests && (
                          <span className="text-xs text-muted-foreground ml-2">
                            ({packageWithTests.tests.length} existing + {Math.max(0, selectedTests.length - packageWithTests.tests.length)} new)
                          </span>
                        )}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 max-h-32 overflow-y-auto">
                      {selectedTestsData.map(test => {
                        const isExisting = editPackage && packageWithTests?.tests?.some(t => t.test_id === test.id);
                        return (
                          <div key={test.id} className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                              <span>{test.test_name}</span>
                              {isExisting && (
                                <Badge variant="secondary" className="text-xs">
                                  Existing
                                </Badge>
                              )}
                              {!isExisting && editPackage && (
                                <Badge variant="default" className="text-xs">
                                  New
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <span>Rs. {test.rate}/-</span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => handleTestToggle(test.id)}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </CardContent>
                  </Card>
                )}

                {/* Available Tests */}
                <div className="border rounded-lg max-h-80 overflow-y-auto">
                  <div className="p-2 space-y-1">
                    {filteredTests.map(test => {
                      const isSelected = selectedTests.includes(test.id);
                      const isExisting = editPackage && packageWithTests?.tests?.some(t => t.test_id === test.id);
                      
                      return (
                        <div key={test.id} className={`flex items-center space-x-2 p-2 hover:bg-muted/50 rounded ${isSelected ? 'bg-primary/5 border border-primary/20' : ''}`}>
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => handleTestToggle(test.id)}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{test.test_name}</p>
                            <p className="text-xs text-muted-foreground">{test.category}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            {isExisting && (
                              <Badge variant="secondary" className="text-xs">
                                Current
                              </Badge>
                            )}
                            <Badge variant="outline" className="text-xs">
                              Rs. {test.rate}/-
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={createPackage.isPending || updatePackage.isPending}
              >
                {createPackage.isPending || updatePackage.isPending 
                  ? 'Saving...' 
                  : editPackage ? 'Update Package' : 'Create Package'
                }
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}