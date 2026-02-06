import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { NotificationProvider } from "@/contexts/NotificationContext";

import Index from "./pages/Index";
import Tests from "./pages/Tests";
import Cart from "./pages/Cart";
import Auth from "./pages/Auth";
import UserDashboard from "./pages/user/Dashboard";
import UserOrders from "./pages/user/Orders";
import UserTests from "./pages/user/Tests";
import PatientProfiles from "./pages/user/PatientProfiles";
import AdminDashboard from "./pages/admin/Dashboard";
import ModernDashboard from "./pages/admin/ModernDashboard";
import PackageManagement from "./pages/admin/PackageManagement";
import UserManagement from "./pages/admin/UserManagement";
import Analytics from "./pages/admin/Analytics";
import Settings from "./pages/admin/Settings";
import NotFound from "./pages/NotFound";

import { useRealtimeSync } from "@/hooks/useRealtimeSync";

const queryClient = new QueryClient();

const RealtimeSync = () => {
  useRealtimeSync();
  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <NotificationProvider>
            <TooltipProvider>
              <RealtimeSync />
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/tests" element={<Tests />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/user/dashboard" element={<UserDashboard />} />
                  <Route path="/user/orders" element={<UserOrders />} />
                  <Route path="/user/lab-tests" element={<UserTests />} />
                  <Route path="/user/profiles" element={<PatientProfiles />} />
                  <Route path="/admin" element={<AdminDashboard />} />
                  <Route path="/admin/dashboard" element={<ModernDashboard />} />
                  <Route path="/admin/packages" element={<PackageManagement />} />
                  <Route path="/admin/users" element={<UserManagement />} />
                  <Route path="/admin/analytics" element={<Analytics />} />
                  <Route path="/admin/settings" element={<Settings />} />
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </BrowserRouter>
            </TooltipProvider>
          </NotificationProvider>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
