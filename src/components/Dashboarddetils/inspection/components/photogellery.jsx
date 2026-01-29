// src/pages/inspections/components/PhotoGallery.jsx
import React, { useState } from 'react';

const PhotoGallery = ({ photos, title }) => {
    const [selectedPhoto, setSelectedPhoto] = useState(null);
    const [currentIndex, setCurrentIndex] = useState(0);

    if (!photos || Object.keys(photos).length === 0) {
        return (
            <div className="photo-gallery-empty">
                <div className="empty-icon">📸</div>
                <p>No photos available</p>
            </div>
        );
    }

    const allPhotos = [];
    Object.entries(photos).forEach(([field, photoList]) => {
        photoList.forEach((photo, index) => {
            allPhotos.push({
                url: photo,
                field: field.replace(/_/g, ' ').replace(/_photo/g, ''),
                index: index + 1
            });
        });
    });

    const openPhoto = (photo, index) => {
        setSelectedPhoto(photo);
        setCurrentIndex(index);
    };

    const closePhoto = () => {
        setSelectedPhoto(null);
        setCurrentIndex(0);
    };

    const goToPrev = () => {
        const newIndex = (currentIndex - 1 + allPhotos.length) % allPhotos.length;
        setSelectedPhoto(allPhotos[newIndex]);
        setCurrentIndex(newIndex);
    };

    const goToNext = () => {
        const newIndex = (currentIndex + 1) % allPhotos.length;
        setSelectedPhoto(allPhotos[newIndex]);
        setCurrentIndex(newIndex);
    };

    const downloadPhoto = (photoUrl, field, index) => {
        const link = document.createElement('a');
        link.href = photoUrl;
        link.download = `inspection_${field}_${index}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="photo-gallery">
            {title && <h3 className="gallery-title">{title}</h3>}

            <div className="gallery-stats">
                <span className="stat-item">📸 {allPhotos.length} photos</span>
                <span className="stat-item">📁 {Object.keys(photos).length} categories</span>
            </div>

            <div className="photo-categories">
                {Object.entries(photos).map(([field, photoList]) => (
                    photoList.length > 0 && (
                        <div key={field} className="photo-category">
                            <h4 className="category-title">
                                {field.replace(/_/g, ' ').replace(/_photo/g, '').toUpperCase()}
                                <span className="photo-count">({photoList.length})</span>
                            </h4>
                            <div className="category-photos">
                                {photoList.map((photo, index) => (
                                    <div
                                        key={index}
                                        className="photo-thumbnail-container"
                                        onClick={() => openPhoto(
                                            { url: photo, field, index: index + 1 },
                                            allPhotos.findIndex(p => p.url === photo)
                                        )}
                                    >
                                        <img
                                            src={photo}
                                            alt={`${field} ${index + 1}`}
                                            className="photo-thumbnail"
                                        />
                                        <div className="photo-overlay">
                                            <span className="photo-number">{index + 1}</span>
                                            <button
                                                className="download-btn"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    downloadPhoto(photo, field, index + 1);
                                                }}
                                            >
                                                📥
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )
                ))}
            </div>

            {/* Photo Modal */}
            {selectedPhoto && (
                <div className="photo-modal-overlay" onClick={closePhoto}>
                    <div className="photo-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{selectedPhoto.field.toUpperCase()} - Photo {selectedPhoto.index}</h3>
                            <button onClick={closePhoto} className="close-btn">✕</button>
                        </div>
                        <div className="modal-content">
                            <img
                                src={selectedPhoto.url}
                                alt={`${selectedPhoto.field} ${selectedPhoto.index}`}
                                className="modal-photo"
                            />
                            <div className="modal-controls">
                                <button onClick={goToPrev} className="nav-btn prev-btn">←</button>
                                <span className="photo-counter">
                                    {currentIndex + 1} / {allPhotos.length}
                                </span>
                                <button onClick={goToNext} className="nav-btn next-btn">→</button>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button
                                onClick={() => downloadPhoto(selectedPhoto.url, selectedPhoto.field, selectedPhoto.index)}
                                className="download-full-btn"
                            >
                                📥 Download Photo
                            </button>
                            <button
                                onClick={() => window.open(selectedPhoto.url, '_blank')}
                                className="open-full-btn"
                            >
                                🔍 Open Full Size
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PhotoGallery;