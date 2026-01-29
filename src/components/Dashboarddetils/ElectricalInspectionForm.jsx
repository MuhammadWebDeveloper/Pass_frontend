import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';

const ElectricalInspectionForm = ({ initialElectricalData = null, onUpdate }) => {
    const navigate = useNavigate();
    const { id } = useParams(); // Get inspectionId from URL params

    const inspectionId = id;

    // Initialize state with electrical structure
    const [electricalData, setElectricalData] = useState({
        incomingSupply: {
            meterCondition: null,
            mainIsolator: null,
            loadAdequacy: null,
            unauthorizedConnections: false,
            photos: {
                meterPhotos: [],
                isolatorPhotos: [],
                loadPhotos: [],
                connectionsPhotos: []
            }
        },
        distributionBoards: {
            dbLabelling: null,
            circuitSegregation: false,
            mcbMccbRating: null,
            rcdElcb: null,
            dbEnclosure: null,
            photos: {
                labellingPhotos: [],
                circuitPhotos: [],
                mcbPhotos: [],
                rcdPhotos: [],
                enclosurePhotos: []
            }
        },
        wiringSystem: {
            conduitType: null,
            exposedWiring: false,
            jointQuality: null,
            overloadingSigns: false,
            photos: {
                conduitPhotos: [],
                exposedWiringPhotos: [],
                jointPhotos: [],
                overloadingPhotos: []
            }
        },
        earthingProtection: {
            earthPit: null,
            earthContinuity: null,
            neutralEarthSeparation: null,
            metallicBonding: null,
            photos: {
                earthPitPhotos: [],
                continuityPhotos: [],
                separationPhotos: [],
                bondingPhotos: []
            }
        },
        fixturesSafety: {
            switchesSockets: null,
            burnMarks: false,
            rcdGfciTest: null,
            smokeCoDetectors: null,
            photos: {
                switchesPhotos: [],
                burnMarksPhotos: [],
                rcdTestPhotos: [],
                detectorPhotos: []
            }
        },
        solarSystem: {
            panelFixingOrientation: null,
            equipmentQuality: null,
            acdcLabelling: null,
            inverterVentilation: null,
            panelInverterEarthing: null,
            surgeProtectionDevice: null,
            shadingIssue: false,
            photos: {
                panelPhotos: [],
                equipmentPhotos: [],
                labellingPhotos: [],
                ventilationPhotos: [],
                earthingPhotos: [],
                surgeProtectionPhotos: [],
                shadingPhotos: []
            }
        }
    });

    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [currentSection, setCurrentSection] = useState(0);
    const [sectionProgress, setSectionProgress] = useState({
        0: false, // Incoming Supply
        1: false, // Distribution Boards
        2: false, // Wiring System
        3: false, // Earthing & Protection
        4: false, // Fixtures & Safety
        5: false  // Solar System
    });

    const sections = [
        { id: 'incomingSupply', title: 'Incoming Supply', color: '#007bff' },
        { id: 'distributionBoards', title: 'Distribution Boards', color: '#28a745' },
        { id: 'wiringSystem', title: 'Wiring System', color: '#17a2b8' },
        { id: 'earthingProtection', title: 'Earthing & Protection', color: '#ffc107' },
        { id: 'fixturesSafety', title: 'Fixtures & Safety', color: '#dc3545' },
        { id: 'solarSystem', title: 'Solar System', color: '#6f42c1' }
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

    // Fetch inspection data if initialElectricalData not provided
    useEffect(() => {
        if (!inspectionId) {
            setMessage({
                type: 'error',
                text: 'Inspection ID is missing. Please go back and select an inspection.'
            });
            return;
        }

        if (!initialElectricalData && inspectionId) {
            fetchInspectionData();
        } else if (initialElectricalData) {
            setElectricalData(initialElectricalData);
        }
    }, [inspectionId, initialElectricalData]);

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
            if (response.data && response.data.electricalSolar) {
                setElectricalData(response.data.electricalSolar);
            }
            setMessage({ type: 'success', text: 'Electrical data loaded successfully' });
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
        setElectricalData(prev => ({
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

        setElectricalData(prev => ({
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
                incomingSupply: {
                    meterCondition: electricalData.incomingSupply.meterCondition || null,
                    mainIsolator: electricalData.incomingSupply.mainIsolator || null,
                    loadAdequacy: electricalData.incomingSupply.loadAdequacy || null,
                    unauthorizedConnections: Boolean(electricalData.incomingSupply.unauthorizedConnections),
                    photos: electricalData.incomingSupply.photos || {
                        meterPhotos: [],
                        isolatorPhotos: [],
                        loadPhotos: [],
                        connectionsPhotos: []
                    }
                },
                distributionBoards: {
                    dbLabelling: electricalData.distributionBoards.dbLabelling || null,
                    circuitSegregation: Boolean(electricalData.distributionBoards.circuitSegregation),
                    mcbMccbRating: electricalData.distributionBoards.mcbMccbRating || null,
                    rcdElcb: electricalData.distributionBoards.rcdElcb || null,
                    dbEnclosure: electricalData.distributionBoards.dbEnclosure || null,
                    photos: electricalData.distributionBoards.photos || {
                        labellingPhotos: [],
                        circuitPhotos: [],
                        mcbPhotos: [],
                        rcdPhotos: [],
                        enclosurePhotos: []
                    }
                },
                wiringSystem: {
                    conduitType: electricalData.wiringSystem.conduitType || null,
                    exposedWiring: Boolean(electricalData.wiringSystem.exposedWiring),
                    jointQuality: electricalData.wiringSystem.jointQuality || null,
                    overloadingSigns: Boolean(electricalData.wiringSystem.overloadingSigns),
                    photos: electricalData.wiringSystem.photos || {
                        conduitPhotos: [],
                        exposedWiringPhotos: [],
                        jointPhotos: [],
                        overloadingPhotos: []
                    }
                },
                earthingProtection: {
                    earthPit: electricalData.earthingProtection.earthPit || null,
                    earthContinuity: electricalData.earthingProtection.earthContinuity || null,
                    neutralEarthSeparation: electricalData.earthingProtection.neutralEarthSeparation || null,
                    metallicBonding: electricalData.earthingProtection.metallicBonding || null,
                    photos: electricalData.earthingProtection.photos || {
                        earthPitPhotos: [],
                        continuityPhotos: [],
                        separationPhotos: [],
                        bondingPhotos: []
                    }
                },
                fixturesSafety: {
                    switchesSockets: electricalData.fixturesSafety.switchesSockets || null,
                    burnMarks: Boolean(electricalData.fixturesSafety.burnMarks),
                    rcdGfciTest: electricalData.fixturesSafety.rcdGfciTest || null,
                    smokeCoDetectors: electricalData.fixturesSafety.smokeCoDetectors || null,
                    photos: electricalData.fixturesSafety.photos || {
                        switchesPhotos: [],
                        burnMarksPhotos: [],
                        rcdTestPhotos: [],
                        detectorPhotos: []
                    }
                },
                solarSystem: {
                    panelFixingOrientation: electricalData.solarSystem.panelFixingOrientation || null,
                    equipmentQuality: electricalData.solarSystem.equipmentQuality || null,
                    acdcLabelling: electricalData.solarSystem.acdcLabelling || null,
                    inverterVentilation: electricalData.solarSystem.inverterVentilation || null,
                    panelInverterEarthing: electricalData.solarSystem.panelInverterEarthing || null,
                    surgeProtectionDevice: electricalData.solarSystem.surgeProtectionDevice || null,
                    shadingIssue: Boolean(electricalData.solarSystem.shadingIssue),
                    photos: electricalData.solarSystem.photos || {
                        panelPhotos: [],
                        equipmentPhotos: [],
                        labellingPhotos: [],
                        ventilationPhotos: [],
                        earthingPhotos: [],
                        surgeProtectionPhotos: [],
                        shadingPhotos: []
                    }
                }
            };

            console.log('📤 Sending electrical data:', JSON.stringify(dataToSend, null, 2));

            const response = await api.put(
                `/api/auth/inspections/${inspectionId}/part?part=electrical`,
                dataToSend
            );

            console.log('✅ Response from server:', response.data);

            if (response.data && response.data.success) {
                setMessage({
                    type: 'success',
                    text: '✅ Electrical inspection data saved successfully! Redirecting to dashboard in 3 seconds...'
                });

                if (response.data.inspection && response.data.inspection.electricalSolar) {
                    setElectricalData(response.data.inspection.electricalSolar);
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
                            text: `✅ Electrical inspection data saved successfully! Redirecting to dashboard in ${secondsLeft} seconds...`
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
            console.error('❌ Error saving electrical data:', error);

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

                        const wrappedData = { data: electricalData };

                        const retryResponse = await api.put(
                            `/api/auth/inspections/${inspectionId}/part?part=electrical`,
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
            case 'incomingSupply':
                return (
                    <div style={{ padding: '25px' }}>
                        <h2 style={{ marginTop: 0, color: '#2c3e50', marginBottom: '25px' }}>
                            1. Incoming Electrical Supply
                        </h2>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                            {renderSelect(
                                'Meter Condition',
                                electricalData.incomingSupply.meterCondition,
                                ['Good', 'Damaged'],
                                (e) => handleChange('incomingSupply', 'meterCondition', e.target.value || null)
                            )}

                            {renderSelect(
                                'Main Isolator',
                                electricalData.incomingSupply.mainIsolator,
                                ['Present', 'Missing'],
                                (e) => handleChange('incomingSupply', 'mainIsolator', e.target.value || null)
                            )}

                            {renderSelect(
                                'Load Adequacy',
                                electricalData.incomingSupply.loadAdequacy,
                                ['Adequate', 'Overloaded'],
                                (e) => handleChange('incomingSupply', 'loadAdequacy', e.target.value || null)
                            )}

                            {renderCheckbox(
                                'Unauthorized Connections',
                                electricalData.incomingSupply.unauthorizedConnections,
                                (e) => handleChange('incomingSupply', 'unauthorizedConnections', e.target.checked)
                            )}
                        </div>

                        <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                            <h3 style={{ marginTop: 0, color: '#495057' }}>📸 Incoming Supply Photos</h3>
                            {renderPhotoInput(
                                'Meter Photos',
                                electricalData.incomingSupply.photos.meterPhotos,
                                (e) => handlePhotoChange('incomingSupply', 'meterPhotos', e.target.value)
                            )}

                            {renderPhotoInput(
                                'Isolator Photos',
                                electricalData.incomingSupply.photos.isolatorPhotos,
                                (e) => handlePhotoChange('incomingSupply', 'isolatorPhotos', e.target.value)
                            )}
                        </div>
                    </div>
                );

            case 'distributionBoards':
                return (
                    <div style={{ padding: '25px' }}>
                        <h2 style={{ marginTop: 0, color: '#2c3e50', marginBottom: '25px' }}>
                            2. Distribution Boards (DB)
                        </h2>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                            {renderSelect(
                                'DB Labelling',
                                electricalData.distributionBoards.dbLabelling,
                                ['Proper', 'Missing'],
                                (e) => handleChange('distributionBoards', 'dbLabelling', e.target.value || null)
                            )}

                            {renderCheckbox(
                                'Circuit Segregation',
                                electricalData.distributionBoards.circuitSegregation,
                                (e) => handleChange('distributionBoards', 'circuitSegregation', e.target.checked)
                            )}

                            {renderSelect(
                                'MCB/MCCB Rating',
                                electricalData.distributionBoards.mcbMccbRating,
                                ['Correct', 'Incorrect'],
                                (e) => handleChange('distributionBoards', 'mcbMccbRating', e.target.value || null)
                            )}

                            {renderSelect(
                                'RCD/ELCB Installation',
                                electricalData.distributionBoards.rcdElcb,
                                ['Installed', 'Not Installed'],
                                (e) => handleChange('distributionBoards', 'rcdElcb', e.target.value || null)
                            )}

                            {renderSelect(
                                'DB Enclosure',
                                electricalData.distributionBoards.dbEnclosure,
                                ['Covered', 'Open'],
                                (e) => handleChange('distributionBoards', 'dbEnclosure', e.target.value || null)
                            )}
                        </div>
                    </div>
                );

            case 'wiringSystem':
                return (
                    <div style={{ padding: '25px' }}>
                        <h2 style={{ marginTop: 0, color: '#2c3e50', marginBottom: '25px' }}>
                            3. Wiring System
                        </h2>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                            {renderSelect(
                                'Conduit Type',
                                electricalData.wiringSystem.conduitType,
                                ['PVC', 'Metal'],
                                (e) => handleChange('wiringSystem', 'conduitType', e.target.value || null)
                            )}

                            {renderCheckbox(
                                'Exposed Wiring',
                                electricalData.wiringSystem.exposedWiring,
                                (e) => handleChange('wiringSystem', 'exposedWiring', e.target.checked)
                            )}

                            {renderSelect(
                                'Joint Quality',
                                electricalData.wiringSystem.jointQuality,
                                ['Proper', 'Poor'],
                                (e) => handleChange('wiringSystem', 'jointQuality', e.target.value || null)
                            )}

                            {renderCheckbox(
                                'Overloading Signs',
                                electricalData.wiringSystem.overloadingSigns,
                                (e) => handleChange('wiringSystem', 'overloadingSigns', e.target.checked)
                            )}
                        </div>
                    </div>
                );

            case 'earthingProtection':
                return (
                    <div style={{ padding: '25px' }}>
                        <h2 style={{ marginTop: 0, color: '#2c3e50', marginBottom: '25px' }}>
                            4. Earthing & Protection System
                        </h2>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                            {renderSelect(
                                'Earth Pit',
                                electricalData.earthingProtection.earthPit,
                                ['Present', 'Absent'],
                                (e) => handleChange('earthingProtection', 'earthPit', e.target.value || null)
                            )}

                            {renderSelect(
                                'Earth Continuity',
                                electricalData.earthingProtection.earthContinuity,
                                ['OK', 'Failed'],
                                (e) => handleChange('earthingProtection', 'earthContinuity', e.target.value || null)
                            )}

                            {renderSelect(
                                'Neutral-Earth Separation',
                                electricalData.earthingProtection.neutralEarthSeparation,
                                ['Correct', 'Wrong'],
                                (e) => handleChange('earthingProtection', 'neutralEarthSeparation', e.target.value || null)
                            )}

                            {renderSelect(
                                'Metallic Bonding',
                                electricalData.earthingProtection.metallicBonding,
                                ['Done', 'Not Done'],
                                (e) => handleChange('earthingProtection', 'metallicBonding', e.target.value || null)
                            )}
                        </div>
                    </div>
                );

            case 'fixturesSafety':
                return (
                    <div style={{ padding: '25px' }}>
                        <h2 style={{ marginTop: 0, color: '#2c3e50', marginBottom: '25px' }}>
                            5. Fixtures & Safety Devices
                        </h2>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                            {renderSelect(
                                'Switches & Sockets',
                                electricalData.fixturesSafety.switchesSockets,
                                ['OK', 'Loose'],
                                (e) => handleChange('fixturesSafety', 'switchesSockets', e.target.value || null)
                            )}

                            {renderCheckbox(
                                'Burn Marks',
                                electricalData.fixturesSafety.burnMarks,
                                (e) => handleChange('fixturesSafety', 'burnMarks', e.target.checked)
                            )}

                            {renderSelect(
                                'RCD/GFCI Test',
                                electricalData.fixturesSafety.rcdGfciTest,
                                ['Pass', 'Fail'],
                                (e) => handleChange('fixturesSafety', 'rcdGfciTest', e.target.value || null)
                            )}

                            {renderSelect(
                                'Smoke/CO Detectors',
                                electricalData.fixturesSafety.smokeCoDetectors,
                                ['Installed', 'Missing'],
                                (e) => handleChange('fixturesSafety', 'smokeCoDetectors', e.target.value || null)
                            )}
                        </div>
                    </div>
                );

            case 'solarSystem':
                return (
                    <div style={{ padding: '25px' }}>
                        <h2 style={{ marginTop: 0, color: '#2c3e50', marginBottom: '25px' }}>
                            6. Solar Power System
                        </h2>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                            {renderSelect(
                                'Panel Fixing & Orientation',
                                electricalData.solarSystem.panelFixingOrientation,
                                ['OK', 'Poor'],
                                (e) => handleChange('solarSystem', 'panelFixingOrientation', e.target.value || null)
                            )}

                            {renderSelect(
                                'Equipment Quality',
                                electricalData.solarSystem.equipmentQuality,
                                ['Standard', 'Low'],
                                (e) => handleChange('solarSystem', 'equipmentQuality', e.target.value || null)
                            )}

                            {renderSelect(
                                'AC/DC Labelling',
                                electricalData.solarSystem.acdcLabelling,
                                ['Present', 'Missing'],
                                (e) => handleChange('solarSystem', 'acdcLabelling', e.target.value || null)
                            )}

                            {renderSelect(
                                'Inverter Ventilation',
                                electricalData.solarSystem.inverterVentilation,
                                ['Adequate', 'Poor'],
                                (e) => handleChange('solarSystem', 'inverterVentilation', e.target.value || null)
                            )}

                            {renderSelect(
                                'Panel & Inverter Earthing',
                                electricalData.solarSystem.panelInverterEarthing,
                                ['OK', 'Not OK'],
                                (e) => handleChange('solarSystem', 'panelInverterEarthing', e.target.value || null)
                            )}

                            {renderSelect(
                                'Surge Protection Device',
                                electricalData.solarSystem.surgeProtectionDevice,
                                ['Installed', 'Not Installed'],
                                (e) => handleChange('solarSystem', 'surgeProtectionDevice', e.target.value || null)
                            )}

                            {renderCheckbox(
                                'Shading Issue',
                                electricalData.solarSystem.shadingIssue,
                                (e) => handleChange('solarSystem', 'shadingIssue', e.target.checked)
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
                <p>Loading electrical inspection data...</p>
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
                    <h1 style={{ margin: 0, fontSize: '28px', color: '#2c3e50' }}>Electrical & Solar Inspection</h1>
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
                            {submitting ? 'Saving...' : 'Complete Electrical Inspection ✓'}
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

export default ElectricalInspectionForm;