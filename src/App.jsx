import { useState, useEffect } from 'react';
import './index.css';
import { auth, db } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore'; // Global styles

// Import all module components
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import HealthModule from './components/modules/HealthModule';
import SafetyModule from './components/modules/SafetyModule';
import RoadModule from './components/modules/RoadModule';
import BloodModule from './components/modules/BloodModule';
import FoodBankModule from './components/modules/FoodBankModule';
import WasteModule from './components/modules/WasteModule';
import LostFoundModule from './components/modules/LostFoundModule';
import CivicIssuesModule from './components/modules/CivicIssuesModule';
import GeminiChatbot from './components/GeminiChatbot';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [currentModule, setCurrentModule] = useState('dashboard');
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    // Check for saved theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);

    // Firebase Auth Listener
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // User is signed in, get their profile from Firestore (or local if just signed in)
        // For hackathon speed, we'll try to get their role from Firestore or fallback to localStorage/default
        try {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            setCurrentUser({
              name: userData.name || user.displayName,
              email: user.email,
              ...userData
            });
            setIsAuthenticated(true);
          } else {
            // New user or no doc yet, use available basic info
            setCurrentUser({
              name: user.displayName || user.email.split('@')[0],
              email: user.email,
              role: 'Community Member' // Default
            });
            setIsAuthenticated(true);
          }
        } catch (e) {
          // Error fetching user profile - fallback to basic info
          setCurrentUser({
            name: user.displayName,
            email: user.email,
            role: 'Community Member'
          });
          setIsAuthenticated(true);
        }
      } else {
        // User is signed out
        setCurrentUser(null);
        setIsAuthenticated(false);
        localStorage.removeItem('currentUser'); // Clean up legacy
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogin = (user) => {
    // Legacy handler kept for compatibility with Login component's props
    // Real auth is handled by the listener above
    setCurrentUser(user);
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      setIsAuthenticated(false);
      setCurrentModule('dashboard');
    } catch (error) {
      // Logout error - state is reset anyway
    }
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  // Define which modules each role can access
  const getAccessibleModules = () => {
    const userRole = currentUser?.role || currentUser?.roleId || '';

    // ASHA Worker only gets Health & ASHA
    if (userRole === 'ASHA Worker' || userRole === 'asha') {
      return ['dashboard', 'health'];
    }

    // All other roles get all modules
    return ['dashboard', 'health', 'safety', 'road', 'blood', 'foodbank', 'waste', 'lostfound', 'civic'];
  };


  const renderModule = () => {
    switch (currentModule) {
      case 'dashboard':
        return <Dashboard user={currentUser} onNavigate={setCurrentModule} />;
      case 'health':
        return <HealthModule user={currentUser} onNavigate={setCurrentModule} />;
      case 'safety':
        return <SafetyModule user={currentUser} onNavigate={setCurrentModule} />;
      case 'road':
        return <RoadModule user={currentUser} onNavigate={setCurrentModule} />;
      case 'blood':
        return <BloodModule user={currentUser} onNavigate={setCurrentModule} />;
      case 'foodbank':
        return <FoodBankModule user={currentUser} onNavigate={setCurrentModule} />;
      case 'waste':
        return <WasteModule user={currentUser} onNavigate={setCurrentModule} />;
      case 'lostfound':
        return <LostFoundModule user={currentUser} onNavigate={setCurrentModule} />;
      case 'civic':
        return <CivicIssuesModule user={currentUser} onNavigate={setCurrentModule} />;
      default:
        return <Dashboard user={currentUser} onNavigate={setCurrentModule} />;
    }
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      {/* Navigation Bar */}
      <nav className="navbar">
        <div className="container navbar-container">
          <div className="navbar-brand">
            🌐 CommunityOne AI
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={toggleTheme}
              className="btn btn-icon btn-ghost"
              title="Toggle theme"
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>

            <div className="flex items-center gap-3">
              <div className="text-sm">
                <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {currentUser.name}
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
                  {currentUser.role}
                </div>
              </div>
              <button onClick={handleLogout} className="btn btn-sm btn-outline">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Layout */}
      <div className="dashboard">
        {/* Sidebar Navigation */}
        <aside className="sidebar">
          <nav className="sidebar-nav">
            {getAccessibleModules().includes('dashboard') && (
              <a
                href="#"
                className={`sidebar-link ${currentModule === 'dashboard' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); setCurrentModule('dashboard'); }}
              >
                <span>🏠</span>
                <span>Dashboard</span>
              </a>
            )}

            {getAccessibleModules().includes('health') && (
              <a
                href="#"
                className={`sidebar-link ${currentModule === 'health' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); setCurrentModule('health'); }}
              >
                <span>🩺</span>
                <span>Health & ASHA</span>
              </a>
            )}

            {getAccessibleModules().includes('safety') && (
              <a
                href="#"
                className={`sidebar-link ${currentModule === 'safety' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); setCurrentModule('safety'); }}
              >
                <span>🚨</span>
                <span>Safety & Emergency</span>
              </a>
            )}

            {getAccessibleModules().includes('road') && (
              <a
                href="#"
                className={`sidebar-link ${currentModule === 'road' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); setCurrentModule('road'); }}
              >
                <span>🚦</span>
                <span>Road & Infrastructure</span>
              </a>
            )}

            {getAccessibleModules().includes('blood') && (
              <a
                href="#"
                className={`sidebar-link ${currentModule === 'blood' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); setCurrentModule('blood'); }}
              >
                <span>🩸</span>
                <span>Blood Donation</span>
              </a>
            )}

            {getAccessibleModules().includes('foodbank') && (
              <a
                href="#"
                className={`sidebar-link ${currentModule === 'foodbank' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); setCurrentModule('foodbank'); }}
              >
                <span>🍱</span>
                <span>Food Bank</span>
              </a>
            )}

            {getAccessibleModules().includes('waste') && (
              <a
                href="#"
                className={`sidebar-link ${currentModule === 'waste' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); setCurrentModule('waste'); }}
              >
                <span>♻️</span>
                <span>Waste Management</span>
              </a>
            )}

            {getAccessibleModules().includes('lostfound') && (
              <a
                href="#"
                className={`sidebar-link ${currentModule === 'lostfound' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); setCurrentModule('lostfound'); }}
              >
                <span>🧳</span>
                <span>Lost & Found</span>
              </a>
            )}

            {getAccessibleModules().includes('civic') && (
              <a
                href="#"
                className={`sidebar-link ${currentModule === 'civic' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); setCurrentModule('civic'); }}
              >
                <span>🏗️</span>
                <span>Civic Issues</span>
              </a>
            )}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="main-content">
          {renderModule()}
        </main>
      </div>

      {/* Gemini AI Chatbot - Available on all pages */}
      <GeminiChatbot user={currentUser} />
    </div>
  );
}

export default App;
