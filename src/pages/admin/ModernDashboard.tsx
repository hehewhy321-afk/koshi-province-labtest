import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import {
  BarChart3,
  TrendingUp,
  Users,
  FlaskConical,
  Package,
  DollarSign,
  Calendar,
  Plus,
  Activity,
  Clock,
  CheckCircle,
  LineChart,
  Download,
  Upload,
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { useAllLabTests } from '@/hooks/useLabTests';
import { useAllOrders } from '@/hooks/useOrders';
import { useAllPackages } from '@/hooks/usePackages';

// Simple chart component
const SimpleChart = ({ data, type = 'line', className = '' }: { data: any[], type?: 'line' | 'bar' | 'pie', className?: string }) => (
  <div className={`h-32 bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg flex items-center justify-center ${className}`}>
    <div className="text-center">
      <div className="text-2xl font-bold text-primary">{data.length > 0 ? data[data.length - 1]?.value || '0' : '0'}</div>
      <div className="text-xs text-muted-foreground">{type} chart</div>
    </div>
  </div>
);

export default function ModernDashboard() {
  const navigate = useNavigate();
  const { isAdmin, loading, user, profile } = useAuth();
  const { data: tests = [] } = useAllLabTests();
  const { data: orders = [] } = useAllOrders();
  const { data: packages = [] } = useAllPackages();
  
  const [selectedPeriod, setSelectedPeriod] = useState('7d');

  // Calculate statistics using real data
  const stats = useMemo(() => {
    const now = new Date();
    const startDate = selectedPeriod === '7d' ? subDays(now, 7) : 
                     selectedPeriod === '30d' ? subDays(now, 30) : 
                     startOfMonth(now);
    
    const periodOrders = orders.filter(order => 
      new Date(order.created_at) >= startDate
    );
    
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const periodRevenue = periodOrders.reduce((sum, o) => sum + o.total, 0);
    const avgOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;
    
    const completedOrders = orders.filter(o => o.status === 'completed').length;
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    
    return {
      totalTests: tests.length,
      activeTests: tests.filter(t => t.is_active).length,
      totalOrders: orders.length,
      periodOrders: periodOrders.length,
      totalRevenue,
      periodRevenue,
      avgOrderValue,
      totalPackages: packages.length,
      completedOrders,
      pendingOrders,
      growthRate: periodOrders.length > 0 ? ((periodOrders.length / orders.length) * 100) : 0,
    };
  }, [tests, orders, packages, selectedPeriod]);

  // Recent activity using real data
  const recentActivity = useMemo(() => {
    return orders
      .slice(0, 5)
      .map(order => ({
        id: order.id,
        type: 'order',
        title: `New order from ${order.patient_name}`,
        time: format(new Date(order.created_at), 'MMM dd, HH:mm'),
        status: order.status,
        amount: order.total,
      }));
  }, [orders]);

  // Chart data using real orders
  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      const dayOrders = orders.filter(order => 
        format(new Date(order.created_at), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
      );
      return {
        date: format(date, 'MMM dd'),
        orders: dayOrders.length,
        revenue: dayOrders.reduce((sum, o) => sum + o.total, 0),
      };
    });
    return last7Days;
  }, [orders]);

  if (loading || (user && !profile)) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (!loading && !isAdmin) {
    navigate('/', { replace: true });
    return null;
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-3xl font-bold mb-2">
                Welcome back, {profile?.full_name || 'Admin'}! 👋
              </h2>
              <p className="text-muted-foreground">
                Here's what's happening with your lab today.
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="month">This month</SelectItem>
                </SelectContent>
              </Select>
              
              <Button onClick={() => navigate('/admin')}>
                <Plus className="mr-2 h-4 w-4" />
                Add Test
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-blue-200 dark:border-blue-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Total Revenue</p>
                  <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                    Rs. {stats.totalRevenue.toLocaleString()}
                  </p>
                  <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                    +{stats.growthRate.toFixed(1)}% from last period
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 border-green-200 dark:border-green-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-600 dark:text-green-400">Total Orders</p>
                  <p className="text-2xl font-bold text-green-900 dark:text-green-100">
                    {stats.totalOrders}
                  </p>
                  <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                    {stats.periodOrders} this period
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                  <BarChart3 className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 border-purple-200 dark:border-purple-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-600 dark:text-purple-400">Active Tests</p>
                  <p className="text-2xl font-bold text-purple-900 dark:text-purple-100">
                    {stats.activeTests}
                  </p>
                  <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">
                    of {stats.totalTests} total
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center">
                  <FlaskConical className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 border-orange-200 dark:border-orange-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-600 dark:text-orange-400">Avg Order Value</p>
                  <p className="text-2xl font-bold text-orange-900 dark:text-orange-100">
                    Rs. {Math.round(stats.avgOrderValue).toLocaleString()}
                  </p>
                  <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                    {stats.totalPackages} packages available
                  </p>
                </div>
                <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Revenue Chart */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LineChart className="h-5 w-5" />
                Revenue Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <SimpleChart data={chartData} type="line" className="h-64" />
              <div className="grid grid-cols-7 gap-2 mt-4">
                {chartData.map((day, index) => (
                  <div key={index} className="text-center">
                    <div className="text-xs text-muted-foreground">{day.date}</div>
                    <div className="text-sm font-medium">{day.orders}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Quick Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Order Completion</span>
                  <span>{Math.round((stats.completedOrders / stats.totalOrders) * 100)}%</span>
                </div>
                <Progress value={(stats.completedOrders / stats.totalOrders) * 100} className="h-2" />
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Test Utilization</span>
                  <span>{Math.round((stats.activeTests / stats.totalTests) * 100)}%</span>
                </div>
                <Progress value={(stats.activeTests / stats.totalTests) * 100} className="h-2" />
              </div>
              
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{stats.completedOrders}</div>
                  <div className="text-xs text-muted-foreground">Completed</div>
                </div>
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{stats.pendingOrders}</div>
                  <div className="text-xs text-muted-foreground">Pending</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity & Management */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{activity.title}</p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                    <Badge variant={activity.status === 'completed' ? 'default' : 'secondary'}>
                      Rs. {activity.amount.toLocaleString()}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <Button 
                  variant="outline" 
                  className="h-20 flex-col gap-2"
                  onClick={() => navigate('/admin')}
                >
                  <FlaskConical className="h-6 w-6" />
                  <span className="text-xs">Manage Tests</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-20 flex-col gap-2"
                  onClick={() => navigate('/admin/packages')}
                >
                  <Package className="h-6 w-6" />
                  <span className="text-xs">Manage Packages</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-20 flex-col gap-2"
                  onClick={() => navigate('/admin/users')}
                >
                  <Users className="h-6 w-6" />
                  <span className="text-xs">User Management</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-20 flex-col gap-2"
                  onClick={() => navigate('/admin/analytics')}
                >
                  <BarChart3 className="h-6 w-6" />
                  <span className="text-xs">Analytics</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-20 flex-col gap-2"
                >
                  <Upload className="h-6 w-6" />
                  <span className="text-xs">Import Data</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-20 flex-col gap-2"
                >
                  <Download className="h-6 w-6" />
                  <span className="text-xs">Export Reports</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}