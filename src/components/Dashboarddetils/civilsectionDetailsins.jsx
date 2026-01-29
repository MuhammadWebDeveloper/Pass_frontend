import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import CameraCapture from './Camera.module';
// import { uploadToCloudinary } from '../Dashboarddetils/Cloudinary.data';

const CivilInspectionForm = ({ initialCivilData = null, onUpdate }) => {
    const navigate = useNavigate();
    const { id } = useParams();
    const inspectionId = id;

    // Camera and upload state
    const [showCamera, setShowCamera] = useState(false);
    const [currentCameraField, setCurrentCameraField] = useState('');
    const [currentCameraSection, setCurrentCameraSection] = useState('');
    const [currentCameraSubsection, setCurrentCameraSubsection] = useState('');
    const [uploadingPhotos, setUploadingPhotos] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    // Initialize state with proper structure
    const [civilData, setCivilData] = useState({
        foundations: {
            foundationType: null,
            foundationTypeOther: "",
            differentialSettlement: null,
            differentialSettlementOther: "",
            plinthProtectionCondition: null,
            plinthProtectionConditionOther: "",
            visibleFoundationCracks: false,
            visibleFoundationCracksRemarks: "",
            soilErosionUndermining: false,
            soilErosionUnderminingRemarks: "",
            dampProofCourse: null,
            dampProofCourseOther: "",
            foundationsRemarks: "",
            photos: {
                plinthAreaPhotos: [],
                exposedFoundationPhotos: [],
                foundationTypePhotos: [],
                differentialSettlementPhotos: [],
                plinthProtectionPhotos: [],
                visibleFoundationCracksPhotos: [],
                soilErosionPhotos: [],
                dampProofCoursePhotos: []
            }
        },
        superstructure: {
            superstructureRemarks: "",
            columns: {
                verticalityIssue: false,
                verticalityIssueRemarks: "",
                honeycombing: null,
                honeycombingOther: "",
                spalling: false,
                spallingRemarks: "",
                cracksType: null,
                cracksTypeOther: "",
                corrosionSigns: false,
                corrosionSignsRemarks: "",
                columnsRemarks: "",
                photos: {
                    verticalityIssuePhotos: [],
                    honeycombingPhotos: [],
                    spallingPhotos: [],
                    cracksTypePhotos: [],
                    corrosionSignsPhotos: []
                }
            },
            beams: {
                deflectionSagging: false,
                deflectionSaggingRemarks: "",
                shearCracks: false,
                shearCracksRemarks: "",
                flexuralCracks: false,
                flexuralCracksRemarks: "",
                beamColumnJointCondition: null,
                beamColumnJointConditionOther: "",
                beamsRemarks: "",
                photos: {
                    deflectionPhotos: [],
                    shearCracksPhotos: [],
                    flexuralCracksPhotos: [],
                    jointConditionPhotos: []
                }
            },
            slabs: {
                crackType: null,
                crackTypeOther: "",
                dampnessLeakageMarks: false,
                dampnessLeakageMarksRemarks: "",
                reinforcementExposure: false,
                reinforcementExposureRemarks: "",
                overloadingSigns: false,
                overloadingSignsRemarks: "",
                slabsRemarks: "",
                photos: {
                    crackTypePhotos: [],
                    dampnessPhotos: [],
                    reinforcementPhotos: [],
                    overloadingPhotos: []
                }
            }
        },
        crackAssessment: {
            crackNature: null,
            crackNatureOther: "",
            orientation: null,
            orientationOther: "",
            widthMm: 0,
            lengthApprox: 0,
            status: null,
            activityOther: "",
            location: null,
            locationOther: "",
            crackAssessmentRemarks: "",
            photos: {
                crackNaturePhotos: [],
                orientationPhotos: [],
                widthPhotos: [],
                locationPhotos: []
            }
        },
        stairsRamps: {
            junctionCracks: false,
            junctionCracksRemarks: "",
            deflection: false,
            deflectionRemarks: "",
            handrailStability: null,
            handrailStabilityOther: "",
            treadRiserUniformity: null,
            treadRiserUniformityOther: "",
            treadRiserProblem: null,
            treadRiserProblemRemarks: "",
            stairsRampsRemarks: "",
            photos: {
                junctionCracksPhotos: [],
                deflectionPhotos: [],
                handrailPhotos: [],
                treadPhotos: []
            }
        },
        roofWaterproofing: {
            waterPonding: false,
            waterPondingRemarks: "",
            waterproofMembrane: null,
            waterproofMembraneOther: "",
            roofSlabCracks: false,
            roofSlabCracksRemarks: "",
            drainOutlets: null,
            drainOutletsOther: "",
            roofWaterproofingRemarks: "",
            photos: {
                waterPondingPhotos: [],
                membranePhotos: [],
                slabCracksPhotos: [],
                drainPhotos: []
            }
        },
        externalWorks: {
            boundaryWall: null,
            boundaryWallOther: "",
            drivewaySettlement: false,
            drivewaySettlementRemarks: "",
            rainwaterDrainSlope: null,
            rainwaterDrainSlopeOther: "",
            slopesOfFloor: null,
            slopesOfFloorOther: "",
            externalWorksRemarks: "",
            photos: {
                boundaryWallPhotos: [],
                drivewayPhotos: [],
                drainSlopePhotos: [],
                floorSlopePhotos: []
            }
        },
        civilStructuralRemarks: ""
    });

    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [currentSection, setCurrentSection] = useState(0);
    const [showRemarks, setShowRemarks] = useState({});

    const sections = [
        { id: 'foundations', title: 'Foundations & Substructure', color: '#007bff' },
        { id: 'columns', title: 'Columns', color: '#28a745' },
        { id: 'beams', title: 'Beams', color: '#17a2b8' },
        { id: 'slabs', title: 'Slabs', color: '#ffc107' },
        { id: 'crack', title: 'Crack Assessment', color: '#dc3545' },
        { id: 'stairs', title: 'Stairs & Ramps', color: '#6f42c1' },
        { id: 'roof', title: 'Roof & Waterproofing', color: '#fd7e14' },
        { id: 'external', title: 'External Works', color: '#20c997' }
    ];

    const token = localStorage.getItem('token') || sessionStorage.getItem('token');

    // Create axios instance
    const api = axios.create({
        baseURL: process.env.REACT_APP_API_URL || 'http://localhost:6565',
        headers: {
            'Authorization': token ? `Bearer ${token}` : '',
            'Content-Type': 'application/json'
        }
    });

    // Base64 to File conversion
    const base64ToFile = (base64String, fileName) => {
        try {
            let base64Data = base64String;
            if (base64String.includes('base64,')) {
                base64Data = base64String.split('base64,')[1];
            }

            const byteCharacters = atob(base64Data);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);

            return new File([byteArray], fileName, {
                type: 'image/jpeg',
                lastModified: Date.now()
            });
        } catch (error) {
            console.error('Base64 conversion error:', error);
            const arr = base64String.split(',');
            const mime = arr[0].match(/:(.*?);/)[1];
            const bstr = atob(arr[1]);
            let n = bstr.length;
            const u8arr = new Uint8Array(n);
            while (n--) u8arr[n] = bstr.charCodeAt(n);
            return new File([u8arr], fileName, { type: mime });
        }
    };

    // Fetch inspection data
    useEffect(() => {
        if (!inspectionId) {
            setMessage({
                type: 'error',
                text: 'Inspection ID is missing. Please go back and select an inspection.'
            });
            return;
        }

        if (!initialCivilData && inspectionId) {
            fetchInspectionData();
        } else if (initialCivilData) {
            const transformedData = transformCivilData(initialCivilData);
            setCivilData(transformedData);
        }
    }, [inspectionId, initialCivilData]);

    // Transform backend data to frontend state structure
    const transformCivilData = (backendData) => {
        if (!backendData) return civilData;

        return {
            foundations: {
                foundationType: backendData.foundations?.foundationType || null,
                foundationTypeOther: backendData.foundations?.foundationTypeOther || "",
                differentialSettlement: backendData.foundations?.differentialSettlement || null,
                differentialSettlementOther: backendData.foundations?.differentialSettlementOther || "",
                plinthProtectionCondition: backendData.foundations?.plinthProtectionCondition || null,
                plinthProtectionConditionOther: backendData.foundations?.plinthProtectionConditionOther || "",
                visibleFoundationCracks: backendData.foundations?.visibleFoundationCracks || false,
                visibleFoundationCracksRemarks: backendData.foundations?.visibleFoundationCracksRemarks || "",
                soilErosionUndermining: backendData.foundations?.soilErosionUndermining || false,
                soilErosionUnderminingRemarks: backendData.foundations?.soilErosionUnderminingRemarks || "",
                dampProofCourse: backendData.foundations?.dampProofCourse || null,
                dampProofCourseOther: backendData.foundations?.dampProofCourseOther || "",
                foundationsRemarks: backendData.foundations?.foundationsRemarks || "",
                photos: {
                    plinthAreaPhotos: Array.isArray(backendData.foundations?.photos?.plinthAreaPhotos)
                        ? backendData.foundations.photos.plinthAreaPhotos.map(url => ({ url, uploaded: true }))
                        : [],
                    exposedFoundationPhotos: Array.isArray(backendData.foundations?.photos?.exposedFoundationPhotos)
                        ? backendData.foundations.photos.exposedFoundationPhotos.map(url => ({ url, uploaded: true }))
                        : [],
                    foundationTypePhotos: Array.isArray(backendData.foundations?.photos?.foundationTypePhotos)
                        ? backendData.foundations.photos.foundationTypePhotos.map(url => ({ url, uploaded: true }))
                        : [],
                    differentialSettlementPhotos: Array.isArray(backendData.foundations?.photos?.differentialSettlementPhotos)
                        ? backendData.foundations.photos.differentialSettlementPhotos.map(url => ({ url, uploaded: true }))
                        : [],
                    plinthProtectionPhotos: Array.isArray(backendData.foundations?.photos?.plinthProtectionPhotos)
                        ? backendData.foundations.photos.plinthProtectionPhotos.map(url => ({ url, uploaded: true }))
                        : [],
                    visibleFoundationCracksPhotos: Array.isArray(backendData.foundations?.photos?.visibleFoundationCracksPhotos)
                        ? backendData.foundations.photos.visibleFoundationCracksPhotos.map(url => ({ url, uploaded: true }))
                        : [],
                    soilErosionPhotos: Array.isArray(backendData.foundations?.photos?.soilErosionPhotos)
                        ? backendData.foundations.photos.soilErosionPhotos.map(url => ({ url, uploaded: true }))
                        : [],
                    dampProofCoursePhotos: Array.isArray(backendData.foundations?.photos?.dampProofCoursePhotos)
                        ? backendData.foundations.photos.dampProofCoursePhotos.map(url => ({ url, uploaded: true }))
                        : []
                }
            },
            // ... similar transformations for other sections
            // (Keep the rest of your transform function as is, but add the photo mapping)
        };
    };

    const fetchInspectionData = async () => {
        if (!inspectionId) {
            setMessage({
                type: 'error',
                text: 'Inspection ID is required to load data.'
            });
            return;
        }

        setLoading(true);
        try {
            const response = await api.get(`/api/auth/inspections/${inspectionId}`);
            if (response.data && response.data.civilStructural) {
                const transformedData = transformCivilData(response.data.civilStructural);
                setCivilData(transformedData);
            }
            setMessage({ type: 'success', text: 'Data loaded successfully' });
        } catch (error) {
            console.error('Error fetching inspection data:', error);
            setMessage({
                type: 'error',
                text: error.response?.data?.message || 'Failed to load inspection data.'
            });
        } finally {
            setLoading(false);
        }
    };

    // Handlers for form fields (keep your existing handlers)
    const handleChange = (section, field, value) => {
        setCivilData(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [field]: value
            }
        }));
    };

    const handleNestedChange = (section, subsection, field, value) => {
        setCivilData(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [subsection]: {
                    ...prev[section][subsection],
                    [field]: value
                }
            }
        }));
    };

    const handleRemarksChange = (section, field, value) => {
        setCivilData(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [field]: value
            }
        }));
    };

    const handleNestedRemarksChange = (section, subsection, field, value) => {
        setCivilData(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [subsection]: {
                    ...prev[section][subsection],
                    [field]: value
                }
            }
        }));
    };

    // Camera handlers
    const openCamera = (section, subsection, field) => {
        setCurrentCameraSection(section);
        setCurrentCameraSubsection(subsection || '');
        setCurrentCameraField(field);
        setShowCamera(true);
    };

    // Updated handleCameraCapture with Cloudinary upload
    const handleCameraCapture = async (photos) => {
        setUploadingPhotos(true);
        setUploadProgress(0);

        try {
            const uploadedPhotos = [];
            const totalPhotos = photos.length;

            for (let i = 0; i < photos.length; i++) {
                const photo = photos[i];

                // Update progress
                setUploadProgress(Math.round(((i + 1) / totalPhotos) * 100));

                // Convert base64 to file
                const file = base64ToFile(
                    photo.dataUrl,
                    `${currentCameraField}_${Date.now()}_${i}.jpg`
                );

                // Create folder path
                const folder = createInspectionFolderPath(
                    inspectionId,
                    currentCameraSection,
                    currentCameraSubsection,
                    currentCameraField
                );

                // Upload to Cloudinary
                // const uploadResult = await uploadToCloudinary(file, folder);

                if (uploadResult.success) {
                    uploadedPhotos.push({
                        url: uploadResult.url,
                        public_id: uploadResult.public_id,
                        filename: file.name,
                        timestamp: new Date().toISOString(),
                        uploaded: true,
                        cloudinaryData: {
                            format: uploadResult.format,
                            bytes: uploadResult.bytes,
                            dimensions: `${uploadResult.width}x${uploadResult.height}`
                        }
                    });

                    setMessage({
                        type: 'info',
                        text: `📤 Uploaded ${i + 1}/${totalPhotos} photos...`
                    });
                } else {
                    console.error('Failed to upload photo:', uploadResult.error);
                    // Fallback: Store base64 temporarily
                    uploadedPhotos.push({
                        url: photo.dataUrl,
                        filename: file.name,
                        timestamp: new Date().toISOString(),
                        uploaded: false,
                        error: uploadResult.error,
                        needsRetry: true
                    });
                }
            }

            // Update state with uploaded photos
            if (currentCameraSubsection) {
                setCivilData(prev => ({
                    ...prev,
                    [currentCameraSection]: {
                        ...prev[currentCameraSection],
                        [currentCameraSubsection]: {
                            ...prev[currentCameraSection][currentCameraSubsection],
                            photos: {
                                ...prev[currentCameraSection][currentCameraSubsection].photos,
                                [currentCameraField]: [
                                    ...prev[currentCameraSection][currentCameraSubsection].photos[currentCameraField],
                                    ...uploadedPhotos
                                ]
                            }
                        }
                    }
                }));
            } else if (currentCameraSection && currentCameraField.includes('Photos')) {
                setCivilData(prev => ({
                    ...prev,
                    [currentCameraSection]: {
                        ...prev[currentCameraSection],
                        photos: {
                            ...prev[currentCameraSection].photos,
                            [currentCameraField]: [
                                ...prev[currentCameraSection].photos[currentCameraField],
                                ...uploadedPhotos
                            ]
                        }
                    }
                }));
            }

            const successCount = uploadedPhotos.filter(p => p.uploaded).length;
            const failCount = uploadedPhotos.length - successCount;

            if (failCount === 0) {
                setMessage({
                    type: 'success',
                    text: `✅ ${successCount} photo(s) uploaded to Cloudinary successfully!`
                });
            } else {
                setMessage({
                    type: 'warning',
                    text: `⚠️ ${successCount} uploaded, ${failCount} failed. Data will be saved but failed photos need retry.`
                });
            }

        } catch (error) {
            console.error('Error in camera capture:', error);
            setMessage({
                type: 'error',
                text: 'Failed to process photos. Please try again.'
            });
        } finally {
            setUploadingPhotos(false);
            setUploadProgress(0);
            setShowCamera(false);
            setCurrentCameraSection('');
            setCurrentCameraSubsection('');
            setCurrentCameraField('');
        }
    };

    // Toggle remarks
    const toggleRemarks = (fieldId) => {
        setShowRemarks(prev => ({
            ...prev,
            [fieldId]: !prev[fieldId]
        }));
    };

    // Prepare data for submission (extract only URLs)
    const prepareDataForSubmission = () => {
        const extractPhotoUrls = (photosArray) => {
            return photosArray
                .filter(photo => photo.uploaded && photo.url)
                .map(photo => photo.url);
        };

        return {
            civilStructural: {
                foundations: {
                    ...civilData.foundations,
                    photos: {
                        plinthAreaPhotos: extractPhotoUrls(civilData.foundations.photos.plinthAreaPhotos),
                        exposedFoundationPhotos: extractPhotoUrls(civilData.foundations.photos.exposedFoundationPhotos),
                        foundationTypePhotos: extractPhotoUrls(civilData.foundations.photos.foundationTypePhotos),
                        differentialSettlementPhotos: extractPhotoUrls(civilData.foundations.photos.differentialSettlementPhotos),
                        plinthProtectionPhotos: extractPhotoUrls(civilData.foundations.photos.plinthProtectionPhotos),
                        visibleFoundationCracksPhotos: extractPhotoUrls(civilData.foundations.photos.visibleFoundationCracksPhotos),
                        soilErosionPhotos: extractPhotoUrls(civilData.foundations.photos.soilErosionPhotos),
                        dampProofCoursePhotos: extractPhotoUrls(civilData.foundations.photos.dampProofCoursePhotos)
                    }
                },
                superstructure: {
                    superstructureRemarks: civilData.superstructure.superstructureRemarks,
                    columns: {
                        ...civilData.superstructure.columns,
                        photos: {
                            verticalityIssuePhotos: extractPhotoUrls(civilData.superstructure.columns.photos.verticalityIssuePhotos),
                            honeycombingPhotos: extractPhotoUrls(civilData.superstructure.columns.photos.honeycombingPhotos),
                            spallingPhotos: extractPhotoUrls(civilData.superstructure.columns.photos.spallingPhotos),
                            cracksTypePhotos: extractPhotoUrls(civilData.superstructure.columns.photos.cracksTypePhotos),
                            corrosionSignsPhotos: extractPhotoUrls(civilData.superstructure.columns.photos.corrosionSignsPhotos)
                        }
                    },
                    beams: {
                        ...civilData.superstructure.beams,
                        photos: {
                            deflectionPhotos: extractPhotoUrls(civilData.superstructure.beams.photos.deflectionPhotos),
                            shearCracksPhotos: extractPhotoUrls(civilData.superstructure.beams.photos.shearCracksPhotos),
                            flexuralCracksPhotos: extractPhotoUrls(civilData.superstructure.beams.photos.flexuralCracksPhotos),
                            jointConditionPhotos: extractPhotoUrls(civilData.superstructure.beams.photos.jointConditionPhotos)
                        }
                    },
                    slabs: {
                        ...civilData.superstructure.slabs,
                        photos: {
                            crackTypePhotos: extractPhotoUrls(civilData.superstructure.slabs.photos.crackTypePhotos),
                            dampnessPhotos: extractPhotoUrls(civilData.superstructure.slabs.photos.dampnessPhotos),
                            reinforcementPhotos: extractPhotoUrls(civilData.superstructure.slabs.photos.reinforcementPhotos),
                            overloadingPhotos: extractPhotoUrls(civilData.superstructure.slabs.photos.overloadingPhotos)
                        }
                    }
                },
                crackAssessment: {
                    ...civilData.crackAssessment,
                    photos: {
                        crackNaturePhotos: extractPhotoUrls(civilData.crackAssessment.photos.crackNaturePhotos),
                        orientationPhotos: extractPhotoUrls(civilData.crackAssessment.photos.orientationPhotos),
                        widthPhotos: extractPhotoUrls(civilData.crackAssessment.photos.widthPhotos),
                        locationPhotos: extractPhotoUrls(civilData.crackAssessment.photos.locationPhotos)
                    }
                },
                stairsRamps: {
                    ...civilData.stairsRamps,
                    photos: {
                        junctionCracksPhotos: extractPhotoUrls(civilData.stairsRamps.photos.junctionCracksPhotos),
                        deflectionPhotos: extractPhotoUrls(civilData.stairsRamps.photos.deflectionPhotos),
                        handrailPhotos: extractPhotoUrls(civilData.stairsRamps.photos.handrailPhotos),
                        treadPhotos: extractPhotoUrls(civilData.stairsRamps.photos.treadPhotos)
                    }
                },
                roofWaterproofing: {
                    ...civilData.roofWaterproofing,
                    photos: {
                        waterPondingPhotos: extractPhotoUrls(civilData.roofWaterproofing.photos.waterPondingPhotos),
                        membranePhotos: extractPhotoUrls(civilData.roofWaterproofing.photos.membranePhotos),
                        slabCracksPhotos: extractPhotoUrls(civilData.roofWaterproofing.photos.slabCracksPhotos),
                        drainPhotos: extractPhotoUrls(civilData.roofWaterproofing.photos.drainPhotos)
                    }
                },
                externalWorks: {
                    ...civilData.externalWorks,
                    photos: {
                        boundaryWallPhotos: extractPhotoUrls(civilData.externalWorks.photos.boundaryWallPhotos),
                        drivewayPhotos: extractPhotoUrls(civilData.externalWorks.photos.drivewayPhotos),
                        drainSlopePhotos: extractPhotoUrls(civilData.externalWorks.photos.drainSlopePhotos),
                        floorSlopePhotos: extractPhotoUrls(civilData.externalWorks.photos.floorSlopePhotos)
                    }
                },
                civilStructuralRemarks: civilData.civilStructuralRemarks
            }
        };
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!inspectionId) {
            setMessage({
                type: 'error',
                text: 'Inspection ID is missing. Cannot save data.'
            });
            return;
        }

        setSubmitting(true);
        setMessage({ type: '', text: '' });

        try {
            // Prepare data with only Cloudinary URLs
            const dataToSend = prepareDataForSubmission();

            console.log('📤 Sending data to backend:', dataToSend);

            // Send JSON data to backend (no FormData needed)
            const response = await api.put(
                `/api/auth/inspections/${inspectionId}/part?part=civil`,
                dataToSend
            );

            console.log('✅ Response:', response.data);

            if (response.data && response.data.success) {
                setMessage({
                    type: 'success',
                    text: '✅ Civil inspection data saved successfully with Cloudinary photos!'
                });

                if (response.data.inspection && response.data.inspection.civilStructural) {
                    const transformedData = transformCivilData(response.data.inspection.civilStructural);
                    setCivilData(transformedData);
                }

                if (onUpdate) {
                    onUpdate(response.data);
                }

                setTimeout(() => {
                    navigate('/inspec_admin_dashboard');
                }, 2000);
            }

        } catch (error) {
            console.error('❌ Error:', error.response?.data || error.message);
            setMessage({
                type: 'error',
                text: error.response?.data?.message || 'Failed to save data. Please try again.'
            });
        } finally {
            setSubmitting(false);
        }
    };

    // Helper to count uploaded photos
    const countUploadedPhotos = (section, subsection, field) => {
        let photos = [];
        if (subsection) {
            photos = civilData[section]?.[subsection]?.photos?.[field] || [];
        } else if (section) {
            photos = civilData[section]?.photos?.[field] || [];
        }

        const uploaded = photos.filter(p => p.uploaded).length;
        const total = photos.length;

        return { uploaded, total };
    };

    // Render photo gallery component
    const renderPhotoGallery = (photos, onDelete) => {
        if (!photos || photos.length === 0) return null;

        const uploadedPhotos = photos.filter(p => p.uploaded);
        const failedPhotos = photos.filter(p => !p.uploaded);

        return (
            <div style={{ marginTop: '10px' }}>
                {uploadedPhotos.length > 0 && (
                    <div style={{ marginBottom: '10px' }}>
                        <p style={{ fontSize: '12px', color: '#28a745', marginBottom: '5px' }}>
                            ✅ Uploaded ({uploadedPhotos.length}):
                        </p>
                        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                            {uploadedPhotos.map((photo, index) => (
                                <div key={index} style={{ position: 'relative' }}>
                                    <img
                                        src={photo.url}
                                        alt={`Uploaded ${index + 1}`}
                                        style={{
                                            width: '60px',
                                            height: '60px',
                                            objectFit: 'cover',
                                            borderRadius: '4px',
                                            border: '2px solid #28a745'
                                        }}
                                        title="Uploaded to Cloudinary"
                                    />
                                    <div style={{
                                        position: 'absolute',
                                        top: '2px',
                                        right: '2px',
                                        background: '#28a745',
                                        color: 'white',
                                        borderRadius: '50%',
                                        width: '16px',
                                        height: '16px',
                                        fontSize: '10px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}>
                                        ✓
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {failedPhotos.length > 0 && (
                    <div>
                        <p style={{ fontSize: '12px', color: '#dc3545', marginBottom: '5px' }}>
                            ⚠️ Failed to upload ({failedPhotos.length}):
                        </p>
                        <div style={{
                            padding: '8px',
                            backgroundColor: '#f8d7da',
                            borderRadius: '4px',
                            fontSize: '12px',
                            color: '#721c24'
                        }}>
                            Some photos failed to upload. Please retry capturing them.
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // Render select with photo upload button
    const renderSelect = (label, value, options, onChange, otherField, otherValue, onOtherChange,
        placeholder = 'Select...', photoField = null, section = '', subsection = '') => {

        const photoCount = countUploadedPhotos(section, subsection, photoField);

        return (
            <div style={{ marginBottom: '15px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                    <label style={{ fontWeight: '500', color: '#495057' }}>
                        {label}:
                    </label>
                    {photoField && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {photoCount.uploaded > 0 && (
                                <span style={{ fontSize: '12px', color: '#28a745', fontWeight: '500' }}>
                                    📸 {photoCount.uploaded}/{photoCount.total}
                                </span>
                            )}
                            <button
                                type="button"
                                onClick={() => openCamera(section, subsection, photoField)}
                                disabled={uploadingPhotos}
                                style={{
                                    padding: '4px 8px',
                                    backgroundColor: uploadingPhotos ? '#6c757d' : '#007bff',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    fontSize: '12px',
                                    cursor: uploadingPhotos ? 'not-allowed' : 'pointer',
                                    opacity: uploadingPhotos ? 0.7 : 1,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                }}
                                title={uploadingPhotos ? 'Uploading photos...' : 'Add photos'}
                            >
                                {uploadingPhotos ? '⏳' : '📸'} Add Photos
                            </button>
                        </div>
                    )}
                </div>

                <select
                    value={value || ''}
                    onChange={onChange}
                    style={{
                        width: '100%',
                        padding: '10px 12px',
                        border: '1px solid #ced4da',
                        borderRadius: '6px',
                        fontSize: '16px',
                        backgroundColor: 'white',
                        marginBottom: '10px'
                    }}
                >
                    <option value="">{placeholder}</option>
                    {options.map(option => (
                        <option key={option} value={option}>{option}</option>
                    ))}
                    <option value="Other">Other</option>
                </select>

                {value === 'Other' && (
                    <input
                        type="text"
                        value={otherValue || ''}
                        onChange={onOtherChange}
                        placeholder={`Please specify ${label.toLowerCase()}`}
                        style={{
                            width: '100%',
                            padding: '10px 12px',
                            border: '1px solid #ced4da',
                            borderRadius: '6px',
                            fontSize: '16px',
                            backgroundColor: '#f8f9fa'
                        }}
                    />
                )}

                {/* Show photo gallery if there are photos */}
                {photoField && (
                    renderPhotoGallery(
                        subsection
                            ? civilData[section]?.[subsection]?.photos?.[photoField]
                            : civilData[section]?.photos?.[photoField]
                    )
                )}
            </div>
        );
    };

    // Render checkbox with photo upload button
    const renderCheckbox = (label, checked, onChange, remarksField, remarksValue, onRemarksChange,
        fieldId, photoField = null, section = '', subsection = '') => {

        const photoCount = countUploadedPhotos(section, subsection, photoField);

        return (
            <div style={{ marginBottom: '15px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                        <input
                            type="checkbox"
                            checked={checked}
                            onChange={onChange}
                            style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                        />
                        <span style={{ color: '#495057', fontWeight: '500' }}>
                            {label}
                        </span>
                    </label>

                    {photoField && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {photoCount.uploaded > 0 && (
                                <span style={{ fontSize: '12px', color: '#28a745', fontWeight: '500' }}>
                                    📸 {photoCount.uploaded}/{photoCount.total}
                                </span>
                            )}
                            <button
                                type="button"
                                onClick={() => openCamera(section, subsection, photoField)}
                                disabled={uploadingPhotos}
                                style={{
                                    padding: '4px 8px',
                                    backgroundColor: uploadingPhotos ? '#6c757d' : '#007bff',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    fontSize: '12px',
                                    cursor: uploadingPhotos ? 'not-allowed' : 'pointer',
                                    opacity: uploadingPhotos ? 0.7 : 1,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                }}
                                title={uploadingPhotos ? 'Uploading photos...' : 'Add photos'}
                            >
                                {uploadingPhotos ? '⏳' : '📸'} Add Photos
                            </button>
                        </div>
                    )}
                </div>

                {/* Remarks textarea */}
                {(checked !== undefined || showRemarks[fieldId]) && (
                    <div style={{ marginTop: '10px', paddingLeft: '28px' }}>
                        <textarea
                            value={remarksValue || ''}
                            onChange={onRemarksChange}
                            placeholder={`Remarks about ${label.toLowerCase()}...`}
                            rows={3}
                            style={{
                                width: '100%',
                                padding: '10px 12px',
                                border: '1px solid #ced4da',
                                borderRadius: '6px',
                                fontSize: '16px',
                                backgroundColor: '#f8f9fa',
                                resize: 'vertical'
                            }}
                        />
                    </div>
                )}

                {/* Add remarks button for unchecked items */}
                {!checked && !showRemarks[fieldId] && (
                    <button
                        type="button"
                        onClick={() => toggleRemarks(fieldId)}
                        style={{
                            marginTop: '5px',
                            padding: '5px 10px',
                            backgroundColor: 'transparent',
                            border: '1px solid #6c757d',
                            color: '#6c757d',
                            borderRadius: '4px',
                            fontSize: '12px',
                            cursor: 'pointer'
                        }}
                    >
                        + Add remarks
                    </button>
                )}

                {/* Show photo gallery if there are photos */}
                {photoField && (
                    renderPhotoGallery(
                        subsection
                            ? civilData[section]?.[subsection]?.photos?.[photoField]
                            : civilData[section]?.photos?.[photoField]
                    )
                )}
            </div>
        );
    };

    // Render number input (unchanged)
    const renderNumberInput = (label, value, onChange, step = '0.1', min = '0') => (
        <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', color: '#495057' }}>
                {label}:
            </label>
            <input
                type="number"
                value={value || ''}
                onChange={onChange}
                step={step}
                min={min}
                style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #ced4da',
                    borderRadius: '6px',
                    fontSize: '16px'
                }}
            />
        </div>
    );

    // Render remarks textarea (unchanged)
    const renderRemarks = (label, value, onChange, placeholder = 'Enter remarks...') => (
        <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', color: '#495057' }}>
                {label}:
            </label>
            <textarea
                value={value || ''}
                onChange={onChange}
                placeholder={placeholder}
                rows={3}
                style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #ced4da',
                    borderRadius: '6px',
                    fontSize: '16px',
                    resize: 'vertical'
                }}
            />
        </div>
    );

    // Calculate total uploaded photos
    const calculateTotalUploadedPhotos = () => {
        let total = 0;
        let uploaded = 0;

        const countPhotos = (photos) => {
            if (!photos) return;
            Object.values(photos).forEach(photoArray => {
                if (Array.isArray(photoArray)) {
                    total += photoArray.length;
                    uploaded += photoArray.filter(p => p.uploaded).length;
                }
            });
        };

        // Count in main sections
        Object.values(civilData).forEach(section => {
            if (section?.photos) {
                countPhotos(section.photos);
            }

            // Count in nested sections (columns, beams, slabs)
            if (section?.columns?.photos) {
                countPhotos(section.columns.photos);
            }
            if (section?.beams?.photos) {
                countPhotos(section.beams.photos);
            }
            if (section?.slabs?.photos) {
                countPhotos(section.slabs.photos);
            }
        });

        return { total, uploaded };
    };

    // Render current section (keep your existing switch statement, just update photo sections)
    const renderCurrentSection = () => {
        const photoStats = calculateTotalUploadedPhotos();
        const section = sections[currentSection];

        // Add photo stats display at the top
        const renderPhotoStats = () => (
            <div style={{
                backgroundColor: '#e8f4fd',
                padding: '10px 15px',
                borderRadius: '6px',
                marginBottom: '20px',
                borderLeft: '4px solid #007bff'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <span style={{ fontWeight: '600', color: '#0056b3' }}>📊 Photo Status: </span>
                        <span style={{ color: '#28a745', fontWeight: '500' }}>
                            {photoStats.uploaded} uploaded to Cloudinary
                        </span>
                        {photoStats.total > 0 && (
                            <span style={{ color: '#6c757d', fontSize: '14px', marginLeft: '10px' }}>
                                ({photoStats.total} total photos)
                            </span>
                        )}
                    </div>
                    {uploadingPhotos && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{
                                width: '100px',
                                height: '8px',
                                backgroundColor: '#e9ecef',
                                borderRadius: '4px',
                                overflow: 'hidden'
                            }}>
                                <div
                                    style={{
                                        width: `${uploadProgress}%`,
                                        height: '100%',
                                        backgroundColor: '#28a745',
                                        transition: 'width 0.3s ease'
                                    }}
                                />
                            </div>
                            <span style={{ fontSize: '12px', color: '#6c757d' }}>
                                {uploadProgress}%
                            </span>
                        </div>
                    )}
                </div>
            </div>
        );

        switch (section.id) {
            case 'foundations':
                return (
                    <div style={{ padding: '25px' }}>
                        <h2 style={{ marginTop: 0, color: '#2c3e50', marginBottom: '10px' }}>
                            1. Foundations & Substructure
                        </h2>

                        {renderPhotoStats()}

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                            {renderSelect(
                                'Foundation Type',
                                civilData.foundations.foundationType,
                                ['Isolated', 'Raft', 'Pile'],
                                (e) => handleChange('foundations', 'foundationType', e.target.value === 'Other' ? 'Other' : e.target.value || null),
                                'foundationTypeOther',
                                civilData.foundations.foundationTypeOther,
                                (e) => handleChange('foundations', 'foundationTypeOther', e.target.value),
                                'foundationTypePhotos',
                                'foundations'
                            )}

                            {renderSelect(
                                'Differential Settlement',
                                civilData.foundations.differentialSettlement,
                                ['None', 'Minor', 'Severe'],
                                (e) => handleChange('foundations', 'differentialSettlement', e.target.value === 'Other' ? 'Other' : e.target.value || null),
                                'differentialSettlementOther',
                                civilData.foundations.differentialSettlementOther,
                                (e) => handleChange('foundations', 'differentialSettlementOther', e.target.value),
                                'differentialSettlementPhotos',
                                'foundations'
                            )}

                            {renderSelect(
                                'Plinth Protection Condition',
                                civilData.foundations.plinthProtectionCondition,
                                ['Good', 'Cracked', 'Damaged'],
                                (e) => handleChange('foundations', 'plinthProtectionCondition', e.target.value === 'Other' ? 'Other' : e.target.value || null),
                                'plinthProtectionConditionOther',
                                civilData.foundations.plinthProtectionConditionOther,
                                (e) => handleChange('foundations', 'plinthProtectionConditionOther', e.target.value),
                                'plinthProtectionPhotos',
                                'foundations'
                            )}

                            {renderCheckbox(
                                'Visible Foundation Cracks',
                                civilData.foundations.visibleFoundationCracks,
                                (e) => handleChange('foundations', 'visibleFoundationCracks', e.target.checked),
                                'visibleFoundationCracksRemarks',
                                civilData.foundations.visibleFoundationCracksRemarks,
                                (e) => handleChange('foundations', 'visibleFoundationCracksRemarks', e.target.value),
                                'visibleFoundationCracks',
                                'visibleFoundationCracksPhotos',
                                'foundations'
                            )}

                            {renderCheckbox(
                                'Soil Erosion/Undermining',
                                civilData.foundations.soilErosionUndermining,
                                (e) => handleChange('foundations', 'soilErosionUndermining', e.target.checked),
                                'soilErosionUnderminingRemarks',
                                civilData.foundations.soilErosionUnderminingRemarks,
                                (e) => handleChange('foundations', 'soilErosionUnderminingRemarks', e.target.value),
                                'soilErosionUndermining',
                                'soilErosionPhotos',
                                'foundations'
                            )}

                            {renderSelect(
                                'Damp Proof Course',
                                civilData.foundations.dampProofCourse,
                                ['Present', 'Missing', 'Damaged'],
                                (e) => handleChange('foundations', 'dampProofCourse', e.target.value === 'Other' ? 'Other' : e.target.value || null),
                                'dampProofCourseOther',
                                civilData.foundations.dampProofCourseOther,
                                (e) => handleChange('foundations', 'dampProofCourseOther', e.target.value),
                                'dampProofCoursePhotos',
                                'foundations'
                            )}
                        </div>

                        {/* Plinth Area Photos Section - Updated */}
                        <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                                <div>
                                    <h4 style={{ margin: 0, color: '#495057' }}>Plinth Area Photos</h4>
                                    <p style={{ margin: '5px 0 0 0', fontSize: '14px', color: '#6c757d' }}>
                                        Mandatory photos showing the plinth area
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => openCamera('foundations', '', 'plinthAreaPhotos')}
                                    disabled={uploadingPhotos}
                                    style={{
                                        padding: '10px 16px',
                                        backgroundColor: uploadingPhotos ? '#6c757d' : '#28a745',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '6px',
                                        fontSize: '14px',
                                        cursor: uploadingPhotos ? 'not-allowed' : 'pointer',
                                        opacity: uploadingPhotos ? 0.7 : 1,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        fontWeight: '500'
                                    }}
                                >
                                    {uploadingPhotos ? (
                                        <>
                                            <span>⏳ Uploading...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>📸</span>
                                            <span>Capture Plinth Area Photos</span>
                                        </>
                                    )}
                                </button>
                            </div>

                            {renderPhotoGallery(civilData.foundations.photos.plinthAreaPhotos)}

                            {civilData.foundations.photos.plinthAreaPhotos.length === 0 && (
                                <div style={{
                                    padding: '20px',
                                    backgroundColor: 'white',
                                    borderRadius: '6px',
                                    border: '2px dashed #dee2e6',
                                    textAlign: 'center'
                                }}>
                                    <p style={{ margin: 0, color: '#6c757d' }}>
                                        No photos uploaded yet. Click the button above to capture mandatory plinth area photos.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Exposed Foundation Photos Section - Updated */}
                        <div style={{ marginTop: '20px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                                <div>
                                    <h4 style={{ margin: 0, color: '#495057' }}>Exposed Foundation Photos</h4>
                                    <p style={{ margin: '5px 0 0 0', fontSize: '14px', color: '#6c757d' }}>
                                        Photos showing any exposed foundation areas
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => openCamera('foundations', '', 'exposedFoundationPhotos')}
                                    disabled={uploadingPhotos}
                                    style={{
                                        padding: '10px 16px',
                                        backgroundColor: uploadingPhotos ? '#6c757d' : '#17a2b8',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '6px',
                                        fontSize: '14px',
                                        cursor: uploadingPhotos ? 'not-allowed' : 'pointer',
                                        opacity: uploadingPhotos ? 0.7 : 1,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        fontWeight: '500'
                                    }}
                                >
                                    {uploadingPhotos ? '⏳' : '📸'} Capture Exposed Foundation Photos
                                </button>
                            </div>

                            {renderPhotoGallery(civilData.foundations.photos.exposedFoundationPhotos)}
                        </div>

                        {renderRemarks(
                            'Foundations Remarks',
                            civilData.foundations.foundationsRemarks,
                            (e) => handleChange('foundations', 'foundationsRemarks', e.target.value),
                            'Additional remarks about foundations...'
                        )}
                    </div>
                );

            // Keep other case sections (columns, beams, slabs, crack, stairs, roof, external)
            // They should use the updated renderSelect and renderCheckbox functions

            default:
                return (
                    <div style={{ padding: '25px' }}>
                        <h2 style={{ marginTop: 0, color: '#2c3e50', marginBottom: '10px' }}>
                            {section.title}
                        </h2>

                        {renderPhotoStats()}

                        <div style={{
                            padding: '40px',
                            textAlign: 'center',
                            backgroundColor: '#f8f9fa',
                            borderRadius: '8px'
                        }}>
                            <p style={{ color: '#6c757d', fontSize: '16px' }}>
                                Section content will be displayed here.
                            </p>
                        </div>
                    </div>
                );
        }
    };

    // Loading state
    if (loading) {
        return (
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '400px',
                gap: '20px'
            }}>
                <div style={{
                    width: '50px',
                    height: '50px',
                    border: '5px solid #f3f3f3',
                    borderTop: '5px solid #007bff',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                }}></div>
                <p style={{ color: '#6c757d', fontSize: '16px' }}>Loading inspection data...</p>
            </div>
        );
    }

    // Authentication check
    if (!token) {
        return (
            <div style={{
                maxWidth: '600px',
                margin: '0 auto',
                padding: '40px 20px',
                textAlign: 'center'
            }}>
                <h2 style={{ color: '#dc3545', marginBottom: '20px' }}>Authentication Required</h2>
                <p style={{ marginBottom: '30px', color: '#6c757d' }}>
                    Please login to access the inspection form.
                </p>
                <button
                    onClick={() => navigate('/login')}
                    style={{
                        padding: '12px 30px',
                        backgroundColor: '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '16px'
                    }}
                >
                    Go to Login
                </button>
            </div>
        );
    }

    // Inspection ID check
    if (!inspectionId) {
        return (
            <div style={{
                maxWidth: '600px',
                margin: '0 auto',
                padding: '40px 20px',
                textAlign: 'center'
            }}>
                <h2 style={{ color: '#dc3545', marginBottom: '20px' }}>Inspection ID Missing</h2>
                <p style={{ marginBottom: '30px', color: '#6c757d' }}>
                    Please select an inspection from the dashboard.
                </p>
                <button
                    onClick={() => navigate('/inspec_admin_dashboard')}
                    style={{
                        padding: '12px 30px',
                        backgroundColor: '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '16px'
                    }}
                >
                    Go to Dashboard
                </button>
            </div>
        );
    }

    return (
        <>
            <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '30px',
                    flexWrap: 'wrap',
                    gap: '20px'
                }}>
                    <div>
                        <h1 style={{ margin: 0, fontSize: '28px', color: '#2c3e50' }}>
                            Civil & Structural Inspection
                        </h1>
                        <div style={{ margin: '5px 0 0 0', display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <p style={{ margin: 0, color: '#7f8c8d', fontSize: '14px' }}>
                                Section {currentSection + 1} of {sections.length} • Inspection ID: {inspectionId}
                            </p>
                            <span style={{
                                padding: '4px 8px',
                                backgroundColor: '#e8f4fd',
                                color: '#007bff',
                                borderRadius: '4px',
                                fontSize: '12px',
                                fontWeight: '500'
                            }}>
                                📸 Cloudinary Enabled
                            </span>
                        </div>
                    </div>
                    <button
                        onClick={() => navigate(-1)}
                        style={{
                            padding: '10px 20px',
                            backgroundColor: '#6c757d',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: '500'
                        }}
                    >
                        ← Back to Dashboard
                    </button>
                </div>

                {/* Message Display */}
                {message.text && (
                    <div style={{
                        padding: '12px 16px',
                        marginBottom: '20px',
                        backgroundColor: message.type === 'success' ? '#d4edda' :
                            message.type === 'error' ? '#f8d7da' :
                                message.type === 'warning' ? '#fff3cd' : '#cce5ff',
                        color: message.type === 'success' ? '#155724' :
                            message.type === 'error' ? '#721c24' :
                                message.type === 'warning' ? '#856404' : '#004085',
                        border: `1px solid ${message.type === 'success' ? '#c3e6cb' :
                            message.type === 'error' ? '#f5c6cb' :
                                message.type === 'warning' ? '#ffeaa7' : '#b8daff'}`,
                        borderRadius: '6px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <span>{message.text}</span>
                        <button
                            onClick={() => setMessage({ type: '', text: '' })}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: 'inherit',
                                cursor: 'pointer',
                                fontSize: '20px',
                                padding: '0 5px'
                            }}
                        >
                            ×
                        </button>
                    </div>
                )}

                {/* Progress Bar */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginBottom: '30px',
                    gap: '10px',
                    overflowX: 'auto',
                    padding: '10px 0'
                }}>
                    {sections.map((section, index) => (
                        <React.Fragment key={section.id}>
                            <button
                                onClick={() => setCurrentSection(index)}
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: '5px',
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    padding: '10px',
                                    minWidth: '80px',
                                    flexShrink: 0
                                }}
                            >
                                <div style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    backgroundColor: currentSection === index ? section.color : '#e9ecef',
                                    color: currentSection === index ? 'white' : '#6c757d',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: '600',
                                    fontSize: '14px',
                                    border: currentSection === index ? `2px solid ${section.color}` : '2px solid transparent'
                                }}>
                                    {index + 1}
                                </div>
                                <span style={{
                                    fontSize: '12px',
                                    fontWeight: currentSection === index ? '600' : '400',
                                    color: currentSection === index ? section.color : '#6c757d',
                                    textAlign: 'center'
                                }}>
                                    {section.title}
                                </span>
                            </button>
                            {index < sections.length - 1 && (
                                <div style={{
                                    flex: 1,
                                    height: '2px',
                                    backgroundColor: '#e9ecef',
                                    minWidth: '20px'
                                }}></div>
                            )}
                        </React.Fragment>
                    ))}
                </div>

                {/* Current Section Content */}
                <div style={{
                    backgroundColor: 'white',
                    borderRadius: '10px',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                    marginBottom: '30px'
                }}>
                    {renderCurrentSection()}
                </div>

                {/* Navigation Buttons */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '20px',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '10px',
                    flexWrap: 'wrap',
                    gap: '15px'
                }}>
                    <div>
                        {currentSection > 0 && (
                            <button
                                onClick={() => setCurrentSection(currentSection - 1)}
                                style={{
                                    padding: '10px 20px',
                                    backgroundColor: '#6c757d',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontWeight: '500'
                                }}
                            >
                                ← Previous Section
                            </button>
                        )}
                    </div>

                    <div style={{ display: 'flex', gap: '15px' }}>
                        {currentSection < sections.length - 1 ? (
                            <button
                                onClick={() => setCurrentSection(currentSection + 1)}
                                style={{
                                    padding: '10px 30px',
                                    backgroundColor: sections[currentSection].color,
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                    fontSize: '16px'
                                }}
                            >
                                Continue to Next Section →
                            </button>
                        ) : (
                            <button
                                onClick={handleSubmit}
                                disabled={submitting || uploadingPhotos}
                                style={{
                                    padding: '10px 30px',
                                    backgroundColor: uploadingPhotos ? '#6c757d' : '#28a745',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: (submitting || uploadingPhotos) ? 'not-allowed' : 'pointer',
                                    opacity: (submitting || uploadingPhotos) ? 0.7 : 1,
                                    fontWeight: '600',
                                    fontSize: '16px'
                                }}
                            >
                                {submitting ? 'Saving...' :
                                    uploadingPhotos ? 'Uploading Photos...' : 'Complete Inspection ✓'}
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Camera Modal */}
            {showCamera && (
                <CameraCapture
                    onCapture={handleCameraCapture}
                    onClose={() => setShowCamera(false)}
                    maxPhotos={10}
                    initialPhotos={[]}
                    isUploading={uploadingPhotos}
                />
            )}

            {/* Add CSS for spinner animation */}
            <style>
                {`
                    @keyframes spin {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(360deg); }
                    }
                `}
            </style>
        </>
    );
};

export default CivilInspectionForm;