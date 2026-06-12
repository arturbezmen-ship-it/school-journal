import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, query, where, getDocs, doc, getDoc, addDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import StudentModal from './StudentModal';
import '../../styles/TeacherStudents.css';

function TeacherStudents({ user }) {
  const [students, setStudents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [classId, setClassId] = useState(null);
  const [loading, setLoading] = useState(true);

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
        console.error('Error fetching students:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchData();
  }, [user]);

  const handleAddStudent = async (studentData) => {
    try {
      if (editingStudent) {
        await updateDoc(doc(db, 'students', editingStudent.id), studentData);
      } else {
        await addDoc(collection(db, 'students'), {
          ...studentData,
          classId,
          createdAt: new Date()
        });
      }
      setShowModal(false);
      setEditingStudent(null);
      // Перезагрузить список студентов
      const studentsSnap = await getDocs(
        query(collection(db, 'students'), where('classId', '==', classId))
      );
      setStudents(
        studentsSnap.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .sort((a, b) => a.lastName.localeCompare(b.lastName))
      );
    } catch (error) {
      console.error('Error saving student:', error);
    }
  };

  const handleDeleteStudent = async (studentId) => {
    if (window.confirm('Вы уверены, что хотите удалить этого ученика?')) {
      try {
        await deleteDoc(doc(db, 'students', studentId));
        setStudents(students.filter(s => s.id !== studentId));
      } catch (error) {
        console.error('Error deleting student:', error);
      }
    }
  };

  if (loading) return <div className="spinner"></div>;

  return (
    <div className="section">
      <div className="section-header">
        <h2 className="section-title">Управление учащимися</h2>
        <button
          className="btn-primary"
          onClick={() => {
            setEditingStudent(null);
            setShowModal(true);
          }}
        >
          + Добавить ученика
        </button>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>ФИО</th>
            <th>Дата рождения</th>
            <th>Адрес (факт.)</th>
            <th>Телефон родителя</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          {students.map(student => (
            <tr key={student.id}>
              <td>{student.lastName} {student.firstName} {student.patronymic}</td>
              <td>{student.dateOfBirth}</td>
              <td>{student.actualAddress}</td>
              <td>{student.parentPhone}</td>
              <td>
                <button
                  className="btn-secondary"
                  onClick={() => {
                    setEditingStudent(student);
                    setShowModal(true);
                  }}
                >
                  ✏️ Редактировать
                </button>
                <button
                  className="btn-danger"
                  onClick={() => handleDeleteStudent(student.id)}
                >
                  🗑️ Удалить
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <StudentModal
          student={editingStudent}
          onSave={handleAddStudent}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}

export default TeacherStudents;
