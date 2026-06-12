import React, { useState, useEffect } from 'react';
import { db, auth } from '../../firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { updatePassword } from 'firebase/auth';

function ParentSettings({ user }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setName(userDoc.data().name || '');
          setPhone(userDoc.data().phone || '');
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchUserData();
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        name,
        phone
      });
      setMessage('Профиль обновлён успешно!');
    } catch (error) {
      setMessage('Ошибка при обновлении профиля');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMessage('Пароли не совпадают');
      return;
    }
    try {
      await updatePassword(user, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setMessage('Пароль изменён успешно!');
    } catch (error) {
      setMessage('Ошибка при изменении пароля');
    }
  };

  if (loading) return <div className="spinner"></div>;

  return (
    <div className="section">
      <h2 className="section-title">Настройки аккаунта</h2>

      {message && <div className="alert alert-success">{message}</div>}

      <div className="settings-section">
        <h3>Личная информация</h3>
        <form onSubmit={handleUpdateProfile}>
          <div className="form-group">
            <label>ФИО</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Телефон</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-primary">Сохранить</button>
        </form>
      </div>

      <div className="settings-section">
        <h3>Изменить пароль</h3>
        <form onSubmit={handleChangePassword}>
          <div className="form-group">
            <label>Новый пароль</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Подтвердить пароль</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn-primary">Изменить пароль</button>
        </form>
      </div>
    </div>
  );
}

export default ParentSettings;
