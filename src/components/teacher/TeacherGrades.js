import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, query, where, getDocs, doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import '../../styles/TeacherGrades.css';

function TeacherGrades({ user }) {
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [grades, setGrades] = useState({});
  const [remarks, setRemarks] = useState({});
  const [classId, setClassId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const teacherDoc = await getDoc(doc(db, 'users', user.uid));
        if (teacherDoc.exists()) {
          const cId = teacherDoc.data().classId;
          setClassId(cId);

          const subjectsSnap = await getDocs(
            query(collection(db, 'subjects'), where('classId', '==', cId))
          );
          setSubjects(subjectsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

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

  useEffect(() => {
    const fetchGrades = async () => {
      if (!selectedSubject) return;

      try {
        const gradesSnap = await getDocs(
          query(
            collection(db, 'grades'),
            where('subjectId', '==', selectedSubject),
            where('date', '==', new Date(selectedDate))
          )
        );

        const gradesData = {};
        const remarksData = {};
        gradesSnap.docs.forEach(doc => {
          const data = doc.data();
          gradesData[data.studentId] = data.grade || '';
          remarksData[data.studentId] = data.remark || '';
        });
        setGrades(gradesData);
        setRemarks(remarksData);
      } catch (error) {
        console.error('Error fetching grades:', error);
      }
    };

    fetchGrades();
  }, [selectedSubject, selectedDate]);

  const handleGradeChange = (studentId, value) => {
    const gradeValue = parseInt(value);
    if (gradeValue >= 0 && gradeValue <= 10) {
      setGrades(prev => ({
        ...prev,
        [studentId]: gradeValue
      }));
    }
  };

  const handleRemarkChange = (studentId, value) => {
    setRemarks(prev => ({
      ...prev,
      [studentId]: value
    }));
  };

  const handleSaveGrades = async () => {
    try {
      for (const studentId of students.map(s => s.id)) {
        const gradeRef = doc(db, 'grades', `${selectedSubject}_${studentId}_${selectedDate}`);
        await setDoc(gradeRef, {
          subjectId: selectedSubject,
          studentId,
          date: new Date(selectedDate),
          grade: grades[studentId] || null,
          remark: remarks[studentId] || '',
          createdAt: new Date()
        });
      }
      setMessage('Оценки сохранены успешно!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error saving grades:', error);
      setMessage('Ошибка при сохранении оценок');
    }
  };

  if (loading) return <div className="spinner"></div>;

  return (
    <div className="section">
      <h2 className="section-title">Выставление оценок</h2>

      {message && <div className="alert alert-success">{message}</div>}

      <div className="controls">
        <div className="form-group">
          <label>Предмет</label>
          <select
            value={selectedSubject || ''}
            onChange={(e) => setSelectedSubject(e.target.value)}
          >
            <option value="">Выберите предмет</option>
            {subjects.map(subject => (
              <option key={subject.id} value={subject.id}>{subject.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Дата</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
      </div>

      {selectedSubject && (
        <div className="grades-container">
          <div className="students-list">
            <h3>Ученики (в алфавитном порядке)</h3>
            <ul>
              {students.map(student => (
                <li key={student.id} className="student-item">
                  {student.lastName} {student.firstName}
                </li>
              ))}
            </ul>
          </div>

          <div className="grades-table">
            <table className="table">
              <thead>
                <tr>
                  <th>ФИО ученика</th>
                  <th>Оценка (0-10)</th>
                  <th>Присутствие</th>
                </tr>
              </thead>
              <tbody>
                {students.map(student => (
                  <tr key={student.id}>
                    <td>{student.lastName} {student.firstName}</td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        max="10"
                        value={grades[student.id] || ''}
                        onChange={(e) => handleGradeChange(student.id, e.target.value)}
                        className="grade-input"
                      />
                    </td>
                    <td>
                      <input type="checkbox" defaultChecked />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="action-buttons">
        <button className="btn-primary" onClick={handleSaveGrades}>
          💾 Сохранить оценки
        </button>
      </div>
    </div>
  );
}

export default TeacherGrades;
