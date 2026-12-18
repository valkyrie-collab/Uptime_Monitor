import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout';
import DashboardPage from './pages/DashboardPage';
import CreateMonitorPage from './pages/CreateMonitorPage';
import MonitorDetailPage from './pages/MonitorDetailPage';
import EditMonitorPage from './pages/EditMonitorPage';
import CheckHistoryPage from './pages/CheckHistoryPage';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/monitors/new" element={<CreateMonitorPage />} />
          <Route path="/monitors/:id" element={<MonitorDetailPage />} />
          <Route path="/monitors/:id/edit" element={<EditMonitorPage />} />
          <Route path="/monitors/:id/checks" element={<CheckHistoryPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}