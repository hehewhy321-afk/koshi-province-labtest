import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import {
  FlaskConical,
  Users,
  Receipt,
  TrendingUp,
  Plus,
  Search,
  Edit,
  Trash2,
  Upload,
  Eye,
  Package,
  DollarSign,
  BarChart3,
  CheckSquare,
  Square,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { StatCard } from '@/components/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { useAllLabTests, useDeleteLabTest } from '@/hooks/useLabTests';
import { useAllOrders, useOrderItems } from '@/hooks/useOrders';
import { useAllPackages } from '@/hooks/usePackages';
import { CSVImporter } from '@/components/admin/CSVImporter';
import { TestFormDialog } from '@/components/admin/TestFormDialog';
import type { LabTest } from '@/contexts/CartContext';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';

function OrderDetailsDialog({ order, open, onOpenChange }: { order: any; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { data: orderItems = [] } = useOrderItems(order?.id || '');

  if (!order) return null;

  const discountLabels: Record<string, string> = {
    general: 'General',
    student: 'Student',
    senior_citizen: 'Senior Citizen',
    staff: 'Staff',
    other: 'Special',
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Order Details - {order.id.slice(0, 8).toUpperCase()}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Patient Information */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="font-semibold mb-2">Patient Information</h3>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium">Name:</span> {order.patient_name}</p>
                {order.patient_phone && <p><span className="font-medium">Phone:</span> {order.patient_phone}</p>}
                {order.patient_address && <p><span className="font-medium">Address:</span> {order.patient_address}</p>}
                {(order.patient_ward || order.patient_district || order.patient_province) && (
                  <p><span className="font-medium">Location:</span> {[
                    order.patient_ward ? `Ward ${order.patient_ward}` : null,
                    order.patient_district,
                    order.patient_province
                  ].filter(Boolean).join(', ')}</p>
                )}
              </div>
            </div>
            
            <div>
              <h3 className="font-semibold mb-2">Order Information</h3>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium">Date:</span> {format(new Date(order.created_at), 'PPP')}</p>
                <p><span className="font-medium">Status:</span> <Badge>{order.status}</Badge></p>
                {order.discount_type !== 'general' && (
                  <p><span className="font-medium">Discount:</span> {discountLabels[order.discount_type]} ({order.discount_percentage}%)</p>
                )}
              </div>
            </div>
          </div>

          {/* ID Card Image */}
          {order.patient_id_image_url && (
            <div>
              <h3 className="font-semibold mb-2">ID Card</h3>
              <img
                src={order.patient_id_image_url}
                alt="Patient ID"
                className="w-80 h-52 object-cover border-2 border-border rounded-lg"
              />
            </div>
          )}

          {/* Tests Ordered */}
          <div>
            <h3 className="font-semibold mb-2">Tests Ordered ({orderItems.length})</h3>
            <div className="space-y-2">
              {orderItems.map((item, index) => (
                <div key={item.id} className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                  <div>
                    <span className="text-sm text-muted-foreground">{index + 1}. </span>
                    <span className="font-medium">{item.test_name}</span>
                  </div>
                  <span className="font-medium">Rs. {item.rate.toLocaleString()}/-</span>
                </div>
              ))}
            </div>
          </div>

          {/* Price Summary */}
          <div className="border-t pt-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>Rs. {order.subtotal.toLocaleString()}/-</span>
              </div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount ({order.discount_percentage}%):</span>
                  <span>- Rs. {order.discount_amount.toLocaleString()}/-</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>Total:</span>
                <span className="text-primary">Rs. {order.total.toLocaleString()}/-</span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { isAdmin, loading, user, profile } = useAuth();
  const { toast } = useToast();
  const { data: tests = [], isLoading: testsLoading } = useAllLabTests();
  const { data: orders = [], isLoading: ordersLoading } = useAllOrders();
  const { data: packages = [] } = useAllPackages();
  const deleteTest = useDeleteLabTest();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [testFormOpen, setTestFormOpen] = useState(false);
  const [editingTest, setEditingTest] = useState<LabTest | null>(null);
  const [deleteTestId, setDeleteTestId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [selectedTests, setSelectedTests] = useState<string[]>([]);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [testsPerPage] = useState(10);
  const [clearAllOpen, setClearAllOpen] = useState(false);

  const stats = useMemo(() => {
    const activeTests = tests.filter((t) => t.is_active).length;
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const totalPackages = packages.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    
    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();
    const monthlyOrders = orders.filter(order => {
      const orderDate = new Date(order.created_at);
      return orderDate.getMonth() === thisMonth && orderDate.getFullYear() === thisYear;
    });
    const monthlyRevenue = monthlyOrders.reduce((sum, order) => sum + order.total, 0);

    return { 
      activeTests, 
      totalOrders, 
      totalRevenue, 
      totalPackages,
      avgOrderValue,
      monthlyOrders: monthlyOrders.length,
      monthlyRevenue
    };
  }, [tests, orders, packages]);

  const categories = useMemo(() => {
    return Array.from(new Set(tests.map(t => t.category))).sort();
  }, [tests]);

  const filteredTests = useMemo(() => {
    let filtered = tests;
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.test_name.toLowerCase().includes(query) ||
          t.category.toLowerCase().includes(query)
      );
    }
    
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(t => t.category === selectedCategory);
    }
    
    return filtered;
  }, [tests, searchQuery, selectedCategory]);

  const paginatedTests = useMemo(() => {
    const startIndex = (currentPage - 1) * testsPerPage;
    const endIndex = startIndex + testsPerPage;
    return filteredTests.slice(startIndex, endIndex);
  }, [filteredTests, currentPage, testsPerPage]);

  const totalPages = Math.ceil(filteredTests.length / testsPerPage);

  // Show loading while checking auth
  if (loading || (user && !profile)) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect if not admin
  if (!loading && !isAdmin) {
    navigate('/', { replace: true });
    return null;
  }

  const handleDeleteTest = async () => {
    if (!deleteTestId) return;
    try {
      await deleteTest.mutateAsync(deleteTestId);
      toast({ title: 'Test deleted successfully' });
    } catch {
      toast({ title: 'Failed to delete test', variant: 'destructive' });
    }
    setDeleteTestId(null);
  };

  const handleBulkDelete = async () => {
    try {
      await Promise.all(selectedTests.map(id => deleteTest.mutateAsync(id)));
      toast({ title: `${selectedTests.length} tests deleted successfully` });
      setSelectedTests([]);
      setCurrentPage(1); // Reset to first page after deletion
    } catch {
      toast({ title: 'Failed to delete some tests', variant: 'destructive' });
    }
    setBulkDeleteOpen(false);
  };

  const handleClearAll = async () => {
    try {
      await Promise.all(tests.map(test => deleteTest.mutateAsync(test.id)));
      toast({ title: `All ${tests.length} tests deleted successfully` });
      setSelectedTests([]);
      setCurrentPage(1);
    } catch {
      toast({ title: 'Failed to delete all tests', variant: 'destructive' });
    }
    setClearAllOpen(false);
  };

  const handleRemoveDuplicates = async () => {
    const duplicates = new Map();
    const duplicateIds: string[] = [];
    
    tests.forEach(test => {
      const key = `${test.test_name.toLowerCase()}-${test.category.toLowerCase()}`;
      if (duplicates.has(key)) {
        duplicateIds.push(test.id);
      } else {
        duplicates.set(key, test);
      }
    });
    
    if (duplicateIds.length === 0) {
      toast({ title: 'No duplicate tests found' });
      return;
    }
    
    try {
      await Promise.all(duplicateIds.map(id => deleteTest.mutateAsync(id)));
      toast({ title: `${duplicateIds.length} duplicate tests removed successfully` });
      setSelectedTests([]);
      setCurrentPage(1);
    } catch {
      toast({ title: 'Failed to remove some duplicates', variant: 'destructive' });
    }
  };

  const toggleTestSelection = (testId: string) => {
    setSelectedTests(prev => 
      prev.includes(testId) 
        ? prev.filter(id => id !== testId)
        : [...prev, testId]
    );
  };

  const toggleAllTests = () => {
    if (selectedTests.length === paginatedTests.length && paginatedTests.length > 0) {
      setSelectedTests([]);
    } else {
      setSelectedTests(paginatedTests.map(t => t.id));
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold mb-2">Test Management</h1>
            <p className="text-muted-foreground">Manage tests, packages, and orders</p>
          </div>
          
          <div className="flex gap-2">
            <Button asChild>
              <Link to="/admin/packages">
                <Package className="mr-2 h-4 w-4" />
                Manage Packages
              </Link>
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            title="Active Tests"
            value={stats.activeTests}
            icon={FlaskConical}
            variant="primary"
          />
          <StatCard 
            title="Total Revenue" 
            value={`Rs. ${stats.totalRevenue.toLocaleString()}`} 
            icon={DollarSign}
            subtitle="All time"
          />
          <StatCard
            title="This Month"
            value={`Rs. ${stats.monthlyRevenue.toLocaleString()}`}
            icon={TrendingUp}
            subtitle={`${stats.monthlyOrders} orders`}
          />
          <StatCard
            title="Avg Order Value"
            value={`Rs. ${Math.round(stats.avgOrderValue).toLocaleString()}`}
            icon={BarChart3}
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="tests" className="space-y-6">
          <TabsList>
            <TabsTrigger value="tests">Tests</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="import">Import</TabsTrigger>
          </TabsList>

          {/* Tests Tab */}
          <TabsContent value="tests">
            <Card className="border-border/50 shadow-card">
              <CardHeader className="flex flex-row items-center justify-between gap-4">
                <div className="flex gap-4 flex-1">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search tests..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="pl-10"
                    />
                  </div>
                  <Select value={selectedCategory} onValueChange={(value) => {
                    setSelectedCategory(value);
                    setCurrentPage(1);
                  }}>
                    <SelectTrigger className="w-48">
                      <Filter className="mr-2 h-4 w-4" />
                      <SelectValue placeholder="Filter by category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories.map(category => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2">
                  {tests.length > 0 && (
                    <>
                      <Button
                        variant="outline"
                        onClick={handleRemoveDuplicates}
                        className="text-orange-600 hover:text-orange-600"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Remove Duplicates
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setClearAllOpen(true)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Clear All ({tests.length})
                      </Button>
                    </>
                  )}
                  {selectedTests.length > 0 && (
                    <Button
                      variant="destructive"
                      onClick={() => setBulkDeleteOpen(true)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete {selectedTests.length} Selected
                    </Button>
                  )}
                  <Button
                    onClick={() => {
                      setEditingTest(null);
                      setTestFormOpen(true);
                    }}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Test
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {testsLoading ? (
                  <div className="h-64 flex items-center justify-center">
                    <p className="text-muted-foreground">Loading...</p>
                  </div>
                ) : (
                  <div className="rounded-lg border border-border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-12">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={toggleAllTests}
                              className="h-8 w-8 p-0"
                            >
                              {selectedTests.length === paginatedTests.length && paginatedTests.length > 0 ? (
                                <CheckSquare className="h-4 w-4" />
                              ) : (
                                <Square className="h-4 w-4" />
                              )}
                            </Button>
                          </TableHead>
                          <TableHead>Test Name</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Sample</TableHead>
                          <TableHead className="text-right">Rate</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {paginatedTests.map((test) => (
                          <TableRow key={test.id}>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => toggleTestSelection(test.id)}
                                className="h-8 w-8 p-0"
                              >
                                {selectedTests.includes(test.id) ? (
                                  <CheckSquare className="h-4 w-4 text-primary" />
                                ) : (
                                  <Square className="h-4 w-4" />
                                )}
                              </Button>
                            </TableCell>
                            <TableCell className="font-medium max-w-xs truncate">
                              {test.test_name}
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary">{test.category}</Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {test.sample_type || '-'}
                            </TableCell>
                            <TableCell className="text-right font-medium">
                              Rs. {test.rate}/-
                            </TableCell>
                            <TableCell>
                              <Badge variant={test.is_active ? 'default' : 'outline'}>
                                {test.is_active ? 'Active' : 'Inactive'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setEditingTest(test);
                                  setTestFormOpen(true);
                                }}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeleteTestId(test.id)}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
                
                {/* Pagination Controls */}
                {!testsLoading && filteredTests.length > testsPerPage && (
                  <div className="flex items-center justify-between px-4 py-3 border-t">
                    <div className="text-sm text-muted-foreground">
                      Showing {((currentPage - 1) * testsPerPage) + 1} to {Math.min(currentPage * testsPerPage, filteredTests.length)} of {filteredTests.length} tests
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Previous
                      </Button>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                          .filter(page => 
                            page === 1 || 
                            page === totalPages || 
                            Math.abs(page - currentPage) <= 1
                          )
                          .map((page, index, array) => (
                            <React.Fragment key={page}>
                              {index > 0 && array[index - 1] !== page - 1 && (
                                <span className="px-2 text-muted-foreground">...</span>
                              )}
                              <Button
                                variant={currentPage === page ? "default" : "outline"}
                                size="sm"
                                onClick={() => setCurrentPage(page)}
                                className="w-8 h-8 p-0"
                              >
                                {page}
                              </Button>
                            </React.Fragment>
                          ))
                        }
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                      >
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders">
            <Card className="border-border/50 shadow-card">
              <CardHeader>
                <CardTitle>Recent Orders</CardTitle>
              </CardHeader>
              <CardContent>
                {ordersLoading ? (
                  <div className="h-64 flex items-center justify-center">
                    <p className="text-muted-foreground">Loading...</p>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-12">
                    <Receipt className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                    <p className="text-muted-foreground">No orders yet</p>
                  </div>
                ) : (
                  <div className="rounded-lg border border-border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Order ID</TableHead>
                          <TableHead>Patient</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Discount</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {orders.slice(0, 20).map((order) => (
                          <TableRow 
                            key={order.id} 
                            className="cursor-pointer hover:bg-muted/50"
                            onClick={() => setSelectedOrder(order)}
                          >
                            <TableCell className="font-mono text-xs">
                              {order.id.slice(0, 8)}
                            </TableCell>
                            <TableCell className="font-medium">
                              {order.patient_name}
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {format(new Date(order.created_at), 'PP')}
                            </TableCell>
                            <TableCell>
                              {order.discount_percentage > 0 ? (
                                <Badge variant="secondary">
                                  {order.discount_percentage}% off
                                </Badge>
                              ) : (
                                '-'
                              )}
                            </TableCell>
                            <TableCell className="text-right font-bold text-primary">
                              Rs. {order.total.toLocaleString()}/-
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Import Tab */}
          <TabsContent value="import">
            <CSVImporter />
          </TabsContent>
        </Tabs>

        {/* Test Form Dialog */}
        <TestFormDialog
          open={testFormOpen}
          onOpenChange={setTestFormOpen}
          test={editingTest}
        />

        {/* Clear All Confirmation */}
        <AlertDialog open={clearAllOpen} onOpenChange={setClearAllOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete ALL {tests.length} Tests?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete ALL tests in the system. This is useful for clearing demo data before importing your own tests via CSV.
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleClearAll} className="bg-destructive">
                Delete ALL {tests.length} Tests
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Bulk Delete Confirmation */}
        <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete {selectedTests.length} Tests?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete the selected tests. This action cannot be undone.
                Tests that are part of existing orders will still be preserved in those orders.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleBulkDelete} className="bg-destructive">
                Delete {selectedTests.length} Tests
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Delete Confirmation */}
        <AlertDialog open={!!deleteTestId} onOpenChange={() => setDeleteTestId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Test?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete the test. This action cannot be undone.
                Tests that are part of existing orders will still be preserved in those orders.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteTest} className="bg-destructive">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Order Details Dialog */}
        <OrderDetailsDialog 
          order={selectedOrder}
          open={!!selectedOrder}
          onOpenChange={(open) => !open && setSelectedOrder(null)}
        />
      </div>
    </AdminLayout>
  );
}
