import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';

import AppLayout from '@/components/layout/AppLayout';
import Home from '@/pages/Home';
import CreateBracket from '@/pages/CreateBracket';
import BracketDetail from '@/pages/BracketDetail';
import Admin from '@/pages/Admin';

function App() {
  return (
    <QueryClientProvider client={queryClientInstance}>
      <Router>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/create-bracket" element={<CreateBracket />} />
            <Route path="/bracket/:id" element={<BracketDetail />} />
            <Route path="/admin" element={<Admin />} />
          </Route>
          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </Router>
      <Toaster />
    </QueryClientProvider>
  )
}

export default App
