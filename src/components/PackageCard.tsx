import { useState } from 'react';
import { Package, Plus, Eye, ShoppingCart } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { usePackageWithTests } from '@/hooks/usePackages';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/hooks/use-toast';
import type { TestPackage } from '@/hooks/usePackages';

interface PackageCardProps {
  package: TestPackage;
}

export function PackageCard({ package: pkg }: PackageCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const { data: packageWithTests } = usePackageWithTests(pkg.id);
  const { addItem } = useCart();
  const { toast } = useToast();

  const handleAddToCart = () => {
    if (packageWithTests?.tests) {
      // Add all tests from the package to cart
      packageWithTests.tests.forEach(test => {
        if (test.test_id && test.test_name && test.test_rate) {
          addItem({
            id: test.test_id,
            test_name: test.test_name,
            rate: test.test_rate,
            category: pkg.category,
            sample_type: '',
            collection: '',
            reporting_time: '',
            is_active: true,
          });
        }
      });
      
      toast({
        title: 'Package added to cart!',
        description: `${packageWithTests.tests.length} tests added from ${pkg.name}`,
      });
    }
  };

  const savings = pkg.original_price - pkg.price;

  return (
    <>
      <Card className="h-full border-border/50 shadow-card hover:shadow-lg transition-all duration-200 group">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-primary/10">
                <Package className="h-4 w-4 text-primary" />
              </div>
              <Badge variant="secondary" className="text-xs">
                {pkg.category}
              </Badge>
            </div>
            {pkg.discount_percentage > 0 && (
              <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                {pkg.discount_percentage}% OFF
              </Badge>
            )}
          </div>
          <CardTitle className="text-lg leading-tight">{pkg.name}</CardTitle>
          <p className="text-sm text-muted-foreground line-clamp-2">
            {pkg.description}
          </p>
        </CardHeader>

        <CardContent className="pt-0">
          <div className="space-y-4">
            {/* Pricing */}
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-primary">
                    Rs. {pkg.price.toLocaleString()}/-
                  </span>
                  {pkg.original_price > pkg.price && (
                    <span className="text-sm text-muted-foreground line-through">
                      Rs. {pkg.original_price.toLocaleString()}/-
                    </span>
                  )}
                </div>
                {savings > 0 && (
                  <p className="text-xs text-green-600">
                    Save Rs. {savings.toLocaleString()}/-
                  </p>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => setShowDetails(true)}
              >
                <Eye className="mr-2 h-4 w-4" />
                View Tests
              </Button>
              <Button
                size="sm"
                className="flex-1"
                onClick={handleAddToCart}
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                Add Package
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Package Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              {pkg.name}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">{pkg.description}</p>
            
            <div>
              <h4 className="font-medium mb-2">Included Tests:</h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {packageWithTests?.tests.map((test, index) => (
                  <div key={test.id} className="flex justify-between items-center text-sm p-2 bg-muted/30 rounded">
                    <span className="flex items-center gap-2">
                      <span className="text-muted-foreground">{index + 1}.</span>
                      {test.test_name}
                    </span>
                    <span className="font-medium">
                      Rs. {test.test_rate?.toLocaleString()}/-
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-muted-foreground">Original Price:</span>
                <span className="line-through text-muted-foreground">
                  Rs. {pkg.original_price.toLocaleString()}/-
                </span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-muted-foreground">Package Price:</span>
                <span className="font-bold text-primary text-lg">
                  Rs. {pkg.price.toLocaleString()}/-
                </span>
              </div>
              {savings > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-green-600">You Save:</span>
                  <span className="font-bold text-green-600">
                    Rs. {savings.toLocaleString()}/-
                  </span>
                </div>
              )}
            </div>

            <Button className="w-full" onClick={handleAddToCart}>
              <Plus className="mr-2 h-4 w-4" />
              Add Package to Cart
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}