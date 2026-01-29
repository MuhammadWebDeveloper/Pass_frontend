import React from 'react';
import '../styles/Dashboard/ClientForm.css';

const ClientForm = ({
  isOpen,
  onClose,
  formData,
  onFormChange,
  onSubmit,
  isEditing
}) => {
  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {isEditing ? 'Edit Client' : 'Add New Client'}
          </h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="clientName" className="form-label">
              Client Name *
            </label>
            <input
              id="clientName"
              type="text"
              className="form-input"
              value={formData.name}
              onChange={(e) => onFormChange({...formData, name: e.target.value})}
              placeholder="Enter client name"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="clientEmail" className="form-label">
              Email *
            </label>
            <input
              id="clientEmail"
              type="email"
              className="form-input"
              value={formData.email}
              onChange={(e) => onFormChange({...formData, email: e.target.value})}
              placeholder="Enter email address"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="clientPhone" className="form-label">
              Phone
            </label>
            <input
              id="clientPhone"
              type="tel"
              className="form-input"
              value={formData.phone}
              onChange={(e) => onFormChange({...formData, phone: e.target.value})}
              placeholder="Enter phone number"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="clientAddress" className="form-label">
              Address
            </label>
            <textarea
              id="clientAddress"
              className="form-textarea"
              value={formData.address}
              onChange={(e) => onFormChange({...formData, address: e.target.value})}
              placeholder="Enter address"
              rows="3"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="clientNotes" className="form-label">
              Notes
            </label>
            <textarea
              id="clientNotes"
              className="form-textarea"
              value={formData.notes}
              onChange={(e) => onFormChange({...formData, notes: e.target.value})}
              placeholder="Additional notes"
              rows="3"
            />
          </div>
          
          <div className="modal-actions">
            <button type="button" className="btn btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEditing ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClientForm;