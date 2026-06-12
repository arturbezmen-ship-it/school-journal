import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { auth } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import Login from './pages/Login';
import ParentDashboard from './pages/ParentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        // Здесь нужно получить роль пользователя из Firestore
        setUserRole('parent'); // По умолчанию
      } else {
        setUser(null);
        setUserRole(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setUserRole(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return <div className="loading-container"><div className="spinner"></div></div>;
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        {user && userRole === 'parent' && (
          <Route path="/parent/*" element={<ParentDashboard user={user} onLogout={handleLogout} />} />
        )}
        {user && userRole === 'teacher' && (
          <Route path="/teacher/*" element={<TeacherDashboard user={user} onLogout={handleLogout} />} />
        )}
        <Route path="/" element={user ? <Navigate to={userRole === 'teacher' ? '/teacher' : '/parent'} /> : <Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
