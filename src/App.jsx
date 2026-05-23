import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import CodeReviewer from './pages/CodeReviewer';
import BugPredictor from './pages/BugPredictor';
import Explainer from './pages/Explainer';
import History from './pages/History';
import Settings from './pages/Settings';

export default function App() {
  const [activePage, setActivePage] = useState('landing');
  const [history, setHistory] = useState([]);
  const [reviewContext, setReviewContext] = useState(null);
  
  // Force Light Theme (Color Hunt elegance based on #EEEEEE, #6FCF97, #2FA084, #1F6F5F)
  const theme = 'light';
  
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark-theme', 'dark');
    root.classList.add('light-theme');
    localStorage.setItem('neocore_theme', 'light');
  }, []);

  // Load history on init
  useEffect(() => {
    const cachedHistory = localStorage.getItem('neocore_review_history');
    if (cachedHistory) {
      try {
        setHistory(JSON.parse(cachedHistory));
      } catch (e) {
        console.error("Error loading cached history:", e);
      }
    }
  }, []);

  const handleSaveHistory = (newReview) => {
    const enrichedReview = {
      ...newReview,
      id: `rev_${Math.random().toString(36).substr(2, 9)}_${Date.now()}`,
      timestamp: new Date().toISOString()
    };

    const updated = [enrichedReview, ...history];
    setHistory(updated);
    localStorage.setItem('neocore_review_history', JSON.stringify(updated));
  };

  const handleClearHistory = () => {
    if (window.confirm("Are you sure you want to purge all review logs? This cannot be undone.")) {
      setHistory([]);
      localStorage.removeItem('neocore_review_history');
    }
  };

  const handleDeleteHistoryItem = (id) => {
    const updated = history.filter(item => item.id !== id);
    setHistory(updated);
    localStorage.setItem('neocore_review_history', JSON.stringify(updated));
  };

  // Render Page Content Mapping
  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <Dashboard 
            theme={theme}
            history={history} 
            setActivePage={setActivePage} 
            setReviewContext={setReviewContext} 
          />
        );
      case 'reviewer':
        return (
          <CodeReviewer 
            theme={theme}
            reviewContext={reviewContext} 
            setReviewContext={setReviewContext}
            onSaveHistory={handleSaveHistory} 
          />
        );
      case 'predictor':
        return <BugPredictor theme={theme} history={history} />;
      case 'explainer':
        return <Explainer theme={theme} history={history} />;
      case 'history':
        return (
          <History 
            theme={theme}
            history={history} 
            onClearHistory={handleClearHistory} 
            onDeleteHistoryItem={handleDeleteHistoryItem} 
            setActivePage={setActivePage} 
            setReviewContext={setReviewContext} 
          />
        );
      case 'settings':
        return <Settings theme={theme} />;
      default:
        return <Dashboard theme={theme} history={history} setActivePage={setActivePage} setReviewContext={setReviewContext} />;
    }
  };

  // Full Screen Landing Layout
  if (activePage === 'landing') {
    return <Landing theme={theme} onLaunch={() => setActivePage('dashboard')} />;
  }

  // Workspace Layout (Sidebar + Main Content)
  return (
    <div className="flex h-screen bg-brand-bg text-brand-textBright overflow-hidden font-sans transition-colors duration-300">
      <Sidebar 
        activePage={activePage} 
        setActivePage={setActivePage} 
        theme={theme}
      />
      
      {/* Main Workspace Frame */}
      <main className="flex-1 flex flex-col p-6 overflow-hidden min-w-0 relative">
        {/* Soft background glow sweep */}
        <div className="absolute -top-20 -right-20 w-[450px] h-[450px] rounded-full mesh-glow-blue pointer-events-none z-0" />
        <div className="absolute -bottom-20 -left-20 w-[450px] h-[450px] rounded-full mesh-glow-purple pointer-events-none z-0" />
        
        <div className="relative z-10 flex-1 flex flex-col min-h-0">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}
