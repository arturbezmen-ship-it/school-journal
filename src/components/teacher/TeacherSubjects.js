import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, query, where, getDocs, doc, getDoc, addDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import SubjectModal from './SubjectModal';

function TeacherSubjects({ user }) {
  const [subjects, setSubjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [classId, setClassId] = useState(null);
  const [loading, setLoading] = useState(true);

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
        }
      } catch (error) {
        console.error('Error fetching subjects:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchData();
  }, [user]);

  const handleAddSubject = async (subjectData) => {
    try {
      if (editingSubject) {
        await updateDoc(doc(db, 'subjects', editingSubject.id), subjectData);
      } else {
        await addDoc(collection(db, 'subjects'), {
          ...subjectData,
          classId,
          createdAt: new Date()
        });
      }
      setShowModal(false);
      setEditingSubject(null);
      
      const subjectsSnap = await getDocs(
        query(collection(db, 'subjects'), where('classId', '==', classId))
      );
      setSubjects(subjectsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error('Error saving subject:', error);
    }
  };

  const handleDeleteSubject = async (subjectId) => {
    if (window.confirm('Вы уверены, что хотите удалить этот предмет?')) {
      try {
        await deleteDoc(doc(db, 'subjects', subjectId));
        setSubjects(subjects.filter(s => s.id !== subjectId));
      } catch (error) {
        console.error('Error deleting subject:', error);
      }
    }
  };

  if (loading) return <div className="spinner"></div>;

  return (
    <div className="section">
      <div className="section-header">
        <h2 className="section-title">Управление предметами</h2>
        <button
          className="btn-primary"
          onClick={() => {
            setEditingSubject(null);
            setShowModal(true);
          }}
        >
          + Добавить предмет
        </button>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Название</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          {subjects.map(subject => (
            <tr key={subject.id}>
              <td>{subject.name}</td>
              <td>
                <button
                  className="btn-secondary"
                  onClick={() => {
                    setEditingSubject(subject);
                    setShowModal(true);
                  }}
                >
                  ✏️ Редактировать
                </button>
                <button
                  className="btn-danger"
                  onClick={() => handleDeleteSubject(subject.id)}
                >
                  🗑️ Удалить
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <SubjectModal
          subject={editingSubject}
          onSave={handleAddSubject}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}

export default TeacherSubjects;
