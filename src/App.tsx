import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from '@/context/AuthContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';

// Pages
import AuthPage from '@/pages/AuthPage';
import Landing from '@/pages/Landing';
import Dashboard from '@/pages/Dashboard';
import RoadmapPage from '@/pages/RoadmapPage';
import RoadmapNodePage from '@/pages/RoadmapNodePage';
import DSARoadmapPage from '@/pages/DSARoadmapPage';
import DSAPage from '@/pages/DSAPage';
import IDEPage from '@/pages/IDEPage';
import SystemDesignPage from '@/pages/SystemDesignPage';
import InterviewPage from '@/pages/InterviewPage';
import AnalysisPage from '@/pages/AnalysisPage';
import SelfLearningPage from '@/pages/SelfLearningPage';
import AIAssistantPage from '@/pages/AIAssistantPage';

const PUBLIC_PATHS = ['/', '/login', '/register'];

const AppContent = () => {
  const location = useLocation();
  const isPublicPath = PUBLIC_PATHS.includes(location.pathname);

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary flex">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0 min-h-screen">
        <TopBar />
        <main className={`flex-1 overflow-auto ${!isPublicPath ? 'pt-16' : ''}`}>
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              {/* Public */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<AuthPage />} />
              <Route path="/register" element={<Navigate to="/login" replace />} />

              {/* Protected */}
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/roadmap" element={<ProtectedRoute><RoadmapPage /></ProtectedRoute>} />
              <Route path="/roadmap/dsa" element={<ProtectedRoute><DSARoadmapPage /></ProtectedRoute>} />
              <Route path="/roadmap/:nodeId" element={<ProtectedRoute><RoadmapNodePage /></ProtectedRoute>} />
              <Route path="/dsa" element={<ProtectedRoute><DSAPage /></ProtectedRoute>} />
              <Route path="/ide" element={<ProtectedRoute><IDEPage /></ProtectedRoute>} />
              <Route path="/system-design" element={<ProtectedRoute><SystemDesignPage /></ProtectedRoute>} />
              <Route path="/interview" element={<ProtectedRoute><InterviewPage /></ProtectedRoute>} />
              <Route path="/analysis" element={<ProtectedRoute><AnalysisPage /></ProtectedRoute>} />
              <Route path="/self-learning" element={<ProtectedRoute><SelfLearningPage /></ProtectedRoute>} />
              <Route path="/ai-assistant" element={<ProtectedRoute><AIAssistantPage /></ProtectedRoute>} />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}
