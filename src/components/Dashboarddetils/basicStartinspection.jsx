import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import {
    FiCamera,
    FiUpload,
    FiX,
    FiRefreshCw,
    FiSave,
    FiTrash2,
    FiArrowLeft,
    FiUser,
    FiMail,
    FiHome,
    FiLayers,
    FiCalendar,
    FiMapPin,
    FiMaximize,
    FiImage,
    FiCheck,
    FiCloud,
    FiAlertCircle
} from "react-icons/fi";
import {
    MdOutlinePhotoCamera,
    MdOutlineSwitchCamera,
    MdOutlinePhotoLibrary
} from "react-icons/md";
import "../styles/Dashboard/StartInspection.css";
// import {
//     uploadToCloudinary,
//     base64ToFile,
//     createInspectionFolderPath
// } from "../Dashboarddetils/basiccloudinary.jsx";

// Professional Camera Component with Cloudinary
const ProfessionalCameraModal = ({
    onCapture,
    onClose,
    maxPhotos = 10,
    title = "Take Photos",
    inspectionId = '',
    section = '',
    onUploadProgress
}) => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [stream, setStream] = useState(null);
    const [photos, setPhotos] = useState([]);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [cameraFacing, setCameraFacing] = useState('environment');
    const [flashEffect, setFlashEffect] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadedPhotos, setUploadedPhotos] = useState([]);
    const [failedUploads, setFailedUploads] = useState([]);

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
                // Wait for video to load
                await new Promise(resolve => {
                    if (videoRef.current) {
                        videoRef.current.onloadedmetadata = () => resolve();
                    }
                });
            }
        } catch (err) {
            console.error('Camera error:', err);
            setError('Camera access denied. Please allow camera permissions.');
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

        // Also clear video srcObject
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
    };

    const capturePhoto = () => {
        if (!videoRef.current || !canvasRef.current || !stream) return;

        // Flash effect
        setFlashEffect(true);
        setTimeout(() => setFlashEffect(false), 300);

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        const photoData = canvas.toDataURL('image/jpeg', 0.9);
        const fileName = `photo_${Date.now()}.jpg`;

        const newPhoto = {
            id: Date.now() + Math.random(),
            dataUrl: photoData,
            fileName,
            timestamp: new Date().toISOString(),
            uploaded: false,
            uploadError: null
        };

        setPhotos(prev => [...prev, newPhoto]);
    };

    const deletePhoto = (id) => {
        setPhotos(prev => prev.filter(photo => photo.id !== id));
        setUploadedPhotos(prev => prev.filter(photo => photo.id !== id));
        setFailedUploads(prev => prev.filter(photo => photo.id !== id));
    };

    const switchCamera = () => {
        setCameraFacing(prev => prev === 'environment' ? 'user' : 'environment');
    };

    const uploadPhotosToCloudinary = async () => {
        if (photos.length === 0) return [];

        setIsSaving(true);
        setUploadProgress(0);
        setUploadedPhotos([]);
        setFailedUploads([]);

        const uploaded = [];
        const failed = [];

        for (let i = 0; i < photos.length; i++) {
            const photo = photos[i];

            // Skip already uploaded photos
            if (photo.uploaded) {
                uploaded.push(photo);
                continue;
            }

            try {
                // Update progress
                setUploadProgress(Math.round(((i + 1) / photos.length) * 100));
                if (onUploadProgress) {
                    onUploadProgress(Math.round(((i + 1) / photos.length) * 100));
                }

                // Convert base64 to file
                const file = base64ToFile(photo.dataUrl, photo.fileName);

                // Create folder path
                const folder = createInspectionFolderPath(inspectionId, section);

                // Upload to Cloudinary
                // const uploadResult = await uploadToCloudinary(file, folder);

                if (uploadResult.success) {
                    const uploadedPhoto = {
                        ...photo,
                        uploaded: true,
                        url: uploadResult.url,
                        public_id: uploadResult.public_id,
                        cloudinaryData: {
                            format: uploadResult.format,
                            bytes: uploadResult.bytes,
                            dimensions: `${uploadResult.width}x${uploadResult.height}`
                        }
                    };
                    uploaded.push(uploadedPhoto);

                    // Update photo in state
                    setPhotos(prev => prev.map(p =>
                        p.id === photo.id ? uploadedPhoto : p
                    ));
                } else {
                    const failedPhoto = {
                        ...photo,
                        uploaded: false,
                        uploadError: uploadResult.error
                    };
                    failed.push(failedPhoto);
                }
            } catch (error) {
                console.error('Upload error:', error);
                const failedPhoto = {
                    ...photo,
                    uploaded: false,
                    uploadError: error.message
                };
                failed.push(failedPhoto);
            }
        }

        setUploadedPhotos(uploaded);
        setFailedUploads(failed);
        setIsSaving(false);

        return { uploaded, failed };
    };

    const handleSave = async () => {
        if (photos.length === 0) {
            setError('No photos to save');
            return;
        }

        const { uploaded, failed } = await uploadPhotosToCloudinary();

        if (uploaded.length > 0 && onCapture) {
            // Call onCapture with uploaded photos
            await Promise.resolve(onCapture(uploaded));
        }

        // If all photos uploaded successfully, close modal
        if (failed.length === 0 && uploaded.length > 0) {
            setTimeout(() => {
                handleClose();
            }, 1000);
        }
    };

    const handleClose = () => {
        stopCamera();
        onClose();
    };

    const handleFileUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        // Check if we have space for new photos
        const availableSlots = maxPhotos - photos.length;
        if (availableSlots <= 0) {
            setError(`Maximum ${maxPhotos} photos allowed`);
            return;
        }

        const filesToProcess = files.slice(0, availableSlots);
        const promises = filesToProcess.map(file => {
            return new Promise((resolve) => {
                const reader = new FileReader();
                reader.onload = (event) => {
                    resolve({
                        id: Date.now() + Math.random(),
                        dataUrl: event.target.result,
                        fileName: file.name,
                        timestamp: new Date().toISOString(),
                        uploaded: false,
                        uploadError: null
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
            setPhotos(prev => [...prev, ...validPhotos]);
        });
    };

    // Prevent clicks from bubbling
    const handleModalClick = (e) => {
        e.stopPropagation();
    };

    return (
        <div className="professional-camera-modal" onClick={handleModalClick}>
            <div className="camera-modal-header">
                <div className="camera-title">
                    <FiCamera className="camera-icon" />
                    <h3>{title}</h3>
                    <span className="photo-counter-badge">
                        {photos.length}/{maxPhotos}
                    </span>
                </div>
                <button
                    className="camera-close-btn"
                    onClick={handleClose}
                    disabled={isSaving}
                >
                    <FiX size={24} />
                </button>
            </div>

            {error && (
                <div className="camera-error-alert">
                    <div className="error-content">
                        <span className="error-icon">⚠️</span>
                        <p>{error}</p>
                    </div>
                    <button
                        className="retry-btn"
                        onClick={startCamera}
                        disabled={isSaving}
                    >
                        <FiRefreshCw /> Retry
                    </button>
                </div>
            )}

            {/* Upload Progress Bar */}
            {isSaving && (
                <div className="upload-progress-container">
                    <div className="progress-header">
                        <FiCloud /> Uploading to Cloudinary
                        <span className="progress-percentage">{uploadProgress}%</span>
                    </div>
                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{ width: `${uploadProgress}%` }}
                        ></div>
                    </div>
                    <div className="progress-stats">
                        <span className="stat-success">
                            ✅ {uploadedPhotos.length} uploaded
                        </span>
                        {failedUploads.length > 0 && (
                            <span className="stat-failed">
                                ❌ {failedUploads.length} failed
                            </span>
                        )}
                    </div>
                </div>
            )}

            <div className="camera-preview-container">
                {isLoading ? (
                    <div className="camera-loading-state">
                        <div className="loading-spinner-large"></div>
                        <p>Initializing camera...</p>
                    </div>
                ) : (
                    <>
                        <div className={`camera-view ${flashEffect ? 'flash-active' : ''}`}>
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                muted
                                className="camera-video-preview"
                            />
                            <canvas ref={canvasRef} style={{ display: 'none' }} />

                            <div className="camera-grid-overlay">
                                <div className="grid-line horizontal"></div>
                                <div className="grid-line vertical"></div>
                            </div>
                        </div>

                        <div className="camera-controls-bar">
                            <button
                                className="control-btn switch-camera"
                                onClick={switchCamera}
                                disabled={isSaving || photos.length >= maxPhotos}
                                title="Switch camera"
                            >
                                <MdOutlineSwitchCamera size={24} />
                            </button>

                            <button
                                className="control-btn capture-btn"
                                onClick={capturePhoto}
                                disabled={isSaving || photos.length >= maxPhotos}
                                title="Take photo"
                            >
                                <div className="capture-ring">
                                    <MdOutlinePhotoCamera size={32} />
                                </div>
                            </button>

                            <label
                                className="control-btn upload-btn"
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
                    </>
                )}
            </div>

            {photos.length > 0 && (
                <div className="photo-gallery-panel">
                    <div className="gallery-header">
                        <h4><FiImage /> Captured Photos</h4>
                        <div className="gallery-stats">
                            <span className="stat-badge uploaded">
                                ✅ {uploadedPhotos.length}
                            </span>
                            <span className="stat-badge total">
                                📸 {photos.length}
                            </span>
                            {failedUploads.length > 0 && (
                                <span className="stat-badge failed">
                                    ❌ {failedUploads.length}
                                </span>
                            )}
                        </div>
                    </div>
                    <div className="gallery-scroll">
                        {photos.map((photo, index) => (
                            <div key={photo.id} className={`gallery-item-card ${photo.uploaded ? 'uploaded' : ''} ${photo.uploadError ? 'failed' : ''}`}>
                                <div className="photo-thumb-wrapper">
                                    <img src={photo.dataUrl} alt={`Photo ${index + 1}`} />
                                    <div className="photo-overlay">
                                        <span className="photo-index">#{index + 1}</span>
                                        <button
                                            className="delete-photo-btn"
                                            onClick={() => deletePhoto(photo.id)}
                                            disabled={isSaving}
                                            title="Delete photo"
                                        >
                                            <FiTrash2 />
                                        </button>
                                    </div>
                                    {photo.uploaded && (
                                        <div className="upload-status-badge success">
                                            <FiCheck /> Cloudinary
                                        </div>
                                    )}
                                    {photo.uploadError && (
                                        <div className="upload-status-badge error">
                                            <FiAlertCircle /> Failed
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="camera-action-bar">
                <button
                    className="action-btn cancel-btn"
                    onClick={handleClose}
                    disabled={isSaving}
                >
                    <FiX /> {isSaving ? 'Closing...' : 'Cancel'}
                </button>
                <button
                    className="action-btn save-btn"
                    onClick={handleSave}
                    disabled={photos.length === 0 || isSaving}
                >
                    {isSaving ? (
                        <>
                            <div className="button-spinner"></div>
                            Uploading...
                        </>
                    ) : (
                        <>
                            <FiCloud /> Upload {photos.length} Photo{photos.length !== 1 ? 's' : ''}
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

// Main Professional Component with Cloudinary
const StartInspection = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        title: "",
        clientId: id,
        propertyAddress: "",
        buildingType: "Residential",
        buildingTypeOther: "",
        floors: 1,
        constructionYear: new Date().getFullYear(),
        plotSizeArea: "",
        plotSizeUnit: "marla",
        plotDimensionsLength: "",
        plotDimensionsWidth: "",
        plotDimensionsUnit: "ft"
    });

    const [plinthPhotos, setPlinthPhotos] = useState([]);
    const [exposedPhotos, setExposedPhotos] = useState([]);
    const [showCamera, setShowCamera] = useState(false);
    const [cameraMode, setCameraMode] = useState('');
    const [activePhotoSection, setActivePhotoSection] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });
    const [clientLoading, setClientLoading] = useState(true);
    const [clientData, setClientData] = useState(null);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadingPhotos, setUploadingPhotos] = useState(false);

    useEffect(() => {
        const fetchClient = async () => {
            try {
                const token = localStorage.getItem("token");
                const res = await axios.get(
                    `http://localhost:6565/api/auth/clients/${id}`,
                    { headers: { Authorization: `Bearer ${token}` } }
                );

                const client = res.data.client || res.data;
                setClientData(client);

                setForm(prev => ({
                    ...prev,
                    title: `Inspection for ${client.name || "Client"}`,
                    clientId: client._id || id,
                    propertyAddress: client.address || "Not specified",
                    buildingType: client.basicInfo?.buildingType || "Residential",
                    floors: client.basicInfo?.floors || 1,
                    constructionYear: client.basicInfo?.constructionYear || new Date().getFullYear(),
                    plotSizeArea: client.basicInfo?.plotSize?.area || "",
                    plotSizeUnit: client.basicInfo?.plotSize?.unit || "marla",
                    plotDimensionsLength: client.basicInfo?.plotDimensions?.length || "",
                    plotDimensionsWidth: client.basicInfo?.plotDimensions?.width || "",
                    plotDimensionsUnit: client.basicInfo?.plotDimensions?.unit || "ft"
                }));
            } catch (err) {
                console.error("Failed to fetch client data", err);
                setMessage({ type: "error", text: "Failed to load client details" });
            } finally {
                setClientLoading(false);
            }
        };

        fetchClient();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const openCamera = (mode) => {
        setCameraMode(mode);
        setShowCamera(true);
        setActivePhotoSection(mode);
    };

    const handleCameraCapture = (photos) => {
        // Photos already contain Cloudinary URLs from the camera modal
        if (cameraMode === 'plinth') {
            setPlinthPhotos(prev => [...prev, ...photos].slice(0, 10));
        } else if (cameraMode === 'exposed') {
            setExposedPhotos(prev => [...prev, ...photos].slice(0, 10));
        }
    };

    const handleFileUpload = async (e, type) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        const currentPhotos = type === 'plinth' ? plinthPhotos : exposedPhotos;
        const availableSlots = 10 - currentPhotos.length;

        if (availableSlots <= 0) {
            setMessage({
                type: "warning",
                text: "Maximum 10 photos allowed per section"
            });
            return;
        }

        const filesToProcess = files.slice(0, availableSlots);
        setUploadingPhotos(true);
        setUploadProgress(0);

        const uploadedPhotos = [];
        const failedPhotos = [];

        for (let i = 0; i < filesToProcess.length; i++) {
            const file = filesToProcess[i];

            try {
                // Update progress
                setUploadProgress(Math.round(((i + 1) / filesToProcess.length) * 100));

                // Create folder path
                const folder = createInspectionFolderPath('', type);

                // Upload to Cloudinary
                const uploadResult = await uploadToCloudinary(file, folder);

                if (uploadResult.success) {
                    const photoData = {
                        id: Date.now() + Math.random(),
                        url: uploadResult.url,
                        fileName: file.name,
                        timestamp: new Date().toISOString(),
                        uploaded: true,
                        public_id: uploadResult.public_id,
                        cloudinaryData: {
                            format: uploadResult.format,
                            bytes: uploadResult.bytes,
                            dimensions: `${uploadResult.width}x${uploadResult.height}`
                        }
                    };
                    uploadedPhotos.push(photoData);
                } else {
                    failedPhotos.push({
                        fileName: file.name,
                        error: uploadResult.error
                    });
                }
            } catch (error) {
                console.error('Upload error:', error);
                failedPhotos.push({
                    fileName: file.name,
                    error: error.message
                });
            }
        }

        // Update photo state
        if (type === 'plinth') {
            setPlinthPhotos(prev => [...prev, ...uploadedPhotos].slice(0, 10));
        } else if (type === 'exposed') {
            setExposedPhotos(prev => [...prev, ...uploadedPhotos].slice(0, 10));
        }

        setUploadingPhotos(false);
        setUploadProgress(0);

        // Show upload summary
        if (failedPhotos.length === 0) {
            setMessage({
                type: "success",
                text: `✅ ${uploadedPhotos.length} photo(s) uploaded to Cloudinary`
            });
        } else {
            setMessage({
                type: "warning",
                text: `⚠️ ${uploadedPhotos.length} uploaded, ${failedPhotos.length} failed`
            });
        }
    };

    const removePhoto = (id, type) => {
        if (type === 'plinth') {
            setPlinthPhotos(prev => prev.filter(photo => photo.id !== id));
        } else if (type === 'exposed') {
            setExposedPhotos(prev => prev.filter(photo => photo.id !== id));
        }
    };

    // Prepare data for submission (Cloudinary URLs)
    const prepareDataForSubmission = async () => {
        const data = {
            ...form,
            basicInfo: {
                buildingType: form.buildingType,
                buildingTypeOther: form.buildingTypeOther,
                floors: parseInt(form.floors) || 1,
                constructionYear: parseInt(form.constructionYear) || new Date().getFullYear(),
                plotSize: {
                    area: parseFloat(form.plotSizeArea) || 0,
                    unit: form.plotSizeUnit
                },
                plotDimensions: {
                    length: parseFloat(form.plotDimensionsLength) || 0,
                    width: parseFloat(form.plotDimensionsWidth) || 0,
                    unit: form.plotDimensionsUnit
                }
            },
            // Extract only Cloudinary URLs
            plinthAreaPhotos: plinthPhotos
                .filter(photo => photo.uploaded && photo.url)
                .map(photo => photo.url),
            exposedFoundationPhotos: exposedPhotos
                .filter(photo => photo.uploaded && photo.url)
                .map(photo => photo.url)
        };

        // Remove empty optional fields
        if (!form.buildingTypeOther || form.buildingTypeOther.trim() === '') {
            delete data.basicInfo.buildingTypeOther;
        }

        return data;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: "", text: "" });

        if (!form.title?.trim()) {
            setMessage({ type: "error", text: "Title is required" });
            setLoading(false);
            return;
        }

        try {
            const token = localStorage.getItem("token");

            // Prepare data with Cloudinary URLs
            const dataToSend = await prepareDataForSubmission();

            console.log('📤 Sending data:', dataToSend);

            // Send JSON data (no FormData needed)
            const res = await axios.post(
                "http://localhost:6565/api/auth/createinspections",
                dataToSend,
                {
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            if (res.data.success) {
                const inspection = res.data.data || res.data.inspection;

                setMessage({
                    type: "success",
                    text: "✓ Inspection created successfully with Cloudinary photos! Redirecting..."
                });

                setTimeout(() => {
                    navigate(`/inspec_admin_dashboard`, {
                        state: {
                            inspection,
                            message: "Inspection created successfully"
                        }
                    });
                }, 1500);
            } else {
                setMessage({
                    type: "error",
                    text: res.data.message || "Failed to start inspection"
                });
            }
        } catch (err) {
            console.error('Submission error:', err);

            if (err.response?.status === 401 || err.response?.status === 403) {
                setMessage({
                    type: "error",
                    text: "Session expired. Please login again."
                });
                setTimeout(() => navigate("/login"), 2000);
            } else if (err.response?.data?.message) {
                setMessage({
                    type: "error",
                    text: err.response.data.message
                });
            } else {
                setMessage({
                    type: "error",
                    text: "Network error. Please check your connection."
                });
            }
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setForm({
            title: clientData ? `Inspection for ${clientData.name || "Client"}` : "",
            clientId: id,
            propertyAddress: clientData?.address || "",
            buildingType: clientData?.basicInfo?.buildingType || "Residential",
            buildingTypeOther: "",
            floors: clientData?.basicInfo?.floors || 1,
            constructionYear: clientData?.basicInfo?.constructionYear || new Date().getFullYear(),
            plotSizeArea: clientData?.basicInfo?.plotSize?.area || "",
            plotSizeUnit: clientData?.basicInfo?.plotSize?.unit || "marla",
            plotDimensionsLength: clientData?.basicInfo?.plotDimensions?.length || "",
            plotDimensionsWidth: clientData?.basicInfo?.plotDimensions?.width || "",
            plotDimensionsUnit: clientData?.basicInfo?.plotDimensions?.unit || "ft"
        });
        setPlinthPhotos([]);
        setExposedPhotos([]);
        setMessage({ type: "", text: "" });
    };

    // Count uploaded photos
    const countUploadedPhotos = (photos) => {
        const uploaded = photos.filter(p => p.uploaded).length;
        const total = photos.length;
        return { uploaded, total };
    };

    if (clientLoading) {
        return (
            <div className="professional-loading">
                <div className="loading-spinner-gold"></div>
                <p>Loading client details...</p>
            </div>
        );
    }

    return (
        <>
            <div className="professional-inspection-container">
                {/* Header */}
                <div className="inspection-header">
                    <button className="back-button" onClick={() => navigate(-1)}>
                        <FiArrowLeft /> Back
                    </button>
                    <div className="header-content">
                        <h1>Start New Inspection</h1>
                        <div className="header-status">
                            <span className="cloudinary-badge">
                                <FiCloud /> Cloudinary Enabled
                            </span>
                        </div>
                    </div>
                    <div className="client-badge">
                        <div className="client-info-mini">
                            <FiUser className="client-icon" />
                            <div>
                                <span className="client-name">{clientData?.name || 'Client'}</span>
                                <span className="client-email">{clientData?.email || 'No email'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Message Alert */}
                {message.text && (
                    <div className={`professional-alert ${message.type}`}>
                        <div className="alert-content">
                            {message.type === 'success' ? <FiCheck /> :
                                message.type === 'error' ? '❌' :
                                    message.type === 'warning' ? '⚠️' : 'ℹ️'}
                            <span>{message.text}</span>
                        </div>
                        <button
                            className="alert-close"
                            onClick={() => setMessage({ type: "", text: "" })}
                        >
                            <FiX />
                        </button>
                    </div>
                )}

                {/* Upload Progress */}
                {uploadingPhotos && (
                    <div className="upload-status-card">
                        <div className="upload-status-header">
                            <FiCloud /> Uploading to Cloudinary
                            <span className="upload-percentage">{uploadProgress}%</span>
                        </div>
                        <div className="upload-progress-bar">
                            <div
                                className="upload-progress-fill"
                                style={{ width: `${uploadProgress}%` }}
                            ></div>
                        </div>
                    </div>
                )}

                {/* Main Form */}
                <form className="professional-inspection-form" onSubmit={handleSubmit}>
                    {/* Basic Information Card */}
                    <div className="form-card">
                        <div className="card-header">
                            <FiHome className="card-icon" />
                            <h3>Basic Information</h3>
                        </div>

                        <div className="card-body">
                            <div className="form-grid">
                                <div className="form-field">
                                    <label className="field-label">
                                        <FiHome className="field-icon" />
                                        Inspection Title *
                                    </label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={form.title}
                                        onChange={handleChange}
                                        placeholder="Enter inspection title"
                                        className="field-input"
                                        required
                                    />
                                </div>

                                <div className="form-field">
                                    <label className="field-label">
                                        <FiMapPin className="field-icon" />
                                        Property Address *
                                    </label>
                                    <input
                                        type="text"
                                        name="propertyAddress"
                                        value={form.propertyAddress}
                                        onChange={handleChange}
                                        placeholder="Enter property address"
                                        className="field-input"
                                        required
                                    />
                                </div>

                                <div className="form-field">
                                    <label className="field-label">
                                        <FiMaximize className="field-icon" />
                                        Building Type *
                                    </label>
                                    <div className="select-wrapper">
                                        <select
                                            name="buildingType"
                                            value={form.buildingType}
                                            onChange={handleChange}
                                            className="field-select"
                                            required
                                        >
                                            <option value="Residential">Residential</option>
                                            <option value="Commercial">Commercial</option>
                                            <option value="Mixed">Mixed</option>
                                            <option value="Other">Other</option>
                                        </select>
                                        <div className="select-arrow">▼</div>
                                    </div>
                                </div>

                                {form.buildingType === "Other" && (
                                    <div className="form-field">
                                        <label className="field-label">Specify Building Type</label>
                                        <input
                                            type="text"
                                            name="buildingTypeOther"
                                            value={form.buildingTypeOther}
                                            onChange={handleChange}
                                            placeholder="Enter building type"
                                            className="field-input"
                                        />
                                    </div>
                                )}

                                <div className="form-field">
                                    <label className="field-label">
                                        <FiLayers className="field-icon" />
                                        Number of Floors *
                                    </label>
                                    <input
                                        type="number"
                                        name="floors"
                                        value={form.floors}
                                        onChange={handleChange}
                                        min="1"
                                        max="100"
                                        className="field-input"
                                        required
                                    />
                                </div>

                                <div className="form-field">
                                    <label className="field-label">
                                        <FiCalendar className="field-icon" />
                                        Construction Year *
                                    </label>
                                    <input
                                        type="number"
                                        name="constructionYear"
                                        value={form.constructionYear}
                                        onChange={handleChange}
                                        min="1800"
                                        max={new Date().getFullYear()}
                                        className="field-input"
                                        required
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Plot Information Card */}
                    <div className="form-card">
                        <div className="card-header">
                            <FiMaximize className="card-icon" />
                            <h3>Plot Information</h3>
                        </div>

                        <div className="card-body">
                            <div className="form-grid">
                                <div className="form-field">
                                    <label className="field-label">Plot Area</label>
                                    <input
                                        type="number"
                                        name="plotSizeArea"
                                        value={form.plotSizeArea}
                                        onChange={handleChange}
                                        placeholder="Enter plot area"
                                        step="0.01"
                                        min="0"
                                        className="field-input"
                                    />
                                </div>

                                <div className="form-field">
                                    <label className="field-label">Area Unit</label>
                                    <div className="select-wrapper">
                                        <select
                                            name="plotSizeUnit"
                                            value={form.plotSizeUnit}
                                            onChange={handleChange}
                                            className="field-select"
                                        >
                                            <option value="marla">Marla</option>
                                            <option value="sqft">Square Feet</option>
                                            <option value="sqm">Square Meters</option>
                                            <option value="kanal">Kanal</option>
                                            <option value="acre">Acre</option>
                                        </select>
                                        <div className="select-arrow">▼</div>
                                    </div>
                                </div>

                                <div className="form-field">
                                    <label className="field-label">Plot Length</label>
                                    <input
                                        type="number"
                                        name="plotDimensionsLength"
                                        value={form.plotDimensionsLength}
                                        onChange={handleChange}
                                        placeholder="Length"
                                        step="0.01"
                                        min="0"
                                        className="field-input"
                                    />
                                </div>

                                <div className="form-field">
                                    <label className="field-label">Plot Width</label>
                                    <input
                                        type="number"
                                        name="plotDimensionsWidth"
                                        value={form.plotDimensionsWidth}
                                        onChange={handleChange}
                                        placeholder="Width"
                                        step="0.01"
                                        min="0"
                                        className="field-input"
                                    />
                                </div>

                                <div className="form-field">
                                    <label className="field-label">Dimension Unit</label>
                                    <div className="select-wrapper">
                                        <select
                                            name="plotDimensionsUnit"
                                            value={form.plotDimensionsUnit}
                                            onChange={handleChange}
                                            className="field-select"
                                        >
                                            <option value="ft">Feet</option>
                                            <option value="m">Meters</option>
                                        </select>
                                        <div className="select-arrow">▼</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Photo Upload Card */}
                    <div className="form-card photo-card">
                        <div className="card-header">
                            <FiCamera className="card-icon" />
                            <h3>Initial Photos (Optional)</h3>
                            <span className="card-subtitle">
                                <FiCloud /> Photos will be uploaded to Cloudinary
                            </span>
                        </div>

                        <div className="card-body">
                            {/* Plinth Area Photos */}
                            <div className="photo-section-card">
                                <div className="photo-section-header">
                                    <div>
                                        <h4>Plinth Area Photos</h4>
                                        <p className="photo-section-description">
                                            Photos of the plinth area around the building foundation
                                        </p>
                                    </div>
                                    <div className="photo-stats">
                                        <span className="stat-badge uploaded">
                                            ✅ {countUploadedPhotos(plinthPhotos).uploaded}
                                        </span>
                                        <span className="photo-count-badge">
                                            {plinthPhotos.length}/10
                                        </span>
                                    </div>
                                </div>

                                <div className="photo-actions-row">
                                    <button
                                        type="button"
                                        className="action-button camera-action"
                                        onClick={() => openCamera('plinth')}
                                        disabled={plinthPhotos.length >= 10 || uploadingPhotos}
                                    >
                                        <FiCamera /> Take Photos
                                    </button>

                                    <label className="action-button upload-action">
                                        <FiUpload /> Upload Files
                                        <input
                                            type="file"
                                            accept="image/*"
                                            multiple
                                            onChange={(e) => handleFileUpload(e, 'plinth')}
                                            style={{ display: 'none' }}
                                            disabled={plinthPhotos.length >= 10 || uploadingPhotos}
                                        />
                                    </label>
                                </div>

                                {plinthPhotos.length > 0 && (
                                    <div className="photo-gallery-container">
                                        <div className="gallery-header">
                                            <span>Captured Photos</span>
                                            <button
                                                className="clear-all-btn"
                                                onClick={() => setPlinthPhotos([])}
                                                disabled={uploadingPhotos}
                                            >
                                                <FiTrash2 /> Clear All
                                            </button>
                                        </div>
                                        <div className="photo-grid">
                                            {plinthPhotos.map((photo) => (
                                                <div key={photo.id} className={`photo-item ${photo.uploaded ? 'uploaded' : ''}`}>
                                                    <img src={photo.url || photo.dataUrl} alt="Plinth area" />
                                                    <div className="photo-overlay">
                                                        <button
                                                            className="photo-delete-btn"
                                                            onClick={() => removePhoto(photo.id, 'plinth')}
                                                            disabled={uploadingPhotos}
                                                        >
                                                            <FiTrash2 />
                                                        </button>
                                                    </div>
                                                    {photo.uploaded && (
                                                        <div className="cloudinary-badge-mini">
                                                            <FiCloud size={12} />
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Exposed Foundation Photos */}
                            <div className="photo-section-card">
                                <div className="photo-section-header">
                                    <div>
                                        <h4>Exposed Foundation Photos</h4>
                                        <p className="photo-section-description">
                                            Photos of exposed foundation structures
                                        </p>
                                    </div>
                                    <div className="photo-stats">
                                        <span className="stat-badge uploaded">
                                            ✅ {countUploadedPhotos(exposedPhotos).uploaded}
                                        </span>
                                        <span className="photo-count-badge">
                                            {exposedPhotos.length}/10
                                        </span>
                                    </div>
                                </div>

                                <div className="photo-actions-row">
                                    <button
                                        type="button"
                                        className="action-button camera-action"
                                        onClick={() => openCamera('exposed')}
                                        disabled={exposedPhotos.length >= 10 || uploadingPhotos}
                                    >
                                        <FiCamera /> Take Photos
                                    </button>

                                    <label className="action-button upload-action">
                                        <FiUpload /> Upload Files
                                        <input
                                            type="file"
                                            accept="image/*"
                                            multiple
                                            onChange={(e) => handleFileUpload(e, 'exposed')}
                                            style={{ display: 'none' }}
                                            disabled={exposedPhotos.length >= 10 || uploadingPhotos}
                                        />
                                    </label>
                                </div>

                                {exposedPhotos.length > 0 && (
                                    <div className="photo-gallery-container">
                                        <div className="gallery-header">
                                            <span>Captured Photos</span>
                                            <button
                                                className="clear-all-btn"
                                                onClick={() => setExposedPhotos([])}
                                                disabled={uploadingPhotos}
                                            >
                                                <FiTrash2 /> Clear All
                                            </button>
                                        </div>
                                        <div className="photo-grid">
                                            {exposedPhotos.map((photo) => (
                                                <div key={photo.id} className={`photo-item ${photo.uploaded ? 'uploaded' : ''}`}>
                                                    <img src={photo.url || photo.dataUrl} alt="Exposed foundation" />
                                                    <div className="photo-overlay">
                                                        <button
                                                            className="photo-delete-btn"
                                                            onClick={() => removePhoto(photo.id, 'exposed')}
                                                            disabled={uploadingPhotos}
                                                        >
                                                            <FiTrash2 />
                                                        </button>
                                                    </div>
                                                    {photo.uploaded && (
                                                        <div className="cloudinary-badge-mini">
                                                            <FiCloud size={12} />
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Form Actions */}
                    <div className="form-actions-bar">
                        <div className="action-summary">
                            <span className="summary-item">
                                📸 Total Photos: {plinthPhotos.length + exposedPhotos.length}
                            </span>
                            <span className="summary-item">
                                ✅ Cloudinary Uploads: {countUploadedPhotos(plinthPhotos).uploaded + countUploadedPhotos(exposedPhotos).uploaded}
                            </span>
                        </div>

                        <div className="action-buttons">
                            <button
                                type="button"
                                onClick={handleReset}
                                className="secondary-button"
                                disabled={loading || uploadingPhotos}
                            >
                                <FiRefreshCw /> Reset Form
                            </button>

                            <button
                                type="submit"
                                disabled={loading || uploadingPhotos}
                                className="primary-button"
                            >
                                {loading ? (
                                    <>
                                        <div className="button-spinner"></div>
                                        Creating Inspection...
                                    </>
                                ) : (
                                    <>
                                        Start Inspection <FiArrowLeft className="flip" />
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            {/* Camera Modal */}
            {showCamera && (
                <div className="professional-camera-overlay">
                    <ProfessionalCameraModal
                        onCapture={handleCameraCapture}
                        onClose={() => setShowCamera(false)}
                        maxPhotos={10}
                        title={`${cameraMode === 'plinth' ? 'Plinth Area' : 'Exposed Foundation'} Photos`}
                        section={cameraMode}
                        onUploadProgress={setUploadProgress}
                    />
                </div>
            )}
        </>
    );
};

export default StartInspection;