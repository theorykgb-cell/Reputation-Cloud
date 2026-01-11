import { Switch, Route } from "wouter";
import { Suspense, lazy } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CityProvider } from "@/contexts/CityContext";
import { DesignThemeProvider } from "@/contexts/ThemeContext";
import { Loader2 } from "lucide-react";

// Core pages loaded immediately for fast initial load
import Home from "@/pages/Home";
import NotFound from "@/pages/not-found";
import { DashboardLayout } from "@/pages/dashboard/DashboardLayout";

// Lazy loaded public pages
const Auth = lazy(() => import("@/pages/Auth"));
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
const MyQuestions = lazy(() => import("@/pages/MyQuestions"));

// Lazy loaded dashboard content pages
const Overview = lazy(() => import("@/pages/dashboard/Overview"));
const ReviewsManager = lazy(() => import("@/pages/dashboard/ReviewsManager"));
const Analytics = lazy(() => import("@/pages/dashboard/Analytics"));
const Tools = lazy(() => import("@/pages/dashboard/Tools"));
const Settings = lazy(() => import("@/pages/dashboard/Settings"));
const Verification = lazy(() => import("@/pages/dashboard/Verification"));
const DashboardQuestions = lazy(() => import("@/pages/dashboard/Questions"));

// Lazy loaded admin pages
const AdminOverview = lazy(() => import("@/pages/admin/AdminOverview"));
const AdminUsers = lazy(() => import("@/pages/admin/AdminUsers"));
const AdminBusinesses = lazy(() => import("@/pages/admin/AdminBusinesses"));
const AdminAuthors = lazy(() => import("@/pages/admin/AdminAuthors"));
const AdminReviews = lazy(() => import("@/pages/admin/AdminReviews"));
const AdminWithdrawals = lazy(() => import("@/pages/admin/AdminWithdrawals"));
const AdminVerification = lazy(() => import("@/pages/admin/AdminVerification"));
const AdminAppeals = lazy(() => import("@/pages/admin/AdminAppeals"));
const AdminFraudReports = lazy(() => import("@/pages/admin/AdminFraudReports"));
const AdminAppearance = lazy(() => import("@/pages/admin/AdminAppearance"));
const AdminQuestions = lazy(() => import("@/pages/admin/AdminQuestions"));
const AdminClaims = lazy(() => import("@/pages/admin/AdminClaims"));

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
    <DashboardLayout>
      <Suspense fallback={<PageLoader />}>
        <Switch>
          <Route path="/dashboard" component={Overview} />
          <Route path="/dashboard/reviews" component={ReviewsManager} />
          <Route path="/dashboard/questions" component={DashboardQuestions} />
          <Route path="/dashboard/analytics" component={Analytics} />
          <Route path="/dashboard/tools" component={Tools} />
          <Route path="/dashboard/verification" component={Verification} />
          <Route path="/dashboard/settings" component={Settings} />
        </Switch>
      </Suspense>
    </DashboardLayout>
  );
}

function Router() {
  return (
    <Switch>
      {/* Public Routes - Home loads immediately */}
      <Route path="/" component={Home} />
      <Route path="/auth">{() => <Suspense fallback={<PageLoader />}><Auth /></Suspense>}</Route>
      <Route path="/map">{() => <Suspense fallback={<PageLoader />}><Map /></Suspense>}</Route>
      <Route path="/businesses">{() => <Suspense fallback={<PageLoader />}><Businesses /></Suspense>}</Route>
      <Route path="/businesses/:id">{() => <Suspense fallback={<PageLoader />}><BusinessProfile /></Suspense>}</Route>
      <Route path="/business/:id">{() => <Suspense fallback={<PageLoader />}><BusinessProfile /></Suspense>}</Route>
      <Route path="/embed/trust/:id">{() => <Suspense fallback={<PageLoader />}><EmbedTrustWidget /></Suspense>}</Route>
      <Route path="/for-business">{() => <Suspense fallback={<PageLoader />}><ForBusiness /></Suspense>}</Route>
      <Route path="/cases">{() => <Suspense fallback={<PageLoader />}><CaseStudies /></Suspense>}</Route>
      <Route path="/cases/:id">{() => <Suspense fallback={<PageLoader />}><CaseStudyDetail /></Suspense>}</Route>
      <Route path="/anti-fraud">{() => <Suspense fallback={<PageLoader />}><AntiFraudPolicy /></Suspense>}</Route>
      <Route path="/for-authors">{() => <Suspense fallback={<PageLoader />}><ForAuthors /></Suspense>}</Route>
      <Route path="/author">{() => <Suspense fallback={<PageLoader />}><AuthorCabinet /></Suspense>}</Route>
      <Route path="/author/register">{() => <Suspense fallback={<PageLoader />}><AuthorRegister /></Suspense>}</Route>
      <Route path="/my/questions">{() => <Suspense fallback={<PageLoader />}><MyQuestions /></Suspense>}</Route>
      
      {/* Protected Dashboard Routes */}
      <Route path="/dashboard/:rest*" component={DashboardRoutes} />
      <Route path="/dashboard" component={DashboardRoutes} />
      
      {/* Admin Routes */}
      <Route path="/admin">{() => <Suspense fallback={<PageLoader />}><AdminOverview /></Suspense>}</Route>
      <Route path="/admin/users">{() => <Suspense fallback={<PageLoader />}><AdminUsers /></Suspense>}</Route>
      <Route path="/admin/businesses">{() => <Suspense fallback={<PageLoader />}><AdminBusinesses /></Suspense>}</Route>
      <Route path="/admin/claims">{() => <Suspense fallback={<PageLoader />}><AdminClaims /></Suspense>}</Route>
      <Route path="/admin/authors">{() => <Suspense fallback={<PageLoader />}><AdminAuthors /></Suspense>}</Route>
      <Route path="/admin/reviews">{() => <Suspense fallback={<PageLoader />}><AdminReviews /></Suspense>}</Route>
      <Route path="/admin/withdrawals">{() => <Suspense fallback={<PageLoader />}><AdminWithdrawals /></Suspense>}</Route>
      <Route path="/admin/verification">{() => <Suspense fallback={<PageLoader />}><AdminVerification /></Suspense>}</Route>
      <Route path="/admin/appeals">{() => <Suspense fallback={<PageLoader />}><AdminAppeals /></Suspense>}</Route>
      <Route path="/admin/fraud-reports">{() => <Suspense fallback={<PageLoader />}><AdminFraudReports /></Suspense>}</Route>
      <Route path="/admin/questions">{() => <Suspense fallback={<PageLoader />}><AdminQuestions /></Suspense>}</Route>
      <Route path="/admin/appearance">{() => <Suspense fallback={<PageLoader />}><AdminAppearance /></Suspense>}</Route>
      
      {/* 404 Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <DesignThemeProvider>
        <TooltipProvider>
          <CityProvider>
            <Toaster />
            <Router />
          </CityProvider>
        </TooltipProvider>
      </DesignThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
