import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';

const PlumbingInspectionForm = ({ initialPlumbingData = null, onUpdate }) => {
    const navigate = useNavigate();
    const { id } = useParams(); // Get inspectionId from URL params

    const inspectionId = id;

    // Initialize state with plumbing structure
    const [plumbingData, setPlumbingData] = useState({
        waterSupply: {
            source: null,
            pipeMaterial: null,
            leakageSigns: false,
            waterPressure: null,
            isolationValvesAccessible: false,
            photos: {
                sourcePhotos: [],
                pipeMaterialPhotos: [],
                leakagePhotos: [],
                pressurePhotos: [],
                valvesPhotos: []
            }
        },
        waterTanks: {
            structuralCondition: null,
            leakage: false,
            cleaningAccess: null,
            overflowPipe: false,
            airLockPipe: false,
            coverCondition: null,
            photos: {
                conditionPhotos: [],
                leakagePhotos: [],
                accessPhotos: [],
                overflowPhotos: [],
                coverPhotos: []
            }
        },
        fixtures: {
            fixtureBrandQuality: null,
            brand: null,
            wcDistanceFromWalls: null,
            wcBasinSealing: null,
            rubberSealOnPTrap: false,
            waterSealInWC: null,
            photos: {
                brandPhotos: [],
                wcDistancePhotos: [],
                sealingPhotos: [],
                pTrapPhotos: [],
                waterSealPhotos: []
            }
        },
        drainageWaste: {
            manholePlaster: null,
            manholeLevel: null,
            ventPipes: null,
            roofDrainBlockage: false,
            washroomFloorSlopes: null,
            photos: {
                manholePlasterPhotos: [],
                manholeLevelPhotos: [],
                ventPipesPhotos: [],
                drainBlockagePhotos: [],
                floorSlopePhotos: []
            }
        },
        geyserGas: {
            geyserLocation: null,
            safetyValveInstalled: false,
            tprDischargePipe: null,
            gasLineInstallation: null,
            photos: {
                locationPhotos: [],
                valvePhotos: [],
                dischargePipePhotos: [],
                gasLinePhotos: []
            }
        }
    });

    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [currentSection, setCurrentSection] = useState(0);
    const [sectionProgress, setSectionProgress] = useState({
        0: false, // Water Supply
        1: false, // Water Tanks
        2: false, // Fixtures
        3: false, // Drainage
        4: false  // Geyser & Gas
    });

    const sections = [
        { id: 'waterSupply', title: 'Water Supply System', color: '#007bff' },
        { id: 'waterTanks', title: 'Water Tanks', color: '#28a745' },
        { id: 'fixtures', title: 'Fixtures & Washrooms', color: '#17a2b8' },
        { id: 'drainage', title: 'Drainage & Waste', color: '#ffc107' },
        { id: 'geyser', title: 'Geyser & Gas', color: '#dc3545' }
    ];

    // Get token from localStorage
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');

    // Create axios instance with default headers
    const api = axios.create({
        baseURL: 'http://localhost:6565',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : ''
        }
    });

    // Fetch inspection data if initialPlumbingData not provided
    useEffect(() => {
        if (!inspectionId) {
            setMessage({
                type: 'error',
                text: 'Inspection ID is missing. Please go back and select an inspection.'
            });
            return;
        }

        if (!initialPlumbingData && inspectionId) {
            fetchInspectionData();
        } else if (initialPlumbingData) {
            setPlumbingData(initialPlumbingData);
        }
    }, [inspectionId, initialPlumbingData]);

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
            const response = await api.get(
                `/api/auth/inspections/${inspectionId}`
            );
            if (response.data && response.data.plumbingSanitary) {
                setPlumbingData(response.data.plumbingSanitary);
            }
            setMessage({ type: 'success', text: 'Plumbing data loaded successfully' });
        } catch (error) {
            console.error('Error fetching inspection data:', error);

            if (error.response?.status === 401 || error.response?.status === 403) {
                setMessage({
                    type: 'error',
                    text: 'Session expired. Please login again.'
                });
                setTimeout(() => {
                    navigate('/login');
                }, 2000);
            } else if (error.response?.status === 404) {
                setMessage({
                    type: 'error',
                    text: 'Inspection not found. Please check the ID.'
                });
            } else {
                setMessage({
                    type: 'error',
                    text: error.response?.data?.message || 'Failed to load inspection data.'
                });
            }
        } finally {
            setLoading(false);
        }
    };

    // Handler for section fields
    const handleChange = (section, field, value) => {
        setPlumbingData(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [field]: value
            }
        }));
    };

    // Handler for photo fields
    const handlePhotoChange = (section, photoField, value) => {
        const photoArray = value ? value.split(',').map(url => url.trim()).filter(url => url) : [];

        setPlumbingData(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                photos: {
                    ...prev[section].photos,
                    [photoField]: photoArray
                }
            }
        }));
    };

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
            const dataToSend = {
                waterSupply: {
                    source: plumbingData.waterSupply.source || null,
                    pipeMaterial: plumbingData.waterSupply.pipeMaterial || null,
                    leakageSigns: Boolean(plumbingData.waterSupply.leakageSigns),
                    waterPressure: plumbingData.waterSupply.waterPressure || null,
                    isolationValvesAccessible: Boolean(plumbingData.waterSupply.isolationValvesAccessible),
                    photos: plumbingData.waterSupply.photos || {
                        sourcePhotos: [],
                        pipeMaterialPhotos: [],
                        leakagePhotos: [],
                        pressurePhotos: [],
                        valvesPhotos: []
                    }
                },
                waterTanks: {
                    structuralCondition: plumbingData.waterTanks.structuralCondition || null,
                    leakage: Boolean(plumbingData.waterTanks.leakage),
                    cleaningAccess: plumbingData.waterTanks.cleaningAccess || null,
                    overflowPipe: Boolean(plumbingData.waterTanks.overflowPipe),
                    airLockPipe: Boolean(plumbingData.waterTanks.airLockPipe),
                    coverCondition: plumbingData.waterTanks.coverCondition || null,
                    photos: plumbingData.waterTanks.photos || {
                        conditionPhotos: [],
                        leakagePhotos: [],
                        accessPhotos: [],
                        overflowPhotos: [],
                        coverPhotos: []
                    }
                },
                fixtures: {
                    fixtureBrandQuality: plumbingData.fixtures.fixtureBrandQuality || null,
                    brand: plumbingData.fixtures.brand || null,
                    wcDistanceFromWalls: plumbingData.fixtures.wcDistanceFromWalls || null,
                    wcBasinSealing: plumbingData.fixtures.wcBasinSealing || null,
                    rubberSealOnPTrap: Boolean(plumbingData.fixtures.rubberSealOnPTrap),
                    waterSealInWC: plumbingData.fixtures.waterSealInWC || null,
                    photos: plumbingData.fixtures.photos || {
                        brandPhotos: [],
                        wcDistancePhotos: [],
                        sealingPhotos: [],
                        pTrapPhotos: [],
                        waterSealPhotos: []
                    }
                },
                drainageWaste: {
                    manholePlaster: plumbingData.drainageWaste.manholePlaster || null,
                    manholeLevel: plumbingData.drainageWaste.manholeLevel || null,
                    ventPipes: plumbingData.drainageWaste.ventPipes || null,
                    roofDrainBlockage: Boolean(plumbingData.drainageWaste.roofDrainBlockage),
                    washroomFloorSlopes: plumbingData.drainageWaste.washroomFloorSlopes || null,
                    photos: plumbingData.drainageWaste.photos || {
                        manholePlasterPhotos: [],
                        manholeLevelPhotos: [],
                        ventPipesPhotos: [],
                        drainBlockagePhotos: [],
                        floorSlopePhotos: []
                    }
                },
                geyserGas: {
                    geyserLocation: plumbingData.geyserGas.geyserLocation || null,
                    safetyValveInstalled: Boolean(plumbingData.geyserGas.safetyValveInstalled),
                    tprDischargePipe: plumbingData.geyserGas.tprDischargePipe || null,
                    gasLineInstallation: plumbingData.geyserGas.gasLineInstallation || null,
                    photos: plumbingData.geyserGas.photos || {
                        locationPhotos: [],
                        valvePhotos: [],
                        dischargePipePhotos: [],
                        gasLinePhotos: []
                    }
                }
            };

            console.log('📤 Sending plumbing data:', JSON.stringify(dataToSend, null, 2));

            const response = await api.put(
                `/api/auth/inspections/${inspectionId}/part?part=plumbing`,
                dataToSend
            );

            console.log('✅ Response from server:', response.data);

            if (response.data && response.data.success) {
                setMessage({
                    type: 'success',
                    text: '✅ Plumbing inspection data saved successfully! Redirecting to dashboard in 3 seconds...'
                });

                if (response.data.inspection && response.data.inspection.plumbingSanitary) {
                    setPlumbingData(response.data.inspection.plumbingSanitary);
                }

                if (onUpdate) {
                    onUpdate(response.data);
                }

                // Start countdown for navigation
                let secondsLeft = 3;
                const countdownInterval = setInterval(() => {
                    secondsLeft--;

                    if (secondsLeft > 0) {
                        setMessage({
                            type: 'success',
                            text: `✅ Plumbing inspection data saved successfully! Redirecting to dashboard in ${secondsLeft} seconds...`
                        });
                    } else {
                        clearInterval(countdownInterval);
                        navigate('/inspec_admin_dashboard');
                    }
                }, 1000);

            } else {
                throw new Error(response.data?.message || 'Failed to save data');
            }

        } catch (error) {
            console.error('❌ Error saving plumbing data:', error);

            if (error.response) {
                console.error('Error response data:', error.response.data);
                console.error('Error status:', error.response.status);

                if (error.response.status === 401 || error.response.status === 403) {
                    setMessage({
                        type: 'error',
                        text: 'Session expired. Please login again.'
                    });
                    setTimeout(() => {
                        navigate('/login');
                    }, 2000);
                    return;
                }

                // If 400 error, try alternative approach
                if (error.response.status === 400) {
                    try {
                        console.log('🔄 Trying alternative approach with data wrapper...');

                        const wrappedData = { data: plumbingData };

                        const retryResponse = await api.put(
                            `/api/auth/inspections/${inspectionId}/part?part=plumbing`,
                            wrappedData
                        );

                        if (retryResponse.data.success) {
                            setMessage({
                                type: 'success',
                                text: '✅ Data saved successfully! Redirecting to dashboard in 3 seconds...'
                            });

                            if (onUpdate) onUpdate(retryResponse.data);

                            setTimeout(() => {
                                navigate('/dashboard');
                            }, 3000);

                            return;
                        }
                    } catch (secondError) {
                        console.error('Second error:', secondError);
                        setMessage({
                            type: 'error',
                            text: secondError.response?.data?.message || 'Failed to save data after retry.'
                        });
                        return;
                    }
                }

                setMessage({
                    type: 'error',
                    text: error.response.data?.message || `Server error: ${error.response.status}`
                });

            } else if (error.request) {
                setMessage({
                    type: 'error',
                    text: 'Network error. Please check your connection and try again.'
                });
            } else {
                setMessage({
                    type: 'error',
                    text: error.message || 'Failed to save data. Please try again.'
                });
            }
        } finally {
            setSubmitting(false);
        }
    };

    const markSectionComplete = () => {
        setSectionProgress(prev => ({
            ...prev,
            [currentSection]: true
        }));

        if (currentSection < sections.length - 1) {
            setCurrentSection(currentSection + 1);
        }
    };

    const goToSection = (index) => {
        setCurrentSection(index);
    };

    const goBack = () => {
        if (currentSection > 0) {
            setCurrentSection(currentSection - 1);
        }
    };

    const goNext = () => {
        if (currentSection < sections.length - 1) {
            setCurrentSection(currentSection + 1);
        }
    };

    // Render select input
    const renderSelect = (label, value, options, onChange, placeholder = 'Select...') => (
        <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', color: '#495057' }}>
                {label}:
            </label>
            <select
                value={value || ''}
                onChange={onChange}
                style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #ced4da',
                    borderRadius: '6px',
                    fontSize: '16px',
                    backgroundColor: 'white'
                }}
            >
                <option value="">{placeholder}</option>
                {options.map(option => (
                    <option key={option} value={option}>{option}</option>
                ))}
            </select>
        </div>
    );

    // Render checkbox input
    const renderCheckbox = (label, checked, onChange) => (
        <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                <input
                    type="checkbox"
                    checked={checked}
                    onChange={onChange}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <span style={{ color: checked ? '#28a745' : '#495057', fontWeight: checked ? '600' : '400' }}>
                    {label}
                </span>
            </label>
        </div>
    );

    // Render photo input
    const renderPhotoInput = (label, photos, onChange) => (
        <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', color: '#495057' }}>
                {label} (comma-separated URLs):
            </label>
            <input
                type="text"
                value={Array.isArray(photos) ? photos.join(', ') : ''}
                onChange={onChange}
                placeholder="https://example.com/photo1.jpg, https://example.com/photo2.jpg"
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

    // Render current section
    const renderCurrentSection = () => {
        const section = sections[currentSection];

        switch (section.id) {
            case 'waterSupply':
                return (
                    <div style={{ padding: '25px' }}>
                        <h2 style={{ marginTop: 0, color: '#2c3e50', marginBottom: '25px' }}>
                            1. Water Supply System
                        </h2>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                            {renderSelect(
                                'Water Source',
                                plumbingData.waterSupply.source,
                                ['Municipal', 'Bore', 'Tank'],
                                (e) => handleChange('waterSupply', 'source', e.target.value || null)
                            )}

                            {renderSelect(
                                'Pipe Material',
                                plumbingData.waterSupply.pipeMaterial,
                                ['GI', 'PPR', 'CPVC'],
                                (e) => handleChange('waterSupply', 'pipeMaterial', e.target.value || null)
                            )}

                            {renderCheckbox(
                                'Leakage Signs',
                                plumbingData.waterSupply.leakageSigns,
                                (e) => handleChange('waterSupply', 'leakageSigns', e.target.checked)
                            )}

                            {renderSelect(
                                'Water Pressure',
                                plumbingData.waterSupply.waterPressure,
                                ['Adequate', 'Low'],
                                (e) => handleChange('waterSupply', 'waterPressure', e.target.value || null)
                            )}

                            {renderCheckbox(
                                'Isolation Valves Accessible',
                                plumbingData.waterSupply.isolationValvesAccessible,
                                (e) => handleChange('waterSupply', 'isolationValvesAccessible', e.target.checked)
                            )}
                        </div>

                        <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                            <h3 style={{ marginTop: 0, color: '#495057' }}>📸 Water Supply Photos</h3>
                            {renderPhotoInput(
                                'Source Photos',
                                plumbingData.waterSupply.photos.sourcePhotos,
                                (e) => handlePhotoChange('waterSupply', 'sourcePhotos', e.target.value)
                            )}

                            {renderPhotoInput(
                                'Pipe Material Photos',
                                plumbingData.waterSupply.photos.pipeMaterialPhotos,
                                (e) => handlePhotoChange('waterSupply', 'pipeMaterialPhotos', e.target.value)
                            )}
                        </div>
                    </div>
                );

            case 'waterTanks':
                return (
                    <div style={{ padding: '25px' }}>
                        <h2 style={{ marginTop: 0, color: '#2c3e50', marginBottom: '25px' }}>
                            2. Water Tanks
                        </h2>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                            {renderSelect(
                                'Structural Condition',
                                plumbingData.waterTanks.structuralCondition,
                                ['Good', 'Cracked'],
                                (e) => handleChange('waterTanks', 'structuralCondition', e.target.value || null)
                            )}

                            {renderCheckbox(
                                'Leakage',
                                plumbingData.waterTanks.leakage,
                                (e) => handleChange('waterTanks', 'leakage', e.target.checked)
                            )}

                            {renderSelect(
                                'Cleaning Access',
                                plumbingData.waterTanks.cleaningAccess,
                                ['Available', 'Not Available'],
                                (e) => handleChange('waterTanks', 'cleaningAccess', e.target.value || null)
                            )}

                            {renderCheckbox(
                                'Overflow Pipe',
                                plumbingData.waterTanks.overflowPipe,
                                (e) => handleChange('waterTanks', 'overflowPipe', e.target.checked)
                            )}

                            {renderCheckbox(
                                'Air Lock Pipe',
                                plumbingData.waterTanks.airLockPipe,
                                (e) => handleChange('waterTanks', 'airLockPipe', e.target.checked)
                            )}

                            {renderSelect(
                                'Cover Condition',
                                plumbingData.waterTanks.coverCondition,
                                ['Proper', 'Missing'],
                                (e) => handleChange('waterTanks', 'coverCondition', e.target.value || null)
                            )}
                        </div>
                    </div>
                );

            case 'fixtures':
                return (
                    <div style={{ padding: '25px' }}>
                        <h2 style={{ marginTop: 0, color: '#2c3e50', marginBottom: '25px' }}>
                            3. Fixtures & Washrooms
                        </h2>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                            {renderSelect(
                                'Fixture Brand Quality',
                                plumbingData.fixtures.fixtureBrandQuality,
                                ['Standard', 'Substandard'],
                                (e) => handleChange('fixtures', 'fixtureBrandQuality', e.target.value || null)
                            )}

                            {renderSelect(
                                'Brand',
                                plumbingData.fixtures.brand,
                                [
                                    'Master Sanitary', 'Sonex Sanitary', 'Porta Sanitary',
                                    'Brite Sanitary', 'Royal Sanitary', 'Cotto Pakistan',
                                    'Ittehad Ceramics', 'Matco Sanitary', 'Fine Sanitary',
                                    'Classic Sanitary'
                                ],
                                (e) => handleChange('fixtures', 'brand', e.target.value || null)
                            )}

                            {renderSelect(
                                'WC Distance from Walls',
                                plumbingData.fixtures.wcDistanceFromWalls,
                                ['Correct', 'Incorrect'],
                                (e) => handleChange('fixtures', 'wcDistanceFromWalls', e.target.value || null)
                            )}

                            {renderSelect(
                                'WC Basin Sealing',
                                plumbingData.fixtures.wcBasinSealing,
                                ['Proper', 'Improper'],
                                (e) => handleChange('fixtures', 'wcBasinSealing', e.target.value || null)
                            )}

                            {renderCheckbox(
                                'Rubber Seal on P-Trap',
                                plumbingData.fixtures.rubberSealOnPTrap,
                                (e) => handleChange('fixtures', 'rubberSealOnPTrap', e.target.checked)
                            )}

                            {renderSelect(
                                'Water Seal in WC',
                                plumbingData.fixtures.waterSealInWC,
                                ['Present', 'Absent'],
                                (e) => handleChange('fixtures', 'waterSealInWC', e.target.value || null)
                            )}
                        </div>
                    </div>
                );

            case 'drainage':
                return (
                    <div style={{ padding: '25px' }}>
                        <h2 style={{ marginTop: 0, color: '#2c3e50', marginBottom: '25px' }}>
                            4. Drainage & Waste System
                        </h2>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                            {renderSelect(
                                'Manhole Plaster',
                                plumbingData.drainageWaste.manholePlaster,
                                ['OK', 'Poor'],
                                (e) => handleChange('drainageWaste', 'manholePlaster', e.target.value || null)
                            )}

                            {renderSelect(
                                'Manhole Level',
                                plumbingData.drainageWaste.manholeLevel,
                                ['Correct', 'Incorrect'],
                                (e) => handleChange('drainageWaste', 'manholeLevel', e.target.value || null)
                            )}

                            {renderSelect(
                                'Vent Pipes',
                                plumbingData.drainageWaste.ventPipes,
                                ['Present', 'Missing'],
                                (e) => handleChange('drainageWaste', 'ventPipes', e.target.value || null)
                            )}

                            {renderCheckbox(
                                'Roof Drain Blockage',
                                plumbingData.drainageWaste.roofDrainBlockage,
                                (e) => handleChange('drainageWaste', 'roofDrainBlockage', e.target.checked)
                            )}

                            {renderSelect(
                                'Washroom Floor Slopes',
                                plumbingData.drainageWaste.washroomFloorSlopes,
                                ['Correct', 'Incorrect'],
                                (e) => handleChange('drainageWaste', 'washroomFloorSlopes', e.target.value || null)
                            )}
                        </div>
                    </div>
                );

            case 'geyser':
                return (
                    <div style={{ padding: '25px' }}>
                        <h2 style={{ marginTop: 0, color: '#2c3e50', marginBottom: '25px' }}>
                            5. Geyser & Gas System
                        </h2>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                            {renderSelect(
                                'Geyser Location',
                                plumbingData.geyserGas.geyserLocation,
                                ['Safe', 'Unsafe'],
                                (e) => handleChange('geyserGas', 'geyserLocation', e.target.value || null)
                            )}

                            {renderCheckbox(
                                'Safety Valve Installed',
                                plumbingData.geyserGas.safetyValveInstalled,
                                (e) => handleChange('geyserGas', 'safetyValveInstalled', e.target.checked)
                            )}

                            {renderSelect(
                                'TPR Discharge Pipe',
                                plumbingData.geyserGas.tprDischargePipe,
                                ['Proper', 'Missing'],
                                (e) => handleChange('geyserGas', 'tprDischargePipe', e.target.value || null)
                            )}

                            {renderSelect(
                                'Gas Line Installation',
                                plumbingData.geyserGas.gasLineInstallation,
                                ['Standard', 'Sub-Standard'],
                                (e) => handleChange('geyserGas', 'gasLineInstallation', e.target.value || null)
                            )}
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '400px'
            }}>
                <p>Loading plumbing inspection data...</p>
            </div>
        );
    }

    // Check if user is authenticated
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

    // Check if inspectionId is available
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
                    onClick={() => navigate('/dashboard')}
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
                    <h1 style={{ margin: 0, fontSize: '28px', color: '#2c3e50' }}>Plumbing & Sanitary Inspection</h1>
                    <p style={{ margin: '5px 0 0 0', color: '#7f8c8d', fontSize: '14px' }}>
                        Section {currentSection + 1} of {sections.length} • Inspection ID: {inspectionId}
                    </p>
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

            {message.text && (
                <div style={{
                    padding: '12px 16px',
                    marginBottom: '20px',
                    backgroundColor: message.type === 'success' ? '#d4edda' : '#f8d7da',
                    color: message.type === 'success' ? '#155724' : '#721c24',
                    border: `1px solid ${message.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`,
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
                            onClick={() => goToSection(index)}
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
                                backgroundColor: currentSection === index ? section.color :
                                    sectionProgress[index] ? '#28a745' : '#e9ecef',
                                color: currentSection === index ? 'white' :
                                    sectionProgress[index] ? 'white' : '#6c757d',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: '600',
                                fontSize: '14px',
                                border: sectionProgress[index] ? '2px solid #28a745' :
                                    currentSection === index ? `2px solid ${section.color}` : '2px solid transparent',
                                transition: 'all 0.3s'
                            }}>
                                {index + 1}
                            </div>
                            <span style={{
                                fontSize: '12px',
                                fontWeight: currentSection === index ? '600' : '400',
                                color: currentSection === index ? section.color :
                                    sectionProgress[index] ? '#28a745' : '#6c757d',
                                textAlign: 'center',
                                lineHeight: '1.2'
                            }}>
                                {section.title}
                            </span>
                        </button>
                        {index < sections.length - 1 && (
                            <div style={{
                                flex: 1,
                                height: '2px',
                                backgroundColor: sectionProgress[index] ? '#28a745' : '#e9ecef',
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
                            onClick={goBack}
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
                            onClick={markSectionComplete}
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
                            Save & Continue →
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            disabled={submitting}
                            style={{
                                padding: '10px 30px',
                                backgroundColor: '#28a745',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: submitting ? 'not-allowed' : 'pointer',
                                opacity: submitting ? 0.7 : 1,
                                fontWeight: '600',
                                fontSize: '16px'
                            }}
                        >
                            {submitting ? 'Saving...' : 'Complete Plumbing Inspection ✓'}
                        </button>
                    )}
                </div>

                <div>
                    {currentSection < sections.length - 1 && (
                        <button
                            onClick={goNext}
                            style={{
                                padding: '10px 20px',
                                backgroundColor: 'transparent',
                                color: sections[currentSection].color,
                                border: `1px solid ${sections[currentSection].color}`,
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontWeight: '500'
                            }}
                        >
                            Skip for now →
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PlumbingInspectionForm;