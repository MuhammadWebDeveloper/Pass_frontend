// src/pages/inspections/components/BasicInfoSection.jsx
import React, { useState, useEffect } from 'react';
import { buildingTypes, generateClientId, inspectionTypes } from '../datapersistance';
const BasicInfoSection = ({ formData, photos, onInputChange, onOpenCamera }) => {
    const [basicInfo, setBasicInfo] = useState({
        clientName: '',
        clientId: '',
        contactNumber: '',
        email: '',
        siteName: '',
        location: '',
        buildingType: '',
        floors: '',
        constructionYear: '',
        inspectionType: 'Full Building Inspection',
        inspectionDate: new Date().toISOString().split('T')[0],
        inspectorId: `INSP-${Math.floor(1000 + Math.random() * 9000)}`
    });

    // Initialize with formData if available
    useEffect(() => {
        if (formData?.basicInfo) {
            setBasicInfo(prev => ({
                ...prev,
                ...formData.basicInfo
            }));
        }
    }, [formData]);

    const handleChange = (field, value) => {
        const updated = { ...basicInfo, [field]: value };
        setBasicInfo(updated);
        onInputChange('basicInfo', null, updated);
    };

    const handleGenerateClientId = () => {
        const id = generateClientId();
        handleChange('clientId', id);
    };

    const handleGenerateInspectorId = () => {
        const id = `INSP-${Math.floor(1000 + Math.random() * 9000)}`;
        handleChange('inspectorId', id);
    };

    const handleCameraClick = (field) => {
        onOpenCamera(`${field}_photo`);
    };

    // Check if all required fields are filled
    const isSectionComplete = () => {
        const requiredFields = [
            'clientName',
            'contactNumber',
            'siteName',
            'location',
            'buildingType',
            'floors',
            'constructionYear'
        ];

        return requiredFields.every(field => basicInfo[field] && basicInfo[field].trim() !== '');
    };

    return (
        <div className="basic-info-section">
            <div className="section-header">
                <h3>🔸 Screen 1: Basic Information (Auto-fill)</h3>
                <div className={`completion-badge ${isSectionComplete() ? 'complete' : 'incomplete'}`}>
                    {isSectionComplete() ? '✅ Complete' : '📝 Incomplete'}
                </div>
            </div>

            <div className="form-grid">
                {/* Client Information Column */}
                <div className="form-column">
                    <div className="form-group-card">
                        <h4>👤 Client Information</h4>

                        <div className="form-group">
                            <label htmlFor="clientName">
                                Client Name <span className="required">*</span>
                            </label>
                            <input
                                id="clientName"
                                type="text"
                                value={basicInfo.clientName}
                                onChange={(e) => handleChange('clientName', e.target.value)}
                                placeholder="Enter client full name"
                                required
                                className="form-input"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="clientId">Client ID</label>
                            <div className="input-with-action">
                                <input
                                    id="clientId"
                                    type="text"
                                    value={basicInfo.clientId}
                                    onChange={(e) => handleChange('clientId', e.target.value)}
                                    placeholder="Will auto-generate"
                                    className="form-input"
                                    readOnly
                                />
                                <button
                                    type="button"
                                    onClick={handleGenerateClientId}
                                    className="action-button generate-btn"
                                >
                                    Generate ID
                                </button>
                            </div>
                            <small className="input-hint">Unique identifier for the client</small>
                        </div>

                        <div className="form-group">
                            <label htmlFor="contactNumber">
                                Contact Number <span className="required">*</span>
                            </label>
                            <input
                                id="contactNumber"
                                type="tel"
                                value={basicInfo.contactNumber}
                                onChange={(e) => handleChange('contactNumber', e.target.value)}
                                placeholder="+92 XXX XXXXXXX"
                                required
                                className="form-input"
                            />
                            <button
                                type="button"
                                onClick={() => handleCameraClick('contactCard')}
                                className="camera-action-btn"
                            >
                                📸 Take Photo of ID Card
                            </button>
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Email Address</label>
                            <input
                                id="email"
                                type="email"
                                value={basicInfo.email}
                                onChange={(e) => handleChange('email', e.target.value)}
                                placeholder="client@example.com"
                                className="form-input"
                            />
                        </div>
                    </div>
                </div>

                {/* Site Information Column */}
                <div className="form-column">
                    <div className="form-group-card">
                        <h4>🏢 Site Information</h4>

                        <div className="form-group">
                            <label htmlFor="siteName">
                                Site/Building Name <span className="required">*</span>
                            </label>
                            <input
                                id="siteName"
                                type="text"
                                value={basicInfo.siteName}
                                onChange={(e) => handleChange('siteName', e.target.value)}
                                placeholder="e.g., Skyline Tower, Gulberg Heights"
                                required
                                className="form-input"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="location">
                                Location/Address <span className="required">*</span>
                            </label>
                            <textarea
                                id="location"
                                value={basicInfo.location}
                                onChange={(e) => handleChange('location', e.target.value)}
                                placeholder="Full address with city, sector, and street"
                                rows="3"
                                required
                                className="form-textarea"
                            />
                            <button
                                type="button"
                                onClick={() => handleCameraClick('siteLocation')}
                                className="camera-action-btn"
                            >
                                📸 Take Photo of Location
                            </button>
                        </div>

                        <div className="form-group">
                            <label htmlFor="buildingType">
                                Building Type <span className="required">*</span>
                            </label>
                            <select
                                id="buildingType"
                                value={basicInfo.buildingType}
                                onChange={(e) => handleChange('buildingType', e.target.value)}
                                required
                                className="form-select"
                            >
                                <option value="">Select Building Type</option>
                                {buildingTypes.map(type => (
                                    <option key={type} value={type}>{type}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="floors">
                                Number of Floors <span className="required">*</span>
                            </label>
                            <input
                                id="floors"
                                type="number"
                                min="1"
                                max="100"
                                value={basicInfo.floors}
                                onChange={(e) => handleChange('floors', e.target.value)}
                                placeholder="e.g., 5"
                                required
                                className="form-input"
                            />
                        </div>
                    </div>
                </div>

                {/* Inspection Details Column */}
                <div className="form-column">
                    <div className="form-group-card">
                        <h4>📋 Inspection Details</h4>

                        <div className="form-group">
                            <label htmlFor="constructionYear">
                                Construction Year <span className="required">*</span>
                            </label>
                            <input
                                id="constructionYear"
                                type="number"
                                min="1900"
                                max={new Date().getFullYear()}
                                value={basicInfo.constructionYear}
                                onChange={(e) => handleChange('constructionYear', e.target.value)}
                                placeholder="YYYY"
                                required
                                className="form-input"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="inspectionType">Inspection Type</label>
                            <select
                                id="inspectionType"
                                value={basicInfo.inspectionType}
                                onChange={(e) => handleChange('inspectionType', e.target.value)}
                                className="form-select"
                            >
                                {inspectionTypes.map(type => (
                                    <option key={type} value={type}>{type}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="inspectionDate">Inspection Date</label>
                            <input
                                id="inspectionDate"
                                type="date"
                                value={basicInfo.inspectionDate}
                                onChange={(e) => handleChange('inspectionDate', e.target.value)}
                                required
                                className="form-input"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="inspectorId">Inspector ID</label>
                            <div className="input-with-action">
                                <input
                                    id="inspectorId"
                                    type="text"
                                    value={basicInfo.inspectorId}
                                    onChange={(e) => handleChange('inspectorId', e.target.value)}
                                    className="form-input"
                                    readOnly
                                />
                                <button
                                    type="button"
                                    onClick={handleGenerateInspectorId}
                                    className="action-button refresh-btn"
                                >
                                    🔄
                                </button>
                            </div>
                            <small className="input-hint">Auto-generated inspector identifier</small>
                        </div>

                        <div className="form-group">
                            <label>Reference Number</label>
                            <input
                                type="text"
                                value={`REF-${Date.now().toString().slice(-6)}`}
                                className="form-input readonly"
                                readOnly
                            />
                            <small className="input-hint">Auto-generated for tracking</small>
                        </div>
                    </div>
                </div>
            </div>

            {/* Photo Preview Section */}
            {(photos['contactCard_photo']?.length > 0 || photos['siteLocation_photo']?.length > 0) && (
                <div className="photo-preview-section">
                    <h4>📸 Photo Attachments</h4>
                    <div className="photo-preview-grid">
                        {photos['contactCard_photo']?.map((photo, index) => (
                            <div key={index} className="photo-preview-item">
                                <img
                                    src={photo}
                                    alt={`Contact Card ${index + 1}`}
                                    onClick={() => window.open(photo, '_blank')}
                                />
                                <div className="photo-label">Contact Card #{index + 1}</div>
                            </div>
                        ))}
                        {photos['siteLocation_photo']?.map((photo, index) => (
                            <div key={index} className="photo-preview-item">
                                <img
                                    src={photo}
                                    alt={`Site Location ${index + 1}`}
                                    onClick={() => window.open(photo, '_blank')}
                                />
                                <div className="photo-label">Site Location #{index + 1}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Summary Section */}
            <div className="summary-section">
                <h4>📊 Quick Summary</h4>
                <div className="summary-grid">
                    <div className="summary-item">
                        <span className="summary-label">Client:</span>
                        <span className={`summary-value ${basicInfo.clientName ? 'filled' : 'empty'}`}>
                            {basicInfo.clientName || 'Not set'}
                        </span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">Site:</span>
                        <span className={`summary-value ${basicInfo.siteName ? 'filled' : 'empty'}`}>
                            {basicInfo.siteName || 'Not set'}
                        </span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">Type:</span>
                        <span className={`summary-value ${basicInfo.buildingType ? 'filled' : 'empty'}`}>
                            {basicInfo.buildingType || 'Not set'}
                        </span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">Floors:</span>
                        <span className={`summary-value ${basicInfo.floors ? 'filled' : 'empty'}`}>
                            {basicInfo.floors || 'Not set'}
                        </span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">Location:</span>
                        <span className={`summary-value ${basicInfo.location ? 'filled' : 'empty'}`}>
                            {basicInfo.location ? `${basicInfo.location.substring(0, 30)}...` : 'Not set'}
                        </span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">Inspection:</span>
                        <span className="summary-value filled">
                            {basicInfo.inspectionType}
                        </span>
                    </div>
                </div>

                <div className="completion-status">
                    <div className="status-bar">
                        <div
                            className="status-fill"
                            style={{
                                width: `${isSectionComplete() ? 100 : Math.round((Object.values(basicInfo).filter(v => v && v.toString().trim() !== '').length / 10) * 100)}%`
                            }}
                        ></div>
                    </div>
                    <div className="status-text">
                        {isSectionComplete()
                            ? '✅ All required fields completed'
                            : `${Object.values(basicInfo).filter(v => v && v.toString().trim() !== '').length} of 10 fields filled`
                        }
                    </div>
                </div>
            </div>

            {/* Instructions */}
            <div className="instructions-box">
                <h5>📋 Instructions:</h5>
                <ul>
                    <li>Fields marked with <span className="required">*</span> are mandatory</li>
                    <li>Click camera buttons to attach photos for verification</li>
                    <li>Client ID will auto-generate for unique identification</li>
                    <li>Inspection date defaults to today (can be changed)</li>
                    <li>Complete all required fields before proceeding to next section</li>
                </ul>
            </div>
        </div>
    );
};

export default BasicInfoSection;