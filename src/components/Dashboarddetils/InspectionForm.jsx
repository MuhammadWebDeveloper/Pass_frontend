import React from 'react';
import '../styles/Dashboard/InspectionForm.css';

const InspectionForm = ({
  isOpen,
  onClose,
  formData,
  onFormChange,
  clients,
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
            {isEditing ? 'Edit Inspection' : 'Create New Inspection'}
          </h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="inspectionClient" className="form-label">
              Client *
            </label>
            <select
              id="inspectionClient"
              className="form-select"
              value={formData.clientId}
              onChange={(e) => onFormChange({...formData, clientId: e.target.value})}
              required
            >
              <option value="">Select Client</option>
              {clients.map(client => (
                <option key={client._id} value={client._id}>
                  {client.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="propertyAddress" className="form-label">
              Property Address *
            </label>
            <input
              id="propertyAddress"
              type="text"
              className="form-input"
              value={formData.propertyAddress}
              onChange={(e) => onFormChange({...formData, propertyAddress: e.target.value})}
              placeholder="Enter property address"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="inspectionType" className="form-label">
              Inspection Type
            </label>
            <select
              id="inspectionType"
              className="form-select"
              value={formData.inspectionType}
              onChange={(e) => onFormChange({...formData, inspectionType: e.target.value})}
            >
              <option value="full">Full Building Inspection</option>
              <option value="civil">Civil Inspection</option>
              <option value="plumbing">Plumbing Inspection</option>
              <option value="electrical">Electrical Inspection</option>
              <option value="roof">Roof Inspection</option>
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="scheduledDate" className="form-label">
              Scheduled Date
            </label>
            <input
              id="scheduledDate"
              type="date"
              className="form-input"
              value={formData.scheduledDate}
              onChange={(e) => onFormChange({...formData, scheduledDate: e.target.value})}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="inspectionNotes" className="form-label">
              Notes
            </label>
            <textarea
              id="inspectionNotes"
              className="form-textarea"
              value={formData.notes}
              onChange={(e) => onFormChange({...formData, notes: e.target.value})}
              placeholder="Inspection notes"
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

export default InspectionForm;