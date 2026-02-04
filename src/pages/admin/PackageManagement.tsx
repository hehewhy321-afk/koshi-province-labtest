import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Package, Eye, Search, Filter, Edit2 } from 'lucide-react';
import { Header } from '@/components/Header';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { PackageFormDialog } from '../../components/admin/PackageFormDialog';
import { useAllPackages, useDeletePackage, usePackageWithTests, useUpdatePackage } from '@/hooks/usePackages';
import { useAllLabTests } from '@/hooks/useLabTests';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

export default function PackageManagement() {
  const navigate = useNavigate();
  const { isAdmin, loading, user, profile } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPackages, setSelectedPackages] = useState<string[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingPackage, setEditingPackage] = useState<any>(null);
  const [viewingPackage, setViewingPackage] = useState<string | null>(null);
  const [bulkEditOpen, setBulkEditOpen] = useState(false);
  const [bulkEditName, setBulkEditName] = useState('');

  const { data: packages = [], isLoading } = useAllPackages();
  const { data: tests = [] } = useAllLabTests();
  const { data: packageDetails } = usePackageWithTests(viewingPackage || '');
  const deletePackage = useDeletePackage();
  const updatePackage = useUpdatePackage();
  const { toast } = useToast();

  const categories = Array.from(new Set(packages.map(p => p.category))).sort();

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

  const filteredPackages = packages.filter(pkg => {
    const matchesSearch = pkg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         pkg.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || pkg.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedPackages(filteredPackages.map(p => p.id));
    } else {
      setSelectedPackages([]);
    }
  };

  const handleSelectPackage = (packageId: string, checked: boolean) => {
    if (checked) {
      setSelectedPackages([...selectedPackages, packageId]);
    } else {
      setSelectedPackages(selectedPackages.filter(id => id !== packageId));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedPackages.length === 0) return;
    
    if (confirm(`Are you sure you want to delete ${selectedPackages.length} package(s)?`)) {
      try {
        await Promise.all(selectedPackages.map(id => deletePackage.mutateAsync(id)));
        setSelectedPackages([]);
        toast({
          title: 'Packages deleted',
          description: `${selectedPackages.length} package(s) have been deleted.`,
        });
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to delete some packages.',
          variant: 'destructive',
        });
      }
    }
  };

  const handleBulkEdit = async () => {
    if (selectedPackages.length === 0 || !bulkEditName.trim()) return;
    
    try {
      await Promise.all(selectedPackages.map(id => 
        updatePackage.mutateAsync({ 
          id, 
          name: bulkEditName.trim() 
        })
      ));
      setSelectedPackages([]);
      setBulkEditName('');
      setBulkEditOpen(false);
      toast({
        title: 'Packages updated',
        description: `${selectedPackages.length} package(s) have been renamed.`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update some packages.',
        variant: 'destructive',
      });
    }
  };

  const removeDuplicateNames = async () => {
    const nameCount = new Map<string, string[]>();
    
    // Group packages by name
    packages.forEach(pkg => {
      const name = pkg.name.toLowerCase().trim();
      if (!nameCount.has(name)) {
        nameCount.set(name, []);
      }
      nameCount.get(name)!.push(pkg.id);
    });

    // Find duplicates
    const duplicates: string[] = [];
    nameCount.forEach((ids, name) => {
      if (ids.length > 1) {
        // Keep the first one, mark others for deletion
        duplicates.push(...ids.slice(1));
      }
    });

    if (duplicates.length === 0) {
      toast({
        title: 'No duplicates found',
        description: 'All package names are unique.',
      });
      return;
    }

    if (confirm(`Found ${duplicates.length} duplicate packages. Remove them?`)) {
      try {
        await Promise.all(duplicates.map(id => deletePackage.mutateAsync(id)));
        toast({
          title: 'Duplicates removed',
          description: `${duplicates.length} duplicate package(s) have been removed.`,
        });
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to remove some duplicates.',
          variant: 'destructive',
        });
      }
    }
  };

  const handleDeletePackage = async (packageId: string) => {
    if (confirm('Are you sure you want to delete this package?')) {
      try {
        await deletePackage.mutateAsync(packageId);
        toast({
          title: 'Package deleted',
          description: 'Package has been successfully deleted.',
        });
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to delete package.',
          variant: 'destructive',
        });
      }
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold mb-2">Package Management</h1>
            <p className="text-muted-foreground">Create and manage health test packages</p>
          </div>
          
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create Package
          </Button>
        </div>

        {/* Filters and Search */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search packages..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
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
              
              {selectedPackages.length > 0 && (
                <>
                  <Button variant="outline" onClick={() => setBulkEditOpen(true)}>
                    <Edit2 className="mr-2 h-4 w-4" />
                    Edit Names ({selectedPackages.length})
                  </Button>
                  <Button variant="destructive" onClick={handleBulkDelete}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Selected ({selectedPackages.length})
                  </Button>
                </>
              )}
              
              <Button variant="outline" onClick={removeDuplicateNames}>
                <Package className="mr-2 h-4 w-4" />
                Remove Duplicates
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Packages Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Packages ({filteredPackages.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Loading packages...</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={selectedPackages.length === filteredPackages.length && filteredPackages.length > 0}
                        onCheckedChange={handleSelectAll}
                      />
                    </TableHead>
                    <TableHead>Package Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Discount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPackages.map((pkg) => (
                    <TableRow key={pkg.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedPackages.includes(pkg.id)}
                          onCheckedChange={(checked) => handleSelectPackage(pkg.id, checked as boolean)}
                        />
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{pkg.name}</p>
                          <p className="text-sm text-muted-foreground line-clamp-1">
                            {pkg.description}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{pkg.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">Rs. {pkg.price.toLocaleString()}/-</p>
                          {pkg.original_price > pkg.price && (
                            <p className="text-sm text-muted-foreground line-through">
                              Rs. {pkg.original_price.toLocaleString()}/-
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {pkg.discount_percentage > 0 ? (
                          <Badge className="bg-green-100 text-green-800">
                            {pkg.discount_percentage}% OFF
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">No discount</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={pkg.is_active ? "default" : "secondary"}>
                          {pkg.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setViewingPackage(pkg.id)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingPackage(pkg)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeletePackage(pkg.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Package Details Dialog */}
        <Dialog open={!!viewingPackage} onOpenChange={() => setViewingPackage(null)}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Package Details</DialogTitle>
            </DialogHeader>
            
            {packageDetails && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg">{packageDetails.name}</h3>
                  <p className="text-muted-foreground">{packageDetails.description}</p>
                  <Badge variant="secondary" className="mt-2">{packageDetails.category}</Badge>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Original Price</p>
                    <p className="font-semibold">Rs. {packageDetails.original_price.toLocaleString()}/-</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Package Price</p>
                    <p className="font-semibold text-primary">Rs. {packageDetails.price.toLocaleString()}/-</p>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">Included Tests ({packageDetails.tests.length})</h4>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {packageDetails.tests.map((test, index) => (
                      <div key={test.id} className="flex justify-between items-center p-2 bg-muted/30 rounded">
                        <span className="text-sm">{index + 1}. {test.test_name}</span>
                        <span className="text-sm font-medium">Rs. {test.test_rate?.toLocaleString()}/-</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="pt-4 border-t">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Total Savings:</span>
                    <span className="font-bold text-green-600">
                      Rs. {(packageDetails.original_price - packageDetails.price).toLocaleString()}/-
                    </span>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Bulk Edit Dialog */}
        <Dialog open={bulkEditOpen} onOpenChange={setBulkEditOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Bulk Edit Package Names</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                This will rename {selectedPackages.length} selected package(s) to the same name.
              </p>
              
              <div>
                <label className="text-sm font-medium">New Package Name</label>
                <Input
                  value={bulkEditName}
                  onChange={(e) => setBulkEditName(e.target.value)}
                  placeholder="Enter new package name"
                  className="mt-1"
                />
              </div>
              
              <div className="flex gap-2">
                <Button 
                  onClick={handleBulkEdit}
                  disabled={!bulkEditName.trim()}
                  className="flex-1"
                >
                  <Edit2 className="mr-2 h-4 w-4" />
                  Update {selectedPackages.length} Package(s)
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setBulkEditOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Create/Edit Package Dialog */}
        <PackageFormDialog
          open={showCreateDialog || !!editingPackage}
          onOpenChange={(open: boolean) => {
            if (!open) {
              setShowCreateDialog(false);
              setEditingPackage(null);
            }
          }}
          package={editingPackage}
          tests={tests}
        />
      </div>
    </AdminLayout>
  );
}