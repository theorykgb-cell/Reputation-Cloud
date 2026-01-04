import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

// Public Pages
import Home from "@/pages/Home";
import Businesses from "@/pages/Businesses";
import BusinessProfile from "@/pages/BusinessProfile";

// Dashboard Pages
import Overview from "@/pages/dashboard/Overview";
import ReviewsManager from "@/pages/dashboard/ReviewsManager";
import Tools from "@/pages/dashboard/Tools";
import Settings from "@/pages/dashboard/Settings";
import ForBusiness from "@/pages/ForBusiness";

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Home} />
      <Route path="/businesses" component={Businesses} />
      <Route path="/businesses/:id" component={BusinessProfile} />
      <Route path="/for-business" component={ForBusiness} />
      
      {/* Protected Dashboard Routes */}
      <Route path="/dashboard" component={Overview} />
      <Route path="/dashboard/reviews" component={ReviewsManager} />
      <Route path="/dashboard/tools" component={Tools} />
      <Route path="/dashboard/analytics" component={Overview} />
      <Route path="/dashboard/settings" component={Settings} />
      
      {/* 404 Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
