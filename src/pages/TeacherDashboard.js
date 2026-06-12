import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import TeacherHome from '../components/teacher/TeacherHome';
import TeacherStudents from '../components/teacher/TeacherStudents';
import TeacherSubjects from '../components/teacher/TeacherSubjects';
import TeacherGrades from '../components/teacher/TeacherGrades';
import TeacherAbsences from '../components/teacher/TeacherAbsences';
import TeacherSettings from '../components/teacher/TeacherSettings';
import '../styles/Dashboard.css';

function TeacherDashboard({ user, onLogout }) {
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
        <h2 className="sidebar-title">Мастер (Учитель)</h2>
        <ul className="sidebar-menu">
          <li className="sidebar-item">
            <Link to="/teacher" className="sidebar-link">📊 Главная</Link>
          </li>
          <li className="sidebar-item">
            <Link to="/teacher/students" className="sidebar-link">👥 Учащиеся</Link>
          </li>
          <li className="sidebar-item">
            <Link to="/teacher/subjects" className="sidebar-link">📚 Предметы</Link>
          </li>
          <li className="sidebar-item">
            <Link to="/teacher/grades" className="sidebar-link">📝 Оценки</Link>
          </li>
          <li className="sidebar-item">
            <Link to="/teacher/absences" className="sidebar-link">📋 Пропуски</Link>
          </li>
          <li className="sidebar-item">
            <Link to="/teacher/settings" className="sidebar-link">⚙️ Настройки</Link>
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
          <h1 className="nav-title">Кабинет мастера</h1>
          <div className="nav-actions">
            <span>{user?.email}</span>
          </div>
        </div>

        <Routes>
          <Route path="/" element={<TeacherHome user={user} />} />
          <Route path="/students" element={<TeacherStudents user={user} />} />
          <Route path="/subjects" element={<TeacherSubjects user={user} />} />
          <Route path="/grades" element={<TeacherGrades user={user} />} />
          <Route path="/absences" element={<TeacherAbsences user={user} />} />
          <Route path="/settings" element={<TeacherSettings user={user} />} />
        </Routes>
      </main>
    </div>
  );
}

export default TeacherDashboard;
