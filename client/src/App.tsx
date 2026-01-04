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
import { DashboardLayout } from "@/pages/dashboard/DashboardLayout";
import Overview from "@/pages/dashboard/Overview";
import ReviewsManager from "@/pages/dashboard/ReviewsManager";
import Tools from "@/pages/dashboard/Tools";
import Settings from "@/pages/dashboard/Settings";
import ForBusiness from "@/pages/ForBusiness";

// Author Pages
import AuthorCabinet from "@/pages/author/AuthorCabinet";
import ForAuthors from "@/pages/author/ForAuthors";

function DashboardRoutes() {
  return (
    <DashboardLayout>
      <Switch>
        <Route path="/dashboard" component={Overview} />
        <Route path="/dashboard/reviews" component={ReviewsManager} />
        <Route path="/dashboard/tools" component={Tools} />
        <Route path="/dashboard/analytics" component={Overview} />
        <Route path="/dashboard/settings" component={Settings} />
      </Switch>
    </DashboardLayout>
  );
}

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Home} />
      <Route path="/businesses" component={Businesses} />
      <Route path="/businesses/:id" component={BusinessProfile} />
      <Route path="/for-business" component={ForBusiness} />
      <Route path="/for-authors" component={ForAuthors} />
      <Route path="/author" component={AuthorCabinet} />
      
      {/* Protected Dashboard Routes - wrapped in DashboardLayout for context */}
      <Route path="/dashboard/:rest*" component={DashboardRoutes} />
      <Route path="/dashboard" component={DashboardRoutes} />
      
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
