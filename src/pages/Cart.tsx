import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, ArrowLeft, Download } from 'lucide-react';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/contexts/CartContext';
import { CheckoutDialog } from '@/components/CheckoutDialog';
import { downloadOrderPDF } from '@/lib/pdfGenerator';
import { useToast } from '@/hooks/use-toast';

export default function Cart() {
  const navigate = useNavigate();
  const { items, removeItem, clearCart, getSubtotal } = useCart();
  const { toast } = useToast();
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const subtotal = getSubtotal();

  const handleCheckoutSuccess = async (order: any) => {
    try {
      // Auto-download PDF after successful order
      await downloadOrderPDF(order, order.items);
      toast({
        title: 'Order created successfully!',
        description: 'Your order receipt is being downloaded.',
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast({
        title: 'Order created successfully!',
        description: 'Order created but PDF download failed. You can download it from your dashboard.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate('/tests')}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Continue Shopping
        </Button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-display font-bold flex items-center gap-2">
                <ShoppingCart className="h-6 w-6" />
                Your Cart
                <span className="text-muted-foreground font-normal">({items.length} tests)</span>
              </h1>
              {items.length > 0 && (
                <Button variant="ghost" size="sm" onClick={clearCart}>
                  Clear All
                </Button>
              )}
            </div>

            {items.length === 0 ? (
              <Card className="border-border/50">
                <CardContent className="p-12 text-center">
                  <ShoppingCart className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Your cart is empty</h3>
                  <p className="text-muted-foreground mb-6">
                    Add some lab tests to get started
                  </p>
                  <Button onClick={() => navigate('/tests')}>Browse Tests</Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <Card
                    key={item.id}
                    className="border-border/50 shadow-card hover:shadow-card-hover transition-all"
                  >
                    <CardContent className="p-4 flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
                          {item.category}
                        </span>
                        <h3 className="font-medium mt-1 truncate">{item.test_name}</h3>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          {item.sample_type && <span>{item.sample_type}</span>}
                          {item.reporting_time && <span>• {item.reporting_time}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-bold text-primary whitespace-nowrap">
                          Rs. {item.rate.toLocaleString()}/-
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeItem(item.id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Order Summary */}
          {items.length > 0 && (
            <div className="lg:sticky lg:top-24 h-fit">
              <Card className="border-border/50 shadow-card">
                <CardContent className="p-6 space-y-4">
                  <h2 className="text-lg font-semibold">Order Summary</h2>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tests ({items.length})</span>
                      <span>Rs. {subtotal.toLocaleString()}/-</span>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-between font-bold text-lg">
                    <span>Subtotal</span>
                    <span className="text-primary">Rs. {subtotal.toLocaleString()}/-</span>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    Discounts will be applied at checkout
                  </p>

                  <Button
                    className="w-full"
                    size="lg"
                    onClick={() => setCheckoutOpen(true)}
                  >
                    <Download className="mr-2 h-5 w-5" />
                    Proceed to Checkout
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>

      <CheckoutDialog
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        onSuccess={handleCheckoutSuccess}
      />
    </div>
  );
}
