import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AdminPage, CmsPageView, ProductPage, StoreProvider, Storefront, TrackPage } from "./pages/Home";

function Router() {
  return <Switch><Route path="/" component={Storefront} /><Route path="/track" component={TrackPage} /><Route path="/product/:slug" component={ProductPage} /><Route path="/pages/:slug" component={CmsPageView} /><Route path="/admin" component={AdminPage} /><Route path="/404" component={NotFound} /><Route component={NotFound} /></Switch>;
}

export default function App() {
  return <ErrorBoundary><ThemeProvider defaultTheme="light"><TooltipProvider><Toaster /><StoreProvider><Router /></StoreProvider></TooltipProvider></ThemeProvider></ErrorBoundary>;
}
