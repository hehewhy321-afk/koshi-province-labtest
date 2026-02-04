import { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, subDays, eachDayOfInterval } from 'date-fns';
import {
  FlaskConical,
  Receipt,
  Wallet,
  TrendingUp,
  ArrowRight,
  CalendarDays,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Users,
} from 'lucide-react';
import { UserLayout } from '@/components/layout/UserLayout';
import { StatCard } from '@/components/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useUserOrders } from '@/hooks/useOrders';
import { guestStorage } from '@/hooks/useGuestOrders';

// Simple chart component for user dashboard
const UserChart = ({ 
  data, 
  type = 'bar', 
  className = '',
  title,
  color = 'primary'
}: { 
  data: Array<{value: number, label: string}>, 
  type?: 'bar' | 'line' | 'pie', 
  className?: string,
  title?: string,
  color?: string
}) => {
  const maxValue = Math.max(...data.map(d => d.value || 0));
  
  return (
    <div className={`${className}`}>
      {title && <h4 className="text-sm font-medium mb-3">{title}</h4>}
      <div className="h-32 bg-gradient-to-br from-muted/30 to-muted/10 rounded-lg p-3 relative overflow-hidden">
        {type === 'bar' && (
          <div className="flex items-end justify-between h-full gap-1">
            {data.slice(-7).map((item, index) => (
              <div key={index} className="flex flex-col items-center flex-1">
                <div 
                  className={`w-full bg-primary rounded-t-sm transition-all duration-500 ease-out`}
                  style={{ 
                    height: `${maxValue > 0 ? (item.value / maxValue) * 100 : 0}%`,
                    minHeight: item.value > 0 ? '4px' : '0px'
                  }}
                />
                <div className="text-xs text-muted-foreground mt-1 text-center">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        )}
        
        {type === 'pie' && (
          <div className="flex items-center justify-center h-full">
            <div className="relative w-20 h-20">
              <div className="w-full h-full rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-lg font-bold text-primary">
                    {data.reduce((sum, item) => sum + (item.value || 0), 0)}
                  </div>
                  <div className="text-xs text-muted-foreground">Total</div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div className="absolute top-2 right-2">
          <Badge variant="secondary" className="text-xs">
            {type.toUpperCase()}
          </Badge>
        </div>
      </div>
    </div>
  );
};

export default function UserDashboard() {
  const navigate = useNavigate();
  const { profile, user } = useAuth();
  const { itemCount } = useCart();
  const { data: orders = [], isLoading } = useUserOrders();
  
  const [guestOrders, setGuestOrders] = useState<any[]>([]);

  // Load guest orders if not authenticated
  useEffect(() => {
    if (!user) {
      setGuestOrders(guestStorage.getOrders());
    }
  }, [user]);

  // Get orders based on user status
  const allOrders = user ? orders : guestOrders;
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Get all order items for analytics
  const allOrderItems = useMemo(() => {
    const items: any[] = [];
    allOrders.forEach(order => {
      if (order.items) {
        // Guest orders have items directly
        items.push(...order.items);
      } else {
        // Database orders need to be fetched (mock for now)
        const mockItems = [
          { test_name: 'Blood Test', category: 'Hematology' },
          { test_name: 'Urine Test', category: 'Clinical Pathology' },
          { test_name: 'X-Ray', category: 'Radiology' },
        ];
        items.push(...mockItems);
      }
    });
    return items;
  }, [allOrders]);

  const analytics = useMemo(() => {
    const totalOrders = allOrders.length;
    const totalSpent = allOrders.reduce((sum, order) => sum + order.total, 0);
    const totalSaved = allOrders.reduce((sum, order) => sum + (order.discount_amount || 0), 0);
    const avgOrderValue = totalOrders > 0 ? totalSpent / totalOrders : 0;

    // This month stats
    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();
    const monthlyOrders = allOrders.filter(order => {
      const orderDate = new Date(order.created_at);
      return orderDate.getMonth() === thisMonth && orderDate.getFullYear() === thisYear;
    });
    const monthlySpent = monthlyOrders.reduce((sum, order) => sum + order.total, 0);

    // Test category analysis
    const testCategories = allOrderItems.reduce((acc, item) => {
      const category = item.category || 'General';
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Most frequent tests
    const testFrequency = allOrderItems.reduce((acc, item) => {
      acc[item.test_name] = (acc[item.test_name] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const topTests = Object.entries(testFrequency)
      .sort(([,a], [,b]) => (b as number) - (a as number))
      .slice(0, 5)
      .map(([name, count]) => ({ name, count: count as number }));

    // Daily spending over last 7 days
    const last7Days = eachDayOfInterval({
      start: subDays(new Date(), 6),
      end: new Date()
    }).map(date => {
      const dayOrders = allOrders.filter(order => 
        format(new Date(order.created_at), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
      );
      return {
        date: format(date, 'MMM dd'),
        label: format(date, 'dd'),
        value: dayOrders.reduce((sum, o) => sum + o.total, 0),
        orders: dayOrders.length
      };
    });

    return {
      totalOrders,
      totalSpent,
      totalSaved,
      avgOrderValue,
      monthlyOrders: monthlyOrders.length,
      monthlySpent,
      testCategories,
      topTests,
      last7Days,
      totalTests: allOrderItems.length,
    };
  }, [allOrders, allOrderItems]);

  return (
    <UserLayout>
      <div className="space-y-8">
        {/* Welcome */}
        <div>
          <h1 className="text-3xl font-display font-bold mb-2">
            Welcome, {profile?.full_name || user?.email || 'Guest'}! 👋
          </h1>
          <p className="text-muted-foreground">
            {user ? 'Your health analytics and test history overview' : 'Your local test history and analytics (guest mode)'}
          </p>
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
                    Guest Mode - Local Data
                  </h3>
                  <p className="text-sm text-blue-700 dark:text-blue-200">
                    Your order history and analytics are stored locally on this device. 
                    Sign up for an account to sync your data across devices and access additional features.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Orders"
            value={analytics.totalOrders}
            icon={Receipt}
            variant="primary"
          />
          <StatCard
            title="Total Spent"
            value={`Rs. ${analytics.totalSpent.toLocaleString()}`}
            icon={Wallet}
            subtitle="All time"
          />
          <StatCard
            title="Total Saved"
            value={`Rs. ${analytics.totalSaved.toLocaleString()}`}
            icon={TrendingUp}
            subtitle="From discounts"
          />
          <StatCard
            title="This Month"
            value={`Rs. ${analytics.monthlySpent.toLocaleString()}`}
            icon={CalendarDays}
            subtitle={`${analytics.monthlyOrders} orders`}
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Spending Trend */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Spending Trend (Last 7 Days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <UserChart 
                data={analytics.last7Days} 
                type="bar" 
                title="Daily Spending"
              />
              <div className="mt-4 text-sm text-muted-foreground">
                Average: Rs. {Math.round(analytics.avgOrderValue).toLocaleString()}/order
              </div>
            </CardContent>
          </Card>

          {/* Test Categories */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Test Categories
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(analytics.testCategories)
                  .sort(([,a], [,b]) => (b as number) - (a as number))
                  .slice(0, 5)
                  .map(([category, count]) => (
                    <div key={category} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-primary rounded-full"></div>
                        <span className="text-sm font-medium">{category}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Progress 
                          value={((count as number) / analytics.totalTests) * 100} 
                          className="w-16 h-2" 
                        />
                        <span className="text-sm text-muted-foreground w-6 text-right">
                          {count as number}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Additional Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Most Frequent Tests */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Most Frequent Tests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analytics.topTests.map((test, index) => (
                  <div key={test.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs bg-primary/10 text-primary rounded-full w-5 h-5 flex items-center justify-center font-medium">
                        {index + 1}
                      </span>
                      <span className="text-sm font-medium">{test.name}</span>
                    </div>
                    <Badge variant="secondary">{test.count}x</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Health Insights */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Health Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-center p-3 bg-muted/30 rounded-lg">
                  <div className="text-2xl font-bold text-primary">{analytics.totalTests}</div>
                  <div className="text-sm text-muted-foreground">Total Tests Done</div>
                </div>
                
                <div className="text-center p-3 bg-muted/30 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{analytics.monthlyOrders}</div>
                  <div className="text-sm text-muted-foreground">Tests This Month</div>
                </div>
                
                <div className="text-center p-3 bg-muted/30 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">
                    {analytics.totalSaved > 0 ? Math.round((analytics.totalSaved / analytics.totalSpent) * 100) : 0}%
                  </div>
                  <div className="text-sm text-muted-foreground">Money Saved</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FlaskConical className="h-5 w-5" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => navigate('/user/lab-tests')}
                >
                  <FlaskConical className="mr-2 h-4 w-4" />
                  Browse All Tests
                </Button>
                
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => navigate('/user/orders')}
                >
                  <Receipt className="mr-2 h-4 w-4" />
                  View All Orders
                </Button>
                
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => navigate('/user/profiles')}
                >
                  <Users className="mr-2 h-4 w-4" />
                  Manage Patient Profiles
                </Button>
                
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => navigate('/cart')}
                >
                  <Wallet className="mr-2 h-4 w-4" />
                  View Cart ({itemCount})
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Call to Action */}
        {analytics.totalOrders === 0 && (
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="text-center py-8">
              <FlaskConical className="h-12 w-12 mx-auto text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-2">Start Your Health Journey</h3>
              <p className="text-muted-foreground mb-4">
                Book your first lab test and start tracking your health analytics
              </p>
              <Button onClick={() => navigate('/user/lab-tests')}>
                Book Your First Test
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </UserLayout>
  );
}
