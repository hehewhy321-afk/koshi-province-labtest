import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import {
  Receipt,
  Search,
  Calendar,
  Download,
  Eye,
  ChevronDown,
  Users,
} from 'lucide-react';
import { UserLayout } from '@/components/layout/UserLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useAuth } from '@/contexts/AuthContext';
import { useUserOrders, useOrderItems } from '@/hooks/useOrders';
import { guestStorage } from '@/hooks/useGuestOrders';
import { downloadOrderPDF } from '@/lib/pdfGenerator';
import { useToast } from '@/hooks/use-toast';

function OrderDetailsDialog({ order, open, onOpenChange }: { order: any; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { user } = useAuth();
  const { data: orderItems = [] } = useOrderItems(order?.id || '');
  const { toast } = useToast();

  if (!order) return null;

  // For guest orders, items are stored directly in the order
  const items = user ? orderItems : (order.items || []);

  const handleDownloadPDF = async () => {
    try {
      await downloadOrderPDF(order, items);
      toast({ title: 'PDF download started' });
    } catch (error) {
      toast({ title: 'Failed to generate PDF', variant: 'destructive' });
    }
  };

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
          <DialogTitle className="flex items-center justify-between">
            Order Details - {order.id.slice(0, 8).toUpperCase()}
            <Button onClick={handleDownloadPDF} size="sm">
              <Download className="mr-2 h-4 w-4" />
              Download PDF
            </Button>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Order Information */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="font-semibold mb-2">Order Information</h3>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium">Date:</span> {format(new Date(order.created_at), 'PPP')}</p>
                {order.discount_type !== 'general' && (
                  <p><span className="font-medium">Discount:</span> {discountLabels[order.discount_type]} ({order.discount_percentage}%)</p>
                )}
              </div>
            </div>
            
            <div>
              <h3 className="font-semibold mb-2">Patient Information</h3>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium">Name:</span> {order.patient_name}</p>
                {order.patient_phone && <p><span className="font-medium">Phone:</span> {order.patient_phone}</p>}
                {order.patient_address && <p><span className="font-medium">Address:</span> {order.patient_address}</p>}
              </div>
            </div>
          </div>

          {/* ID Card Image */}
          {order.patient_id_image_url && (
            <div>
              <h3 className="font-semibold mb-2">Patient ID Card</h3>
              <div className="flex justify-center">
                <img
                  src={order.patient_id_image_url}
                  alt="Patient ID"
                  className="w-80 h-52 object-cover border-2 border-border rounded-lg"
                />
              </div>
            </div>
          )}

          {/* Tests Ordered */}
          <div>
            <h3 className="font-semibold mb-2">Tests Ordered ({items.length})</h3>
            <div className="space-y-2">
              {items.map((item, index) => (
                <div key={item.id || index} className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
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

export default function UserOrders() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { data: orders = [], isLoading: ordersLoading } = useUserOrders();
  const { toast } = useToast();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [expandedOrders, setExpandedOrders] = useState<string[]>([]);
  const [guestOrders, setGuestOrders] = useState<any[]>([]);

  // Load guest orders if not authenticated
  useEffect(() => {
    if (!user) {
      setGuestOrders(guestStorage.getOrders());
    }
  }, [user]);

  // Get orders based on user status
  const allOrders = user ? orders : guestOrders;

  // Filter orders
  const filteredOrders = useMemo(() => {
    return allOrders.filter(order => {
      const matchesSearch = 
        order.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.id.toLowerCase().includes(searchQuery.toLowerCase());
      
      let matchesDate = true;
      if (dateFilter !== 'all') {
        const orderDate = new Date(order.created_at);
        const now = new Date();
        
        switch (dateFilter) {
          case 'today':
            matchesDate = orderDate.toDateString() === now.toDateString();
            break;
          case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            matchesDate = orderDate >= weekAgo;
            break;
          case 'month':
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            matchesDate = orderDate >= monthAgo;
            break;
        }
      }
      
      return matchesSearch && matchesDate;
    });
  }, [allOrders, searchQuery, dateFilter]);

  // Statistics - remove unused stats
  // const stats = useMemo(() => {
  //   const totalOrders = allOrders.length;
  //   const totalSpent = allOrders.reduce((sum, o) => sum + o.total, 0);
  //   const thisMonth = allOrders.filter(o => {
  //     const orderDate = new Date(o.created_at);
  //     const now = new Date();
  //     return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
  //   }).length;
  //   const totalSaved = allOrders.reduce((sum, o) => sum + (o.discount_amount || 0), 0);
    
  //   return { totalOrders, totalSpent, thisMonth, totalSaved };
  // }, [allOrders]);

  const toggleOrderExpansion = (orderId: string) => {
    setExpandedOrders(prev => 
      prev.includes(orderId) 
        ? prev.filter(id => id !== orderId)
        : [...prev, orderId]
    );
  };

  const handleDownloadPDF = async (order: any) => {
    try {
      // We need to get order items for PDF generation
      // For now, we'll use the order details dialog approach
      setSelectedOrder(order);
    } catch (error) {
      toast({ title: 'Failed to generate PDF', variant: 'destructive' });
    }
  };

  if (loading) {
    return (
      <UserLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      </UserLayout>
    );
  }

  return (
    <UserLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold mb-2">My Orders</h1>
            <p className="text-muted-foreground">
              {user ? 'View and manage your lab test orders' : 'View your local order history (guest mode)'}
            </p>
          </div>
        </div>

        {/* Guest Mode Info */}
        {!user && (
          <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <Users className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                    Guest Mode - Local Orders
                  </h3>
                  <p className="text-sm text-blue-700 dark:text-blue-200">
                    Your order history is stored locally on this device. Orders won't be synced across devices. 
                    Sign up for an account to save orders in the cloud and access them anywhere.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats Cards */}
        {/* <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Orders</p>
                  <p className="text-2xl font-bold">{stats.totalOrders}</p>
                </div>
                <Receipt className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">This Month</p>
                  <p className="text-2xl font-bold text-green-600">{stats.thisMonth}</p>
                </div>
                <Calendar className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Spent</p>
                  <p className="text-2xl font-bold text-purple-600">Rs. {stats.totalSpent.toLocaleString()}</p>
                </div>
                <Package className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Saved</p>
                  <p className="text-2xl font-bold text-orange-600">Rs. {stats.totalSaved.toLocaleString()}</p>
                </div>
                <Clock className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </div> */}

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search orders by patient name or order ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-48">
                  <Calendar className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Filter by date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">Last 7 Days</SelectItem>
                  <SelectItem value="month">Last 30 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Orders List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5" />
              Orders ({filteredOrders.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(user ? ordersLoading : false) ? (
              <div className="text-center py-8">
                <div className="text-muted-foreground">Loading orders...</div>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="text-center py-12">
                <Receipt className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">
                  {allOrders.length === 0 ? 'No orders yet' : 'No orders match your filters'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <Collapsible
                    key={order.id}
                    open={expandedOrders.includes(order.id)}
                    onOpenChange={() => toggleOrderExpansion(order.id)}
                  >
                    <div className="border border-border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                      <CollapsibleTrigger asChild>
                        <div className="flex items-center justify-between cursor-pointer">
                          <div className="flex items-center gap-4">
                            <div>
                              <p className="font-medium">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                              <p className="text-sm text-muted-foreground">
                                {format(new Date(order.created_at), 'PPP')}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-primary">
                              Rs. {order.total.toLocaleString()}/-
                            </span>
                            <ChevronDown className={`h-4 w-4 transition-transform ${
                              expandedOrders.includes(order.id) ? 'rotate-180' : ''
                            }`} />
                          </div>
                        </div>
                      </CollapsibleTrigger>
                      
                      <CollapsibleContent className="mt-4 pt-4 border-t border-border">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <h4 className="font-medium mb-2">Patient Details</h4>
                            <div className="text-sm space-y-1">
                              <p><span className="font-medium">Name:</span> {order.patient_name}</p>
                              {order.patient_phone && (
                                <p><span className="font-medium">Phone:</span> {order.patient_phone}</p>
                              )}
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="font-medium mb-2">Order Summary</h4>
                            <div className="text-sm space-y-1">
                              <p><span className="font-medium">Subtotal:</span> Rs. {order.subtotal.toLocaleString()}/-</p>
                              {order.discount_amount > 0 && (
                                <p className="text-green-600">
                                  <span className="font-medium">Discount:</span> - Rs. {order.discount_amount.toLocaleString()}/-
                                </p>
                              )}
                              <p className="font-bold">
                                <span className="font-medium">Total:</span> Rs. {order.total.toLocaleString()}/-
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedOrder(order)}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDownloadPDF(order)}
                          >
                            <Download className="mr-2 h-4 w-4" />
                            Download PDF
                          </Button>
                        </div>
                      </CollapsibleContent>
                    </div>
                  </Collapsible>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Order Details Dialog */}
      <OrderDetailsDialog 
        order={selectedOrder}
        open={!!selectedOrder}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      />
    </UserLayout>
  );
}