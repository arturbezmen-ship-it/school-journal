import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';

function ParentGrades({ user }) {
  const [grades, setGrades] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const parentDoc = await getDoc(doc(db, 'users', user.uid));
        if (parentDoc.exists() && parentDoc.data().childId) {
          const childId = parentDoc.data().childId;

          const gradesQuery = query(
            collection(db, 'grades'),
            where('studentId', '==', childId)
          );
          const gradesSnap = await getDocs(gradesQuery);
          setGrades(gradesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

          const subjectsSnap = await getDocs(collection(db, 'subjects'));
          setSubjects(subjectsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchData();
  }, [user]);

  if (loading) return <div className="spinner"></div>;

  return (
    <div className="section">
      <h2 className="section-title">Оценки и замечания</h2>
      
      <div className="form-group">
        <label>Выберите предмет:</label>
        <select
          value={selectedSubject || ''}
          onChange={(e) => setSelectedSubject(e.target.value)}
        >
          <option value="">Все предметы</option>
          {subjects.map(subject => (
            <option key={subject.id} value={subject.id}>{subject.name}</option>
          ))}
        </select>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Дата</th>
            <th>Предмет</th>
            <th>Оценка</th>
            <th>Статус</th>
          </tr>
        </thead>
        <tbody>
          {grades
            .filter(g => !selectedSubject || g.subjectId === selectedSubject)
            .map(grade => {
              const subject = subjects.find(s => s.id === grade.subjectId);
              return (
                <tr key={grade.id}>
                  <td>{new Date(grade.date?.toDate?.()).toLocaleDateString('ru-RU')}</td>
                  <td>{subject?.name}</td>
                  <td>{grade.grade || '—'}</td>
                  <td>{grade.absence ? '🔴 Пропуск' : '✅ Присутствует'}</td>
                </tr>
              );
            })}
        </tbody>
      </table>
    </div>
  );
}

export default ParentGrades;
