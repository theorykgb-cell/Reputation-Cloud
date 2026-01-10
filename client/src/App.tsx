import { Switch, Route } from "wouter";
import { Suspense, lazy } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CityProvider } from "@/contexts/CityContext";
import { Loader2 } from "lucide-react";

// Core pages loaded immediately for fast initial load
import Home from "@/pages/Home";
import NotFound from "@/pages/not-found";

// Lazy loaded public pages
const Businesses = lazy(() => import("@/pages/Businesses"));
const BusinessProfile = lazy(() => import("@/pages/BusinessProfile"));
const Map = lazy(() => import("@/pages/Map"));
const EmbedTrustWidget = lazy(() => import("@/pages/EmbedTrustWidget"));
const ForBusiness = lazy(() => import("@/pages/ForBusiness"));
const CaseStudies = lazy(() => import("@/pages/CaseStudies"));
const CaseStudyDetail = lazy(() => import("@/pages/CaseStudyDetail"));
const AntiFraudPolicy = lazy(() => import("@/pages/AntiFraudPolicy"));

// Lazy loaded author pages
const AuthorCabinet = lazy(() => import("@/pages/author/AuthorCabinet"));
const ForAuthors = lazy(() => import("@/pages/author/ForAuthors"));
const AuthorRegister = lazy(() => import("@/pages/author/AuthorRegister"));

// Lazy loaded dashboard pages
const DashboardLayout = lazy(() => import("@/pages/dashboard/DashboardLayout").then(m => ({ default: m.DashboardLayout })));
const Overview = lazy(() => import("@/pages/dashboard/Overview"));
const ReviewsManager = lazy(() => import("@/pages/dashboard/ReviewsManager"));
const Analytics = lazy(() => import("@/pages/dashboard/Analytics"));
const Tools = lazy(() => import("@/pages/dashboard/Tools"));
const Settings = lazy(() => import("@/pages/dashboard/Settings"));
const Verification = lazy(() => import("@/pages/dashboard/Verification"));

// Lazy loaded admin pages
const AdminOverview = lazy(() => import("@/pages/admin/AdminOverview"));
const AdminUsers = lazy(() => import("@/pages/admin/AdminUsers"));
const AdminBusinesses = lazy(() => import("@/pages/admin/AdminBusinesses"));
const AdminAuthors = lazy(() => import("@/pages/admin/AdminAuthors"));
const AdminReviews = lazy(() => import("@/pages/admin/AdminReviews"));
const AdminWithdrawals = lazy(() => import("@/pages/admin/AdminWithdrawals"));
const AdminAppeals = lazy(() => import("@/pages/admin/AdminAppeals"));
const AdminFraudReports = lazy(() => import("@/pages/admin/AdminFraudReports"));

// Loading fallback component
function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}

function DashboardRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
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
    </Suspense>
  );
}

function Router() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Switch>
        {/* Public Routes - Home loads immediately */}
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
        
        {/* Protected Dashboard Routes */}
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
    </Suspense>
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
