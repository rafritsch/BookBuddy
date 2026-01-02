import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BookDefaultsProvider } from "@/contexts/book-defaults-context";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Books from "@/pages/books";
import Works from "@/pages/works";
import Authors from "@/pages/authors";
import Categories from "@/pages/categories";
import SeriesPage from "@/pages/series";
import ReadingSessions from "@/pages/reading-sessions";
import Reports from "@/pages/reports";
import Sidebar from "@/components/layout/sidebar";

function Router() {
  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      <main className="flex-1 ml-64">
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/books" component={Books} />
          <Route path="/works" component={Works} />
          <Route path="/authors" component={Authors} />
          <Route path="/categories" component={Categories} />
          <Route path="/series" component={SeriesPage} />
          <Route path="/reading-sessions" component={ReadingSessions} />
          <Route path="/reports" component={Reports} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BookDefaultsProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </BookDefaultsProvider>
    </QueryClientProvider>
  );
}

export default App;
