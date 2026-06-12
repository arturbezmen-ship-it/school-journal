import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth, db } from '../firebase';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import ParentHome from '../components/parent/ParentHome';
import ParentGrades from '../components/parent/ParentGrades';
import ParentSettings from '../components/parent/ParentSettings';
import '../styles/Dashboard.css';

function ParentDashboard({ user, onLogout }) {
  const [userData, setUserData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setUserData(userDoc.data());
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };

    if (user) {
      fetchUserData();
    }
  }, [user]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <div className="main-layout">
      <aside className="sidebar">
        <h2 className="sidebar-title">Родитель</h2>
        <ul className="sidebar-menu">
          <li className="sidebar-item">
            <Link to="/parent" className="sidebar-link">📊 Главная</Link>
          </li>
          <li className="sidebar-item">
            <Link to="/parent/grades" className="sidebar-link">📝 Оценки и замечания</Link>
          </li>
          <li className="sidebar-item">
            <Link to="/parent/settings" className="sidebar-link">⚙️ Настройки</Link>
          </li>
        </ul>
        <div className="sidebar-footer">
          <div className="user-info">
            <span>{userData?.name || 'Пользователь'}</span>
          </div>
          <button className="btn-secondary logout-btn" onClick={handleLogout}>
            Выход
          </button>
        </div>
      </aside>

      <main className="content">
        <div className="navbar">
          <h1 className="nav-title">Личный кабинет - Родитель</h1>
          <div className="nav-actions">
            <span>{user?.email}</span>
          </div>
        </div>

        <Routes>
          <Route path="/" element={<ParentHome user={user} />} />
          <Route path="/grades" element={<ParentGrades user={user} />} />
          <Route path="/settings" element={<ParentSettings user={user} />} />
        </Routes>
      </main>
    </div>
  );
}

export default ParentDashboard;
