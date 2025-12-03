
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DataProvider } from "./contexts/DataContext";
import { DashboardLayout } from "./components/DashboardLayout";
import Overview from "./pages/Overview";
import William from "./pages/William";
import Mauricio from "./pages/Mauricio";
import Lorenzo from "./pages/Lorenzo";
import Yalllico from "./pages/Yalllico";
import Oscar from "./pages/Oscar";
import NotFound from "./pages/NotFound";
import { Toaster } from "sonner";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <>
      <DataProvider>
        <Toaster />
        <BrowserRouter>
          <DashboardLayout>
            <Routes>
              <Route path="/" element={<Overview />} />
              <Route path="/william" element={<William />} />
              <Route path="/mauricio" element={<Mauricio />} />
              <Route path="/lorenzo" element={<Lorenzo />} />
              <Route path="/yalllico" element={<Yalllico />} />
              <Route path="/oscar" element={<Oscar />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </DashboardLayout>
        </BrowserRouter>
      </DataProvider>
    </>
  </QueryClientProvider>
);

export default App;
