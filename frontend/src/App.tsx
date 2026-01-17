import { BrowserRouter, Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import InvoicePage from "./pages/InvoicePage";
import { Toaster } from "sonner";
import CustomerPage from "./pages/CustomerPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // Data is considered fresh for 5 minutes
    },
  },
});

function App() {
  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/invoices/:id" element={<InvoicePage />} />
          <Route path="/customers/:id" element={<CustomerPage />} />
        </Routes>
        <Toaster position="top-center" />
      </QueryClientProvider>
    </BrowserRouter>
  );
}

export default App;
