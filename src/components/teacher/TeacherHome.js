import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';

function TeacherHome({ user }) {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const teacherDoc = await getDoc(doc(db, 'users', user.uid));
        if (teacherDoc.exists()) {
          const classId = teacherDoc.data().classId;

          const studentsSnap = await getDocs(
            query(collection(db, 'students'), where('classId', '==', classId))
          );
          setStudents(studentsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

          const subjectsSnap = await getDocs(
            query(collection(db, 'subjects'), where('classId', '==', classId))
          );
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
      <h2 className="section-title">Кабинет мастера</h2>

      <div className="grid">
        <div className="card">
          <div className="card-title">Учащихся в классе</div>
          <div className="card-value">{students.length}</div>
        </div>
        <div className="card">
          <div className="card-title">Предметов</div>
          <div className="card-value">{subjects.length}</div>
        </div>
      </div>

      <div className="section">
        <h3 className="section-title">Список учащихся</h3>
        <table className="table">
          <thead>
            <tr>
              <th>ФИО</th>
              <th>Дата рождения</th>
              <th>Контакт</th>
            </tr>
          </thead>
          <tbody>
            {students.map(student => (
              <tr key={student.id}>
                <td>{student.lastName} {student.firstName}</td>
                <td>{student.dateOfBirth}</td>
                <td>{student.parentPhone}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TeacherHome;
