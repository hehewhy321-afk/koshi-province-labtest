import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, subDays, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  FlaskConical,
  Package,
  Calendar,
  Download,
  Filter,
  RefreshCw,
  PieChart,
  LineChart,
  Activity,
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/contexts/AuthContext';
import { useAllLabTests } from '@/hooks/useLabTests';
import { useAllOrders } from '@/hooks/useOrders';
import { useAllPackages } from '@/hooks/usePackages';

// Mock chart component with better styling
const AnalyticsChart = ({ 
  data, 
  type = 'line', 
  className = '',
  title,
  color = 'primary'
}: { 
  data: any[], 
  type?: 'line' | 'bar' | 'pie', 
  className?: string,
  title?: string,
  color?: string
}) => {
  const maxValue = Math.max(...data.map(d => d.value || 0));
  
  return (
    <div className={`${className}`}>
      {title && <h4 className="text-sm font-medium mb-3">{title}</h4>}
      <div className="h-48 bg-gradient-to-br from-muted/30 to-muted/10 rounded-lg p-4 relative overflow-hidden">
        {type === 'bar' && (
          <div className="flex items-end justify-between h-full gap-2">
            {data.slice(-7).map((item, index) => (
              <div key={index} className="flex flex-col items-center flex-1">
                <div 
                  className={`w-full bg-${color} rounded-t-sm transition-all duration-500 ease-out`}
                  style={{ 
                    height: `${maxValue > 0 ? (item.value / maxValue) * 100 : 0}%`,
                    minHeight: item.value > 0 ? '4px' : '0px'
                  }}
                />
                <div className="text-xs text-muted-foreground mt-2 text-center">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        )}
        
        {type === 'line' && (
          <div className="relative h-full">
            <svg className="w-full h-full" viewBox="0 0 300 150">
              <defs>
                <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
                </linearGradient>
              </defs>
              {data.length > 1 && (
                <>
                  <path
                    d={`M ${data.map((item, index) => 
                      `${(index / (data.length - 1)) * 280 + 10},${150 - (item.value / maxValue) * 130 - 10}`
                    ).join(' L ')}`}
                    fill="none"
                    stroke="hsl(var(--primary))"
                    strokeWidth="2"
                    className="drop-shadow-sm"
                  />
                  <path
                    d={`M ${data.map((item, index) => 
                      `${(index / (data.length - 1)) * 280 + 10},${150 - (item.value / maxValue) * 130 - 10}`
                    ).join(' L ')} L 290,140 L 10,140 Z`}
                    fill="url(#lineGradient)"
                  />
                </>
              )}
            </svg>
            <div className="absolute bottom-2 left-0 right-0 flex justify-between text-xs text-muted-foreground px-2">
              {data.slice(-5).map((item, index) => (
                <span key={index}>{item.label}</span>
              ))}
            </div>
          </div>
        )}
        
        {type === 'pie' && (
          <div className="flex items-center justify-center h-full">
            <div className="relative w-32 h-32">
              <div className="w-full h-full rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">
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

export default function Analytics() {
  const navigate = useNavigate();
  const { isAdmin, loading, user, profile } = useAuth();
  const { data: tests = [] } = useAllLabTests();
  const { data: orders = [] } = useAllOrders();
  const { data: packages = [] } = useAllPackages();
  
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  const [selectedMetric, setSelectedMetric] = useState('revenue');

  // Calculate date range
  const dateRange = useMemo(() => {
    const now = new Date();
    const days = selectedPeriod === '7d' ? 7 : selectedPeriod === '30d' ? 30 : 90;
    return {
      start: subDays(now, days - 1),
      end: now
    };
  }, [selectedPeriod]);

  // Filter orders by date range
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const orderDate = new Date(order.created_at);
      return orderDate >= dateRange.start && orderDate <= dateRange.end;
    });
  }, [orders, dateRange]);

  // Calculate analytics data
  const analytics = useMemo(() => {
    const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.total, 0);
    const totalOrders = filteredOrders.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    
    // Previous period comparison
    const prevPeriodStart = subDays(dateRange.start, selectedPeriod === '7d' ? 7 : selectedPeriod === '30d' ? 30 : 90);
    const prevPeriodOrders = orders.filter(order => {
      const orderDate = new Date(order.created_at);
      return orderDate >= prevPeriodStart && orderDate < dateRange.start;
    });
    
    const prevRevenue = prevPeriodOrders.reduce((sum, o) => sum + o.total, 0);
    const revenueGrowth = prevRevenue > 0 ? ((totalRevenue - prevRevenue) / prevRevenue) * 100 : 0;
    const orderGrowth = prevPeriodOrders.length > 0 ? ((totalOrders - prevPeriodOrders.length) / prevPeriodOrders.length) * 100 : 0;
    
    // Daily data for charts
    const dailyData = eachDayOfInterval({ start: dateRange.start, end: dateRange.end }).map(date => {
      const dayOrders = filteredOrders.filter(order => 
        format(new Date(order.created_at), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
      );
      return {
        date: format(date, 'MMM dd'),
        label: format(date, 'dd'),
        orders: dayOrders.length,
        revenue: dayOrders.reduce((sum, o) => sum + o.total, 0),
        value: selectedMetric === 'revenue' ? dayOrders.reduce((sum, o) => sum + o.total, 0) : dayOrders.length
      };
    });
    
    // Top tests
    const testCounts = new Map();
    filteredOrders.forEach(order => {
      // This would need to be implemented with order items
      // For now, using mock data
    });
    
    // Category breakdown
    const categoryStats = tests.reduce((acc, test) => {
      acc[test.category] = (acc[test.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return {
      totalRevenue,
      totalOrders,
      avgOrderValue,
      revenueGrowth,
      orderGrowth,
      dailyData,
      categoryStats,
      activeTests: tests.filter(t => t.is_active).length,
      totalTests: tests.length,
      totalPackages: packages.length,
    };
  }, [filteredOrders, orders, dateRange, selectedPeriod, selectedMetric, tests, packages]);

  const handleExportData = () => {
    const csvData = [
      ['Date', 'Orders', 'Revenue', 'Active Tests'],
      ...analytics.dailyData.map(day => [
        day.date,
        day.orders,
        day.revenue,
        analytics.activeTests
      ])
    ];
    
    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-${selectedPeriod}-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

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

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold mb-2">Analytics Dashboard</h1>
            <p className="text-muted-foreground">Detailed insights and performance metrics</p>
          </div>
          
          <div className="flex items-center gap-2">
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-32">
                <Calendar className="mr-2 h-4 w-4" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={selectedMetric} onValueChange={setSelectedMetric}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="revenue">Revenue</SelectItem>
                <SelectItem value="orders">Orders</SelectItem>
              </SelectContent>
            </Select>
            
            <Button variant="outline" onClick={handleExportData}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-blue-200 dark:border-blue-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Total Revenue</p>
                  <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                    Rs. {analytics.totalRevenue.toLocaleString()}
                  </p>
                  <div className="flex items-center mt-1">
                    {analytics.revenueGrowth >= 0 ? (
                      <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-red-600 mr-1" />
                    )}
                    <span className={`text-xs ${analytics.revenueGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {Math.abs(analytics.revenueGrowth).toFixed(1)}% vs prev period
                    </span>
                  </div>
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
                    {analytics.totalOrders}
                  </p>
                  <div className="flex items-center mt-1">
                    {analytics.orderGrowth >= 0 ? (
                      <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-red-600 mr-1" />
                    )}
                    <span className={`text-xs ${analytics.orderGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {Math.abs(analytics.orderGrowth).toFixed(1)}% vs prev period
                    </span>
                  </div>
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
                  <p className="text-sm font-medium text-purple-600 dark:text-purple-400">Avg Order Value</p>
                  <p className="text-2xl font-bold text-purple-900 dark:text-purple-100">
                    Rs. {Math.round(analytics.avgOrderValue).toLocaleString()}
                  </p>
                  <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">
                    {analytics.activeTests} active tests
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 border-orange-200 dark:border-orange-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-600 dark:text-orange-400">Test Utilization</p>
                  <p className="text-2xl font-bold text-orange-900 dark:text-orange-100">
                    {Math.round((analytics.activeTests / analytics.totalTests) * 100)}%
                  </p>
                  <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                    {analytics.totalPackages} packages available
                  </p>
                </div>
                <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center">
                  <Activity className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Trend Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LineChart className="h-5 w-5" />
                {selectedMetric === 'revenue' ? 'Revenue' : 'Orders'} Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <AnalyticsChart 
                data={analytics.dailyData} 
                type="line" 
                title={`Daily ${selectedMetric === 'revenue' ? 'Revenue' : 'Orders'} (${selectedPeriod})`}
              />
            </CardContent>
          </Card>

          {/* Bar Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Daily Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <AnalyticsChart 
                data={analytics.dailyData} 
                type="bar" 
                title="Last 7 Days Performance"
                color="green-500"
              />
            </CardContent>
          </Card>
        </div>

        {/* Category Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FlaskConical className="h-5 w-5" />
                Test Categories Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(analytics.categoryStats)
                  .sort(([,a], [,b]) => b - a)
                  .slice(0, 8)
                  .map(([category, count]) => (
                    <div key={category} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-primary rounded-full"></div>
                        <span className="text-sm font-medium">{category}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Progress 
                          value={(count / analytics.totalTests) * 100} 
                          className="w-24 h-2" 
                        />
                        <span className="text-sm text-muted-foreground w-8 text-right">
                          {count}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Quick Stats
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <div className="text-2xl font-bold text-primary">{analytics.totalTests}</div>
                  <div className="text-sm text-muted-foreground">Total Tests</div>
                </div>
                
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{analytics.activeTests}</div>
                  <div className="text-sm text-muted-foreground">Active Tests</div>
                </div>
                
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{analytics.totalPackages}</div>
                  <div className="text-sm text-muted-foreground">Test Packages</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}