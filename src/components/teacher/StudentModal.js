import React, { useState, useEffect } from 'react';
import '../../styles/Modal.css';

function StudentModal({ student, onSave, onClose }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    patronymic: '',
    dateOfBirth: '',
    actualAddress: '',
    passportAddress: '',
    parentName: '',
    parentPhone: '',
    siblings: '',
    photoUrl: ''
  });

  useEffect(() => {
    if (student) {
      setFormData(student);
    }
  }, [student]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <div className="modal-header">
          {student ? 'Редактировать ученика' : 'Добавить ученика'}
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Фамилия</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Имя</label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Отчество</label>
            <input
              type="text"
              name="patronymic"
              value={formData.patronymic}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Дата рождения</label>
            <input
              type="date"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Адрес (фактический)</label>
            <textarea
              name="actualAddress"
              value={formData.actualAddress}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Адрес по паспорту</label>
            <textarea
              name="passportAddress"
              value={formData.passportAddress}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>ФИО родителя</label>
            <input
              type="text"
              name="parentName"
              value={formData.parentName}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Телефон родителя</label>
            <input
              type="tel"
              name="parentPhone"
              value={formData.parentPhone}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Братья/сёстры</label>
            <textarea
              name="siblings"
              value={formData.siblings}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>URL фото</label>
            <input
              type="url"
              name="photoUrl"
              value={formData.photoUrl}
              onChange={handleChange}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="btn-primary">
              Сохранить
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default StudentModal;
