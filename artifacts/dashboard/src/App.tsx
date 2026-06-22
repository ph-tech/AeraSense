import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { CityProvider } from "@/hooks/use-city";
import { Layout } from "@/components/layout";
import Overview from "@/pages/overview";
import MapView from "@/pages/map-view";
import Forecast from "@/pages/forecast";
import Enforcement from "@/pages/enforcement";
import Inspections from "@/pages/inspections";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Overview} />
        <Route path="/map" component={MapView} />
        <Route path="/forecast" component={Forecast} />
        <Route path="/enforcement" component={Enforcement} />
        <Route path="/inspections" component={Inspections} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CityProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </CityProvider>
    </QueryClientProvider>
  );
}

export default App;
