import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import RegisterPage from './pages/RegisterPage';
import EventsPage from './pages/EventsPage';
import ProjectPage from './pages/ProjectsPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import Navigation from './components/Navigation';
import { AuthProvider } from './AuthContext';
import LoginPage from './pages/LoginPage';
import FirstConnexionPage from './pages/FirstConnexionPage';
import NewsPage from './pages/NewsPage';
import NewsDetailPage from './pages/NewsDetailPage';
import GlobalDashboardPage from './pages/GlobalDashboardPage';
import FounderPage from './pages/FounderPage';
import MessagingPage from './pages/MessagingPage';
import AboutUsPage from './pages/AboutUsPage';

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <div className="App">
          <Navigation />
          <main>
            <Routes>
              <Route path="/HomePage" element={<HomePage />} />
              <Route path="/RegisterPage" element={<RegisterPage />} />
              <Route path="/LoginPage" element={<LoginPage />} />
              <Route path="/FirstConnexionPage" element={<FirstConnexionPage />} />
              <Route path="/ProjectsPage" element={<ProjectPage />} />
              <Route path="/project/:id" element={<ProjectDetailPage />} />
              <Route path="/EventsPage" element={<EventsPage />} />
              <Route path="/NewsPage" element={<NewsPage />} />
              <Route path="/news/:id" element={<NewsDetailPage />} />
              <Route path="/dashboard" element={<GlobalDashboardPage />} />
              <Route path="/founder" element={<FounderPage />} />
              <Route path="/messaging" element={<MessagingPage />} />
              <Route path="/about-us" element={<AboutUsPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </Router>
  );
};

export default App;
