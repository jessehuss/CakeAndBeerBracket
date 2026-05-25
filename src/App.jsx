import { Toaster } from "@/components/ui/toaster";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClientInstance } from "@/lib/query-client";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/lib/AuthContext";
import PageNotFound from "./lib/PageNotFound";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminRoute from "@/components/AdminRoute";

import AppLayout from "@/components/layout/AppLayout";
import Home from "@/pages/Home";
import BracketDetail from "@/pages/BracketDetail";
import MyBrackets from "@/pages/MyBrackets";
import BracketEdit from "@/pages/BracketEdit";
import Admin from "@/pages/Admin";
import AdminBracketEdit from "@/pages/AdminBracketEdit";
import Login from "@/pages/Login";
import Register from "@/pages/Register";

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route element={<AppLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/bracket/:id" element={<BracketDetail />} />

              <Route element={<ProtectedRoute />}>
                <Route path="/my-brackets" element={<MyBrackets />} />
                <Route path="/brackets/new" element={<BracketEdit />} />
                <Route path="/brackets/:id/edit" element={<BracketEdit />} />
              </Route>

              <Route element={<AdminRoute />}>
                <Route path="/admin" element={<Admin />} />
                <Route path="/admin/brackets/:id/edit" element={<AdminBracketEdit />} />
              </Route>
            </Route>

            <Route path="*" element={<PageNotFound />} />
          </Routes>
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;
