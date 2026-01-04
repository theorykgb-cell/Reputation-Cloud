import { Navigation } from "@/components/Navigation";
import { useAuth } from "@/hooks/use-auth";
import { useMyBusinesses } from "@/hooks/use-business";
import { BusinessContext } from "@/hooks/use-current-business";
import { Loader2 } from "lucide-react";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const { data: myBusinesses, isLoading: loadingBusinesses } = useMyBusinesses();

  console.log("DashboardLayout - myBusinesses:", myBusinesses, "loading:", loadingBusinesses);

  if (isLoading || loadingBusinesses) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    window.location.href = '/api/login';
    return null;
  }

  const currentBusiness = myBusinesses?.[0] || null;

  return (
    <BusinessContext.Provider value={{ business: currentBusiness, isLoading: loadingBusinesses }}>
      <div className="min-h-screen bg-background flex">
        <Navigation />
        <main className="flex-1 p-8 overflow-y-auto h-screen bg-secondary/20 ml-64">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </BusinessContext.Provider>
  );
}
