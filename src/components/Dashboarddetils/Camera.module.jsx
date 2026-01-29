import React, { useRef, useState, useEffect } from 'react';
import { FiCamera, FiX, FiRefreshCw, FiSave, FiTrash2, FiImage } from 'react-icons/fi';
import { MdOutlineSwitchCamera, MdOutlinePhotoCamera, MdOutlinePhotoLibrary } from 'react-icons/md';

const CameraCapture = ({ onCapture, onClose, maxPhotos = 10, initialPhotos = [], title = "Take Photos" }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [photos, setPhotos] = useState(initialPhotos);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [cameraFacing, setCameraFacing] = useState('environment');
  const [flashEffect, setFlashEffect] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Start camera when component mounts or camera facing changes
  useEffect(() => {
    startCamera();
  }, [cameraFacing]);

  const startCamera = async () => {
    try {
      setIsLoading(true);
      setError('');

      // Clean up any existing stream first
      if (stream) {
        stopCamera();
      }

      // Try different camera constraints
      const constraints = {
        video: {
          facingMode: cameraFacing,
          width: { min: 640, ideal: 1280, max: 1920 },
          height: { min: 480, ideal: 720, max: 1080 }
        },
        audio: false
      };

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;

        // Wait for video to load with timeout
        await new Promise((resolve, reject) => {
          if (!videoRef.current) return reject();

          const onLoaded = () => {
            videoRef.current.removeEventListener('loadedmetadata', onLoaded);
            resolve();
          };

          const timeout = setTimeout(() => {
            videoRef.current.removeEventListener('loadedmetadata', onLoaded);
            reject(new Error('Camera loading timeout'));
          }, 5000);

          videoRef.current.addEventListener('loadedmetadata', onLoaded);

          // Also resolve if video already has metadata
          if (videoRef.current.videoWidth > 0) {
            clearTimeout(timeout);
            resolve();
          }
        });
      }
    } catch (err) {
      console.error('Camera error:', err);
      setError(`Camera error: ${err.message || 'Please allow camera permissions and ensure camera is available.'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => {
        track.stop();
      });
      setStream(null);
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) {
      console.error('Video or canvas not ready');
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (video.videoWidth === 0 || video.videoHeight === 0) {
      console.error('Video not ready for capture');
      setError('Camera not ready. Please wait...');
      return;
    }

    // Flash effect
    setFlashEffect(true);
    setTimeout(() => setFlashEffect(false), 300);

    const context = canvas.getContext('2d');

    // Set canvas to video dimensions
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Get image data
    const photoData = canvas.toDataURL('image/jpeg', 0.85);
    const fileName = `photo_${Date.now()}.jpg`;

    const newPhoto = {
      id: Date.now() + Math.random(),
      dataUrl: photoData,
      fileName,
      timestamp: new Date().toISOString()
    };

    setPhotos(prev => [...prev, newPhoto]);
  };

  const deletePhoto = (id) => {
    setPhotos(prev => prev.filter(photo => photo.id !== id));
  };

  const switchCamera = () => {
    setCameraFacing(prev => prev === 'environment' ? 'user' : 'environment');
  };

  const handleSave = async () => {
    if (onCapture && photos.length > 0) {
      setIsSaving(true);
      try {
        await Promise.resolve(onCapture(photos));
      } catch (error) {
        console.error('Error saving photos:', error);
        setError('Failed to save photos. Please try again.');
      } finally {
        setIsSaving(false);
        handleClose();
      }
    }
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const promises = files.map(file => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          resolve({
            id: Date.now() + Math.random(),
            dataUrl: event.target.result,
            fileName: file.name,
            timestamp: new Date().toISOString()
          });
        };
        reader.onerror = () => {
          resolve(null);
        };
        reader.readAsDataURL(file);
      });
    });

    Promise.all(promises).then(newPhotos => {
      const validPhotos = newPhotos.filter(photo => photo !== null);
      if (photos.length + validPhotos.length <= maxPhotos) {
        setPhotos(prev => [...prev, ...validPhotos]);
      } else {
        const availableSlots = maxPhotos - photos.length;
        if (availableSlots > 0) {
          setPhotos(prev => [...prev, ...validPhotos.slice(0, availableSlots)]);
        } else {
          setError(`Maximum ${maxPhotos} photos allowed`);
          setTimeout(() => setError(''), 3000);
        }
      }
    });
  };

  // Add flash effect styles
  const flashStyles = {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'white',
    opacity: flashEffect ? 0.8 : 0,
    transition: 'opacity 0.3s',
    pointerEvents: 'none',
    zIndex: 2
  };

  return (
    <div style={styles.modalOverlay} onClick={handleClose}>
      <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={styles.modalHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FiCamera size={20} />
            <h3 style={{ margin: 0, fontSize: '18px' }}>{title}</h3>
            <span style={styles.counterBadge}>
              {photos.length}/{maxPhotos}
            </span>
          </div>
          <button
            onClick={handleClose}
            style={styles.closeButton}
            disabled={isSaving}
          >
            <FiX size={24} />
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div style={styles.errorContainer}>
            <span style={{ flex: 1 }}>{error}</span>
            <button
              onClick={startCamera}
              style={styles.retryButton}
              disabled={isSaving}
            >
              <FiRefreshCw /> Retry
            </button>
          </div>
        )}

        {/* Camera Preview */}
        <div style={styles.cameraPreview}>
          {isLoading ? (
            <div style={styles.loadingContainer}>
              <div style={styles.spinner}></div>
              <p>Initializing camera...</p>
            </div>
          ) : (
            <>
              <div style={styles.videoContainer}>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  style={styles.videoElement}
                />
                {/* Flash effect overlay */}
                <div style={flashStyles}></div>
              </div>
              <canvas ref={canvasRef} style={{ display: 'none' }} />

              {/* Camera Controls */}
              <div style={styles.controlsContainer}>
                <div style={styles.controlsRow}>
                  <button
                    onClick={switchCamera}
                    style={styles.iconButton}
                    disabled={isSaving || photos.length >= maxPhotos}
                    title="Switch camera"
                  >
                    <MdOutlineSwitchCamera size={24} />
                  </button>

                  <button
                    onClick={capturePhoto}
                    style={styles.captureButton}
                    disabled={isSaving || photos.length >= maxPhotos}
                    title="Take photo"
                  >
                    <div style={styles.captureButtonInner}>
                      <MdOutlinePhotoCamera size={32} />
                    </div>
                  </button>

                  <label
                    style={styles.iconButton}
                    title="Upload photos"
                  >
                    <MdOutlinePhotoLibrary size={24} />
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileUpload}
                      style={{ display: 'none' }}
                      disabled={isSaving || photos.length >= maxPhotos}
                    />
                  </label>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Photo Gallery */}
        {photos.length > 0 && (
          <div style={styles.galleryPanel}>
            <div style={styles.galleryHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiImage size={16} />
                <strong>Captured Photos</strong>
              </div>
              <span style={styles.photoCount}>
                {photos.length} photo{photos.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div style={styles.galleryGrid}>
              {photos.map((photo, index) => (
                <div key={photo.id} style={styles.photoThumbnail}>
                  <img
                    src={photo.dataUrl}
                    alt={`Photo ${index + 1}`}
                    style={styles.thumbnailImage}
                    onError={(e) => {
                      console.error('Image load error:', photo);
                      e.target.style.backgroundColor = '#f8f9fa';
                      e.target.style.display = 'flex';
                      e.target.style.alignItems = 'center';
                      e.target.style.justifyContent = 'center';
                      e.target.innerHTML = '<span style="color: #6c757d; font-size: 12px;">Failed to load</span>';
                    }}
                  />
                  <button
                    onClick={() => deletePhoto(photo.id)}
                    style={styles.deleteButton}
                    disabled={isSaving}
                    title="Delete photo"
                  >
                    <FiTrash2 size={12} />
                  </button>
                  <span style={styles.photoNumber}>#{index + 1}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div style={styles.actionBar}>
          <button
            onClick={handleClose}
            style={styles.cancelButton}
            disabled={isSaving}
          >
            <FiX /> Cancel
          </button>
          <button
            onClick={handleSave}
            style={{
              ...styles.saveButton,
              backgroundColor: photos.length === 0 ? '#ccc' : '#28a745',
              opacity: (photos.length === 0 || isSaving) ? 0.6 : 1,
              cursor: (photos.length === 0 || isSaving) ? 'not-allowed' : 'pointer'
            }}
            disabled={photos.length === 0 || isSaving}
          >
            {isSaving ? (
              <>
                <div style={styles.buttonSpinner}></div>
                Saving...
              </>
            ) : (
              <>
                <FiSave />
                Save {photos.length} Photo{photos.length !== 1 ? 's' : ''}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

// CSS Styles
const styles = {
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
    padding: '20px'
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: '12px',
    width: '100%',
    maxWidth: '800px',
    maxHeight: '90vh',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 10px 40px rgba(0,0,0,0.3)'
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 20px',
    backgroundColor: '#2c3e50',
    color: 'white',
    borderBottom: '1px solid #1a252f'
  },
  closeButton: {
    background: 'none',
    border: 'none',
    color: 'white',
    cursor: 'pointer',
    padding: '5px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.8,
    transition: 'opacity 0.2s'
  },
  counterBadge: {
    backgroundColor: '#28a745',
    color: 'white',
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 'bold',
    marginLeft: '10px'
  },
  errorContainer: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
    padding: '12px 20px',
    display: 'flex',
    alignItems: 'center',
    borderBottom: '1px solid #f5c6cb'
  },
  retryButton: {
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '4px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '14px',
    marginLeft: '10px'
  },
  cameraPreview: {
    position: 'relative',
    width: '100%',
    minHeight: '400px',
    backgroundColor: '#000',
    display: 'flex',
    flexDirection: 'column'
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '400px',
    color: 'white',
    gap: '15px'
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid rgba(255,255,255,0.3)',
    borderTopColor: 'white',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  },
  videoContainer: {
    position: 'relative',
    width: '100%',
    flex: 1,
    minHeight: '300px'
  },
  videoElement: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    backgroundColor: '#000'
  },
  controlsContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: '20px'
  },
  controlsRow: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '40px'
  },
  iconButton: {
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#2c3e50',
    transition: 'all 0.2s',
    ':hover': {
      backgroundColor: 'white',
      transform: 'scale(1.05)'
    }
  },
  captureButton: {
    width: '70px',
    height: '70px',
    borderRadius: '50%',
    backgroundColor: '#007bff',
    border: '3px solid white',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
    ':hover': {
      backgroundColor: '#0056b3',
      transform: 'scale(1.05)'
    }
  },
  captureButtonInner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white'
  },
  galleryPanel: {
    padding: '15px 20px',
    backgroundColor: '#f8f9fa',
    borderTop: '1px solid #dee2e6',
    maxHeight: '200px',
    overflowY: 'auto'
  },
  galleryHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px'
  },
  photoCount: {
    color: '#6c757d',
    fontSize: '14px'
  },
  galleryGrid: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap'
  },
  photoThumbnail: {
    position: 'relative',
    width: '80px',
    height: '80px',
    borderRadius: '8px',
    overflow: 'hidden',
    border: '2px solid #dee2e6'
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  deleteButton: {
    position: 'absolute',
    top: '5px',
    right: '5px',
    backgroundColor: 'rgba(220, 53, 69, 0.9)',
    color: 'white',
    border: 'none',
    borderRadius: '50%',
    width: '24px',
    height: '24px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '10px',
    padding: 0
  },
  photoNumber: {
    position: 'absolute',
    bottom: '5px',
    left: '5px',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    color: 'white',
    padding: '2px 6px',
    borderRadius: '4px',
    fontSize: '10px',
    fontWeight: 'bold'
  },
  actionBar: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '16px 20px',
    backgroundColor: '#f8f9fa',
    borderTop: '1px solid #dee2e6'
  },
  cancelButton: {
    padding: '10px 20px',
    borderRadius: '6px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: '500',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#6c757d',
    color: 'white',
    fontSize: '14px',
    transition: 'opacity 0.2s'
  },
  saveButton: {
    padding: '10px 20px',
    borderRadius: '6px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: '500',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: 'white',
    fontSize: '14px',
    transition: 'all 0.2s'
  },
  buttonSpinner: {
    width: '16px',
    height: '16px',
    border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: 'white',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginRight: '8px'
  }
};

// Add CSS animation
const styleSheet = document.createElement('style');
styleSheet.textContent = `
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
`;
document.head.appendChild(styleSheet);

export default CameraCapture;