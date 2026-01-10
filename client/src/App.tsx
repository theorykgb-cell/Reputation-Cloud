import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CityProvider } from "@/contexts/CityContext";
import NotFound from "@/pages/not-found";

// Public Pages
import Home from "@/pages/Home";
import Businesses from "@/pages/Businesses";
import BusinessProfile from "@/pages/BusinessProfile";
import Map from "@/pages/Map";
import EmbedTrustWidget from "@/pages/EmbedTrustWidget";

// Dashboard Pages
import { DashboardLayout } from "@/pages/dashboard/DashboardLayout";
import Overview from "@/pages/dashboard/Overview";
import ReviewsManager from "@/pages/dashboard/ReviewsManager";
import Analytics from "@/pages/dashboard/Analytics";
import Tools from "@/pages/dashboard/Tools";
import Settings from "@/pages/dashboard/Settings";
import Verification from "@/pages/dashboard/Verification";
import ForBusiness from "@/pages/ForBusiness";
import CaseStudies from "@/pages/CaseStudies";
import CaseStudyDetail from "@/pages/CaseStudyDetail";
import AntiFraudPolicy from "@/pages/AntiFraudPolicy";

// Author Pages
import AuthorCabinet from "@/pages/author/AuthorCabinet";
import ForAuthors from "@/pages/author/ForAuthors";
import AuthorRegister from "@/pages/author/AuthorRegister";

// Admin Pages
import AdminOverview from "@/pages/admin/AdminOverview";
import AdminUsers from "@/pages/admin/AdminUsers";
import AdminBusinesses from "@/pages/admin/AdminBusinesses";
import AdminAuthors from "@/pages/admin/AdminAuthors";
import AdminReviews from "@/pages/admin/AdminReviews";
import AdminWithdrawals from "@/pages/admin/AdminWithdrawals";
import AdminAppeals from "@/pages/admin/AdminAppeals";
import AdminFraudReports from "@/pages/admin/AdminFraudReports";

function DashboardRoutes() {
  return (
    <DashboardLayout>
      <Switch>
        <Route path="/dashboard" component={Overview} />
        <Route path="/dashboard/reviews" component={ReviewsManager} />
        <Route path="/dashboard/analytics" component={Analytics} />
        <Route path="/dashboard/tools" component={Tools} />
        <Route path="/dashboard/verification" component={Verification} />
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
      <Route path="/map" component={Map} />
      <Route path="/businesses" component={Businesses} />
      <Route path="/businesses/:id" component={BusinessProfile} />
      <Route path="/embed/trust/:id" component={EmbedTrustWidget} />
      <Route path="/for-business" component={ForBusiness} />
      <Route path="/cases" component={CaseStudies} />
      <Route path="/cases/:id" component={CaseStudyDetail} />
      <Route path="/anti-fraud" component={AntiFraudPolicy} />
      <Route path="/for-authors" component={ForAuthors} />
      <Route path="/author" component={AuthorCabinet} />
      <Route path="/author/register" component={AuthorRegister} />
      
      {/* Protected Dashboard Routes - wrapped in DashboardLayout for context */}
      <Route path="/dashboard/:rest*" component={DashboardRoutes} />
      <Route path="/dashboard" component={DashboardRoutes} />
      
      {/* Admin Routes */}
      <Route path="/admin" component={AdminOverview} />
      <Route path="/admin/users" component={AdminUsers} />
      <Route path="/admin/businesses" component={AdminBusinesses} />
      <Route path="/admin/authors" component={AdminAuthors} />
      <Route path="/admin/reviews" component={AdminReviews} />
      <Route path="/admin/withdrawals" component={AdminWithdrawals} />
      <Route path="/admin/appeals" component={AdminAppeals} />
      <Route path="/admin/fraud-reports" component={AdminFraudReports} />
      
      {/* 404 Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <CityProvider>
          <Toaster />
          <Router />
        </CityProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
