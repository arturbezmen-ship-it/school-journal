import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import '../../styles/ParentHome.css';

function ParentHome({ user }) {
  const [child, setChild] = useState(null);
  const [grades, setGrades] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [remarks, setRemarks] = useState([]);
  const [averageGrades, setAverageGrades] = useState({});
  const [overallAverage, setOverallAverage] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Получить профиль родителя
        const parentDoc = await getDoc(doc(db, 'users', user.uid));
        if (parentDoc.exists() && parentDoc.data().childId) {
          const childDoc = await getDoc(doc(db, 'students', parentDoc.data().childId));
          if (childDoc.exists()) {
            setChild(childDoc.data());

            // Получить оценки ребенка
            const gradesQuery = query(
              collection(db, 'grades'),
              where('studentId', '==', parentDoc.data().childId)
            );
            const gradesSnap = await getDocs(gradesQuery);
            const gradesData = gradesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setGrades(gradesData);

            // Получить замечания
            const remarksQuery = query(
              collection(db, 'remarks'),
              where('studentId', '==', parentDoc.data().childId)
            );
            const remarksSnap = await getDocs(remarksQuery);
            const remarksData = remarksSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setRemarks(remarksData);

            // Получить предметы
            const subjectsSnap = await getDocs(collection(db, 'subjects'));
            const subjectsData = subjectsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setSubjects(subjectsData);

            // Вычислить средние баллы
            const subjectAverages = {};
            let totalSum = 0;
            let totalCount = 0;

            subjectsData.forEach(subject => {
              const subjectGrades = gradesData.filter(g => g.subjectId === subject.id && g.grade);
              if (subjectGrades.length > 0) {
                const avg = subjectGrades.reduce((sum, g) => sum + g.grade, 0) / subjectGrades.length;
                subjectAverages[subject.id] = avg.toFixed(1);
                totalSum += subjectGrades.reduce((sum, g) => sum + g.grade, 0);
                totalCount += subjectGrades.length;
              }
            });

            setAverageGrades(subjectAverages);
            if (totalCount > 0) {
              setOverallAverage((totalSum / totalCount).toFixed(1));
            }
          }
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchData();
    }
  }, [user]);

  if (loading) return <div className="spinner"></div>;

  return (
    <div className="parent-home">
      {child && (
        <>
          <div className="student-card">
            <h2>Информация ��б ученике</h2>
            <div className="student-info">
              <div className="info-row">
                <span className="label">ФИО:</span>
                <span className="value">{child.lastName} {child.firstName} {child.patronymic}</span>
              </div>
              <div className="info-row">
                <span className="label">Класс:</span>
                <span className="value">{child.className}</span>
              </div>
              {child.photoUrl && (
                <div className="info-row">
                  <img src={child.photoUrl} alt="Фото" className="student-photo" />
                </div>
              )}
            </div>
          </div>

          <div className="grid">
            <div className="card">
              <div className="card-title">Средний балл</div>
              <div className="card-value">{overallAverage}</div>
              <div className="card-subtitle">по всем предметам</div>
            </div>
            <div className="card">
              <div className="card-title">Всего оценок</div>
              <div className="card-value">{grades.length}</div>
              <div className="card-subtitle">поставлено</div>
            </div>
            <div className="card">
              <div className="card-title">Замечания</div>
              <div className="card-value">{remarks.length}</div>
              <div className="card-subtitle">от мастера</div>
            </div>
          </div>

          <div className="section">
            <h3 className="section-title">Средние баллы по предметам</h3>
            <div className="grades-table">
              <table className="table">
                <thead>
                  <tr>
                    <th>Предмет</th>
                    <th>Средний балл</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map(subject => (
                    <tr key={subject.id}>
                      <td>{subject.name}</td>
                      <td className="grade-cell">{averageGrades[subject.id] || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="section">
            <h3 className="section-title">Последние замечания</h3>
            {remarks.length > 0 ? (
              <div className="remarks-list">
                {remarks.slice(-5).map(remark => (
                  <div key={remark.id} className="remark-item">
                    <div className="remark-date">{new Date(remark.createdAt?.toDate?.()).toLocaleDateString('ru-RU')}</div>
                    <div className="remark-text">{remark.text}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p>Замечаний нет</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default ParentHome;
