import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../firebase';
import { setDoc, doc, getDoc } from 'firebase/firestore';
import './Login.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userType, setUserType] = useState('parent');
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let userCredential;
      
      if (isSignUp) {
        userCredential = await createUserWithEmailAndPassword(auth, email, password);
        
        // Создать профиль пользователя в Firestore
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          email: email,
          role: userType,
          createdAt: new Date(),
          name: '',
          phone: ''
        });
      } else {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
        
        // Получить роль пользователя
        const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
        if (userDoc.exists()) {
          const role = userDoc.data().role;
          navigate(role === 'teacher' ? '/teacher' : '/parent');
          return;
        }
      }

      navigate(userType === 'teacher' ? '/teacher' : '/parent');
    } catch (err) {
      setError(err.message || 'Ошибка аутентификации');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>Электронный журнал</h1>
        
        <div className="tabs">
          <button
            className={`tab ${!isSignUp ? 'active' : ''}`}
            onClick={() => setIsSignUp(false)}
          >
            Вход
          </button>
          <button
            className={`tab ${isSignUp ? 'active' : ''}`}
            onClick={() => setIsSignUp(true)}
          >
            Регистрация
          </button>
        </div>

        <form onSubmit={handleAuth}>
          {error && <div className="alert alert-danger">{error}</div>}

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="your@email.com"
            />
          </div>

          <div className="form-group">
            <label>Пароль</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </div>

          <div className="form-group">
            <label>Тип пользователя</label>
            <select
              value={userType}
              onChange={(e) => setUserType(e.target.value)}
            >
              <option value="parent">Родитель</option>
              <option value="teacher">Мастер (Учитель)</option>
            </select>
          </div>

          <button
            type="submit"
            className="btn-primary login-btn"
            disabled={loading}
          >
            {loading ? 'Загрузка...' : isSignUp ? 'Зарегистрироваться' : 'Вход'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
