import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import AppShell from './components/layout/AppShell';
import OnboardingPage from './pages/OnboardingPage';
import ChatPage from './pages/ChatPage';
import ProgressPage from './pages/ProgressPage';
import ReportPage from './pages/ReportPage';
import { useStudentStore } from './stores/studentStore';

export default function App() {
  const { fetchStudents, currentStudent } = useStudentStore();

  useEffect(() => {
    fetchStudents();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/report" element={<ReportPage />} />
        <Route
          path="/"
          element={<Navigate to={currentStudent ? '/chat' : '/onboarding'} replace />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
