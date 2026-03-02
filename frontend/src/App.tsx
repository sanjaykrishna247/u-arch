import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import AssetDetails from './pages/AssetDetails';
import AssetList from './pages/AssetList';
import Analytics from './pages/Analytics';
import MapPage from './pages/MapPage';
import Reports from './pages/Reports';
import BudgetIntelligence from './pages/BudgetIntelligence';
import MaintenanceCalendar from './pages/MaintenanceCalendar';
import Alerts from './pages/Alerts';
import AboutProject from './pages/AboutProject';
import Features from './pages/Features';

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<Layout />}>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/assets" element={<AssetList />} />
                    <Route path="/assets/:id" element={<AssetDetails />} />
                    <Route path="/analytics" element={<Analytics />} />
                    <Route path="/map" element={<MapPage />} />
                    <Route path="/reports" element={<Reports />} />
                    <Route path="/budget" element={<BudgetIntelligence />} />
                    <Route path="/scheduler" element={<MaintenanceCalendar />} />
                    <Route path="/about" element={<AboutProject />} />
                    <Route path="/features" element={<Features />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}
