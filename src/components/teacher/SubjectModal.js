import React, { useState, useEffect } from 'react';
import '../../styles/Modal.css';

function SubjectModal({ subject, onSave, onClose }) {
  const [formData, setFormData] = useState({
    name: ''
  });

  useEffect(() => {
    if (subject) {
      setFormData(subject);
    }
  }, [subject]);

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
          {subject ? 'Редактировать предмет' : 'Добавить предмет'}
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Название предмета</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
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

export default SubjectModal;
