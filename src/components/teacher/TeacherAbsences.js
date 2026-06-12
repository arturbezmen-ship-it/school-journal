import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, query, where, getDocs, doc, getDoc, setDoc } from 'firebase/firestore';
import { getDaysInMonth, format } from 'date-fns';
import '../../styles/TeacherAbsences.css';

function TeacherAbsences({ user }) {
  const [classId, setClassId] = useState(null);
  const [students, setStudents] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [absences, setAbsences] = useState({});
  const [reasons, setReasons] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const absenceReasons = {
    'Б': 'Болезнь',
    'РВК': 'Военкомат',
    'З': 'Заявление',
    'Пр': 'Приказ',
    'П': 'Прогул',
    'Д': 'Дежурство'
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const teacherDoc = await getDoc(doc(db, 'users', user.uid));
        if (teacherDoc.exists()) {
          const cId = teacherDoc.data().classId;
          setClassId(cId);

          const studentsSnap = await getDocs(
            query(collection(db, 'students'), where('classId', '==', cId))
          );
          setStudents(
            studentsSnap.docs
              .map(doc => ({ id: doc.id, ...doc.data() }))
              .sort((a, b) => a.lastName.localeCompare(b.lastName))
          );
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchData();
  }, [user]);

  const handleReasonSelect = (studentId, day, reason) => {
    const dateKey = `${selectedMonth}-${String(day).padStart(2, '0')}`;
    const key = `${studentId}_${dateKey}`;
    setReasons(prev => ({
      ...prev,
      [key]: reason
    }));
  };

  const handleSaveAbsences = async () => {
    try {
      for (const [key, reason] of Object.entries(reasons)) {
        const [studentId, dateStr] = key.split('_');
        const absenceRef = doc(db, 'absences', key);
        await setDoc(absenceRef, {
          studentId,
          date: dateStr,
          reason,
          classId,
          createdAt: new Date()
        });
      }
      setMessage('Пропуски сохранены успешно!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error saving absences:', error);
    }
  };

  if (loading) return <div className="spinner"></div>;

  const daysInMonth = getDaysInMonth(new Date(selectedMonth + '-01'));
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="section">
      <h2 className="section-title">Отчёт по пропускам</h2>

      {message && <div className="alert alert-success">{message}</div>}

      <div className="form-group">
        <label>Выберите месяц</label>
        <input
          type="month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
        />
      </div>

      <div className="absences-table-wrapper">
        <table className="table absences-table">
          <thead>
            <tr>
              <th>ФИО ученика</th>
              {days.map(day => (
                <th key={day} className="day-header">{day}</th>
              ))}
              <th>Итого</th>
            </tr>
          </thead>
          <tbody>
            {students.map(student => {
              let totalAbsences = 0;
              const studentAbsences = days.map(day => {
                const dateKey = `${selectedMonth}-${String(day).padStart(2, '0')}`;
                const key = `${student.id}_${dateKey}`;
                const reason = reasons[key];
                if (reason) totalAbsences++;
                return { day, key, reason };
              });

              return (
                <tr key={student.id}>
                  <td className="student-name">{student.lastName} {student.firstName}</td>
                  {studentAbsences.map(({ day, key, reason }) => (
                    <td
                      key={day}
                      className={`absence-cell ${reason ? 'has-reason' : ''}`}
                      style={{
                        backgroundColor: reason ? '#16a34a' : 'transparent'
                      }}
                    >
                      <select
                        value={reason || ''}
                        onChange={(e) => handleReasonSelect(student.id, day, e.target.value)}
                        className="reason-select"
                      >
                        <option value="">—</option>
                        {Object.entries(absenceReasons).map(([code, label]) => (
                          <option key={code} value={code}>{code}</option>
                        ))}
                      </select>
                    </td>
                  ))}
                  <td className="total-cell">{totalAbsences}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="legend">
        <h4>Коды причин пропусков:</h4>
        <ul>
          {Object.entries(absenceReasons).map(([code, label]) => (
            <li key={code}><strong>{code}</strong> — {label}</li>
          ))}
        </ul>
      </div>

      <div className="action-buttons">
        <button className="btn-primary" onClick={handleSaveAbsences}>
          💾 Сохранить отчёт
        </button>
      </div>
    </div>
  );
}

export default TeacherAbsences;
