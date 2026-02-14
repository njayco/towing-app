import { Switch, Route, Redirect, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import MapCanvas from "@/components/MapCanvas";
import BottomNavBar from "@/components/BottomNavBar";
import Splash from "@/pages/splash";
import Home from "@/pages/home";
import RequestPage from "@/pages/request";
import TrackPage from "@/pages/track";
import SupportPage from "@/pages/support";
import ProfilePage from "@/pages/profile";
import NotFound from "@/pages/not-found";

function SplashGuard() {
  const entered = sessionStorage.getItem("entered") === "1";
  if (entered) {
    return <Redirect to="/home" />;
  }
  return <Splash />;
}

function AppShell() {
  return (
    <div className="relative w-full h-screen overflow-hidden" style={{ background: "#e8e8ec" }}>
      <MapCanvas />
      <div className="relative z-10 h-full overflow-y-auto flex items-start">
        <Switch>
          <Route path="/home" component={Home} />
          <Route path="/request" component={RequestPage} />
          <Route path="/track" component={TrackPage} />
          <Route path="/track/:jobId" component={TrackPage} />
          <Route path="/support" component={SupportPage} />
          <Route path="/profile" component={ProfilePage} />
          <Route path="/profile/frank" component={ProfilePage} />
          <Route component={NotFound} />
        </Switch>
      </div>
      <BottomNavBar />
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={SplashGuard} />
      <Route>
        <AppShell />
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
