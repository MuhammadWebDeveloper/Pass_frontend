// src/pages/inspections/components/CameraModal.jsx
import React, { useState, useRef, useEffect } from 'react';

const CameraModal = ({ isOpen, field, onCapture, onCancel }) => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [stream, setStream] = useState(null);
    const [capturedPhoto, setCapturedPhoto] = useState(null);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [flash, setFlash] = useState(false);
    const [cameraFacing, setCameraFacing] = useState('environment'); // 'environment' or 'user'
    const [photoCount, setPhotoCount] = useState(0);

    // Field name mapping for display
    const fieldNameMap = {
        'foundationType_photo': 'Foundation Type',
        'plinthProtection_photo': 'Plinth Protection',
        'foundationCracks_photo': 'Foundation Cracks',
        'soilErosion_photo': 'Soil Erosion',
        'dpc_photo': 'Damp Proof Course',
        'contactCard_photo': 'Contact Card',
        'siteLocation_photo': 'Site Location',
        'crackWidth_photo': 'Crack Width Measurement',
        'earthPit_photo': 'Earth Pit',
        'dbLabelling_photo': 'Distribution Board',
        'default': 'Inspection'
    };

    const getFieldDisplayName = () => {
        return fieldNameMap[field] || fieldNameMap['default'];
    };

    // Initialize camera when modal opens
    useEffect(() => {
        if (isOpen) {
            startCamera();
            document.body.style.overflow = 'hidden'; // Prevent scrolling
        } else {
            stopCamera();
            document.body.style.overflow = 'auto';
        }

        return () => {
            stopCamera();
            document.body.style.overflow = 'auto';
        };
    }, [isOpen, cameraFacing]);

    const startCamera = async () => {
        try {
            setIsLoading(true);
            setError('');

            // Stop any existing stream
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }

            // Get camera constraints
            const constraints = {
                video: {
                    facingMode: cameraFacing,
                    width: { ideal: 1920 },
                    height: { ideal: 1080 }
                },
                audio: false
            };

            const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
            setStream(mediaStream);

            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }

            setError('');
        } catch (err) {
            console.error('Camera Error:', err);
            handleCameraError(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCameraError = (err) => {
        let errorMessage = 'Unable to access camera. ';

        switch (err.name) {
            case 'NotAllowedError':
                errorMessage += 'Camera permission was denied. Please allow camera access in your browser settings.';
                break;
            case 'NotFoundError':
                errorMessage += 'No camera found on this device.';
                break;
            case 'NotReadableError':
                errorMessage += 'Camera is already in use by another application.';
                break;
            case 'OverconstrainedError':
                errorMessage += 'Camera does not support requested constraints.';
                break;
            default:
                errorMessage += 'Please check your camera connection and permissions.';
        }

        setError(errorMessage);
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => {
                track.stop();
            });
            setStream(null);
        }
        setCapturedPhoto(null);
    };

    const capturePhoto = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;

        if (!video || !canvas) return;

        try {
            // Set canvas dimensions to match video
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            // Draw video frame to canvas
            const ctx = canvas.getContext('2d');
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            // Add timestamp overlay
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(10, canvas.height - 40, 300, 30);

            ctx.fillStyle = 'white';
            ctx.font = '14px Arial';
            ctx.fillText(`Inspection: ${getFieldDisplayName()}`, 20, canvas.height - 22);
            ctx.fillText(new Date().toLocaleString(), 20, canvas.height - 5);

            // Convert to data URL
            const photoData = canvas.toDataURL('image/jpeg', 0.85);
            setCapturedPhoto(photoData);

            // Flash effect
            setFlash(true);
            setTimeout(() => setFlash(false), 200);

            // Increment photo count
            setPhotoCount(prev => prev + 1);

        } catch (err) {
            console.error('Capture Error:', err);
            setError('Failed to capture photo. Please try again.');
        }
    };

    const switchCamera = () => {
        setCameraFacing(prev => prev === 'environment' ? 'user' : 'environment');
    };

    const retakePhoto = () => {
        setCapturedPhoto(null);
    };

    const savePhoto = () => {
        if (capturedPhoto) {
            onCapture(capturedPhoto);
            resetCamera();
        }
    };

    const resetCamera = () => {
        setCapturedPhoto(null);
        setPhotoCount(0);
    };

    const downloadPhoto = () => {
        if (!capturedPhoto) return;

        const link = document.createElement('a');
        link.href = capturedPhoto;
        link.download = `inspection_${field}_${Date.now()}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleClose = () => {
        resetCamera();
        onCancel();
    };

    if (!isOpen) return null;

    return (
        <div className="camera-modal-overlay">
            <div className="camera-modal">
                {/* Modal Header */}
                <div className="camera-header">
                    <div className="header-left">
                        <h3>📸 Take Photo</h3>
                        <p className="field-name">{getFieldDisplayName()}</p>
                    </div>
                    <button
                        onClick={handleClose}
                        className="close-button"
                        aria-label="Close camera"
                    >
                        ✕
                    </button>
                </div>

                {/* Camera Preview Area */}
                <div className="camera-preview-container">
                    {isLoading ? (
                        <div className="camera-loading">
                            <div className="loading-spinner"></div>
                            <p>Initializing camera...</p>
                        </div>
                    ) : error ? (
                        <div className="camera-error">
                            <div className="error-icon">📷❌</div>
                            <h4>Camera Error</h4>
                            <p>{error}</p>
                            <div className="error-actions">
                                <button onClick={startCamera} className="retry-button">
                                    🔄 Retry Camera
                                </button>
                                <button onClick={handleClose} className="cancel-button">
                                    Cancel
                                </button>
                            </div>
                        </div>
                    ) : capturedPhoto ? (
                        <div className="captured-preview">
                            <img
                                src={capturedPhoto}
                                alt="Captured"
                                className="captured-image"
                            />
                            <div className="captured-overlay">
                                <span className="overlay-text">Preview</span>
                            </div>
                        </div>
                    ) : (
                        <div className="live-preview">
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                className="video-preview"
                            />
                            <div className="viewfinder">
                                <div className="viewfinder-frame">
                                    <div className="frame-corner top-left"></div>
                                    <div className="frame-corner top-right"></div>
                                    <div className="frame-corner bottom-left"></div>
                                    <div className="frame-corner bottom-right"></div>
                                </div>
                                <div className="viewfinder-text">
                                    Align within frame
                                </div>
                            </div>
                            {flash && <div className="flash-effect"></div>}
                        </div>
                    )}

                    {/* Hidden canvas for photo processing */}
                    <canvas ref={canvasRef} style={{ display: 'none' }} />
                </div>

                {/* Camera Controls */}
                <div className="camera-controls">
                    {error ? null : capturedPhoto ? (
                        // Photo Preview Controls
                        <div className="preview-controls">
                            <button
                                onClick={retakePhoto}
                                className="control-button retake-button"
                            >
                                <span className="button-icon">↻</span>
                                <span className="button-text">Retake</span>
                            </button>

                            <button
                                onClick={downloadPhoto}
                                className="control-button download-button"
                            >
                                <span className="button-icon">📥</span>
                                <span className="button-text">Download</span>
                            </button>

                            <button
                                onClick={savePhoto}
                                className="control-button save-button"
                            >
                                <span className="button-icon">💾</span>
                                <span className="button-text">Save Photo</span>
                            </button>
                        </div>
                    ) : (
                        // Live Camera Controls
                        <div className="live-controls">
                            <button
                                onClick={switchCamera}
                                className="control-button switch-button"
                                aria-label="Switch camera"
                            >
                                <span className="button-icon">🔄</span>
                            </button>

                            <button
                                onClick={capturePhoto}
                                className="capture-button"
                                aria-label="Take photo"
                            >
                                <div className="capture-circle"></div>
                            </button>

                            <button
                                onClick={handleClose}
                                className="control-button cancel-button"
                            >
                                <span className="button-icon">✕</span>
                                <span className="button-text">Cancel</span>
                            </button>
                        </div>
                    )}
                </div>

                {/* Photo Counter */}
                {photoCount > 0 && !capturedPhoto && (
                    <div className="photo-counter">
                        <span className="counter-icon">📸</span>
                        <span className="counter-text">{photoCount} photo{photoCount !== 1 ? 's' : ''} taken</span>
                    </div>
                )}

                {/* Camera Tips */}
                <div className="camera-tips">
                    <h5>📋 Camera Tips:</h5>
                    <ul>
                        <li>Ensure good lighting for clear photos</li>
                        <li>Hold camera steady when capturing</li>
                        <li>Include scale/ruler for measurements</li>
                        <li>Capture from multiple angles if needed</li>
                        <li>Check photo clarity before saving</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default CameraModal;