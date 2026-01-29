// src/pages/inspections/CompleteInspectionForm.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import BasicInfoSection from './components/basicinfo';
import CivilSection from './components/civilsection';
import PlumbingSection from './components/PlumbingSection';
import ElectricalSection from './components/ElectricalSection';
import NavigationControls from './components/navigationcontrol';
import ProgressIndicator from './components/ProgressIndicator';
import SummaryCard from './components/Summary';
import CameraModal from './components/cameramodal.jsx';
import { calculateConfidenceScore, calculateRiskLevel } from './riskCalculation';
import { loadDraft, saveDraft, addInspection, clearDraft } from './datapersistance';

import "../../styles/Dashboard/components/inspection.css";
const CompleteInspectionForm = () => {
    const navigate = useNavigate();

    // -------------------------------
    // State Management
    // -------------------------------
    const [formData, setFormData] = useState({
        basicInfo: {
            buildingType: '',
            floors: '',
            constructionYear: '',
            inspectionDate: new Date().toISOString().split('T')[0],
            inspectorId: `INSP-${Math.floor(1000 + Math.random() * 9000)}`,
            clientName: '',
            clientId: '',
            contactNumber: '',
            email: '',
            siteName: '',
            location: '',
            inspectionType: 'Full Building Inspection'
        },
        civilWorks: {
            foundation: {
                foundationType: '',
                differentialSettlement: '',
                plinthProtectionCondition: '',
                visibleFoundationCracks: '',
                soilErosionUndermining: '',
                dampProofCourse: ''
            },
            superstructure: {
                columns: {
                    verticalityIssue: '',
                    honeycombing: '',
                    spalling: '',
                    cracksType: '',
                    corrosionSigns: ''
                },
                beams: {
                    deflectionSagging: '',
                    shearCracks: '',
                    flexuralCracks: '',
                    beamColumnJointCondition: ''
                },
                slabs: {
                    crackType: '',
                    dampnessLeakageMarks: '',
                    reinforcementExposure: '',
                    overloadingSigns: ''
                }
            },
            crackAssessment: {
                crackNature: '',
                orientation: '',
                width: '',
                length: '',
                activity: '',
                location: ''
            },
            stairsRampsCantilevers: {
                junctionCracks: '',
                deflection: '',
                handrailStability: '',
                treadRiserUniformity: ''
            },
            roofWaterproofing: {
                pondingWater: '',
                waterproofMembrane: '',
                roofSlabCracks: '',
                drainOutlets: ''
            },
            externalWorks: {
                boundaryWall: '',
                drivewaySettlement: '',
                rainwaterDrainSlope: '',
                slopesOfFloor: ''
            }
        },
        plumbingWorks: {
            waterSupplySystem: {
                source: '',
                pipeMaterial: '',
                leakageSigns: '',
                waterPressure: '',
                isolationValvesAccessible: ''
            },
            waterTanks: {
                structuralCondition: '',
                leakage: '',
                cleaningAccess: '',
                overflowPipe: '',
                airLockPipe: '',
                coverCondition: ''
            },
            fixturesWashrooms: {
                fixtureBrandQuality: '',
                wcDistanceFromWalls: '',
                wcBasinSealing: '',
                rubberSealOnPTrap: '',
                waterSealInWC: ''
            },
            drainageWaste: {
                manholePlaster: '',
                manholeLevel: '',
                ventPipes: '',
                roofDrainBlockage: '',
                washroomFloorSlopes: ''
            },
            geyserGas: {
                geyserLocation: '',
                safetyValveInstalled: '',
                tprDischargePipe: '',
                gasLineInstallation: ''
            }
        },
        electricalWorks: {
            incomingSupply: {
                meterCondition: '',
                mainIsolator: '',
                loadAdequacy: '',
                unauthorizedConnections: ''
            },
            distributionBoards: {
                dbLabelling: '',
                circuitSegregation: '',
                mcbMccbRating: '',
                rcdElcb: '',
                dbEnclosure: ''
            },
            wiringSystem: {
                conduitType: '',
                exposedWiring: '',
                jointQuality: '',
                overloadingSigns: ''
            },
            earthingProtection: {
                earthPit: '',
                earthContinuity: '',
                neutralEarthSeparation: '',
                metallicBonding: ''
            },
            fixturesSafety: {
                switchesSockets: '',
                burnMarks: '',
                rcdGfciTest: '',
                smokeCoDetectors: ''
            },
            solarSystem: {
                panelFixingOrientation: '',
                equipmentQuality: '',
                acDcLabelling: '',
                inverterVentilation: '',
                panelInverterEarthing: '',
                surgeProtectionDevice: '',
                shadingIssue: ''
            }
        }
    });

    const [photos, setPhotos] = useState({});
    const [currentPart, setCurrentPart] = useState(1);
    const [currentSection, setCurrentSection] = useState('basic');
    const [showCamera, setShowCamera] = useState(false);
    const [currentPhotoField, setCurrentPhotoField] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [lastSaved, setLastSaved] = useState(null);
    const [loadingDraft, setLoadingDraft] = useState(true);

    // -------------------------------
    // Load draft from IndexedDB on mount
    // -------------------------------
    useEffect(() => {
        async function initDraft() {
            try {
                const draft = await loadDraft();
                if (draft) {
                    setFormData(draft.data.formData || formData);
                    setPhotos(draft.data.photos || {});
                    setCurrentPart(draft.data.currentPart || 1);
                    setCurrentSection(draft.data.currentSection || 'basic');
                }
            } catch (err) {
                console.error('Failed to load draft:', err);
            } finally {
                setLoadingDraft(false);
            }
        }
        initDraft();
    }, []);

    // -------------------------------
    // Auto-save draft
    // -------------------------------
    const handleSaveToStorage = useCallback(async () => {
        try {
            const draftData = {
                formData,
                photos,
                currentPart,
                currentSection
            };
            const saved = await saveDraft(draftData);
            setLastSaved(saved.lastSaved);
        } catch (err) {
            console.error('Failed to save draft:', err);
        }
    }, [formData, photos, currentPart, currentSection]);

    // Auto-save every 5 seconds
    useEffect(() => {
        if (loadingDraft) return;
        const interval = setInterval(handleSaveToStorage, 5000);
        return () => clearInterval(interval);
    }, [handleSaveToStorage, loadingDraft]);

    // Save before unload
    useEffect(() => {
        const handleBeforeUnload = (e) => {
            handleSaveToStorage();
            const message = 'You have unsaved changes. Are you sure you want to leave?';
            e.returnValue = message;
            return message;
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [handleSaveToStorage]);

    // -------------------------------
    // Form Input Handlers
    // -------------------------------
    const handleInputChange = useCallback((section, subsection, value) => {
        setFormData(prev => {
            const updated = { ...prev };
            if (subsection) {
                updated[section] = { ...updated[section], ...value };
            } else {
                updated[section] = value;
            }
            return updated;
        });
    }, []);

    // -------------------------------
    // Photo Handlers
    // -------------------------------
    const handlePhotoCapture = useCallback((photo) => {
        if (currentPhotoField) {
            setPhotos(prev => ({
                ...prev,
                [currentPhotoField]: [...(prev[currentPhotoField] || []), photo]
            }));
        }
        setShowCamera(false);
        setCurrentPhotoField('');
    }, [currentPhotoField]);

    const openCameraForField = useCallback((field) => {
        setCurrentPhotoField(field);
        setShowCamera(true);
    }, []);

    const handleCameraCancel = useCallback(() => {
        setShowCamera(false);
        setCurrentPhotoField('');
    }, []);

    const handleManualSave = useCallback(async () => {
        await handleSaveToStorage();
        alert('Progress saved successfully!');
    }, [handleSaveToStorage]);

    // -------------------------------
    // Navigation Logic
    // -------------------------------
    const getSectionsForPart = useCallback((part) => {
        if (part === 1) return ['basic', 'A', 'B', 'C', 'D', 'E', 'F'];
        if (part === 2) return ['A', 'B', 'C', 'D', 'E'];
        if (part === 3) return ['A', 'B', 'C', 'D', 'E', 'F'];
        return [];
    }, []);

    const goToPrev = useCallback(() => {
        const sections = getSectionsForPart(currentPart);
        const currentIndex = sections.indexOf(currentSection);

        if (currentIndex > 0) {
            setCurrentSection(sections[currentIndex - 1]);
        } else if (currentPart > 1) {
            const prevPart = currentPart - 1;
            const prevPartSections = getSectionsForPart(prevPart);
            setCurrentPart(prevPart);
            setCurrentSection(prevPartSections[prevPartSections.length - 1]);
        }
        window.scrollTo(0, 0);
    }, [currentPart, currentSection, getSectionsForPart]);

    const goToNext = useCallback(() => {
        const sections = getSectionsForPart(currentPart);
        const currentIndex = sections.indexOf(currentSection);

        if (currentIndex < sections.length - 1) {
            setCurrentSection(sections[currentIndex + 1]);
        } else if (currentPart < 3) {
            const nextPart = currentPart + 1;
            setCurrentPart(nextPart);
            setCurrentSection(getSectionsForPart(nextPart)[0]);
        }
        window.scrollTo(0, 0);
    }, [currentPart, currentSection, getSectionsForPart]);

    // -------------------------------
    // Submit Inspection
    // -------------------------------
    const handleSubmit = useCallback(async () => {
        setIsSubmitting(true);
        try {
            // Calculate final scores
            const confidenceScore = calculateConfidenceScore(formData);
            const riskLevel = calculateRiskLevel(formData);

            // Generate critical defects list
            const criticalDefects = [];

            // Check for critical issues
            if (parseFloat(formData.civilWorks?.crackAssessment?.width) > 2) {
                criticalDefects.push(`Crack width exceeds 2mm: ${formData.civilWorks.crackAssessment.width}mm`);
            }

            if (formData.electricalWorks?.earthingProtection?.earthPit === 'Absent') {
                criticalDefects.push('Earth pit is absent (HIGH FIRE RISK)');
            }

            if (formData.civilWorks?.foundation?.differentialSettlement === 'Severe') {
                criticalDefects.push('Severe differential settlement detected');
            }

            if (formData.plumbingWorks?.waterTanks?.leakage === 'Yes') {
                criticalDefects.push('Water tank leakage detected');
            }

            // Prepare final data
            const finalData = {
                ...formData,
                photos,
                summary: {
                    submittedAt: new Date().toISOString(),
                    confidenceScore,
                    riskLevel,
                    criticalDefects,
                    totalPhotos: Object.values(photos).flat().length,
                    inspectionDuration: 'Completed'
                }
            };

            // Save to IndexedDB
            const savedInspection = await addInspection(finalData);

            // Clear draft
            await clearDraft();

            // Navigate to success page or report
            navigate('/inspections', {
                state: {
                    message: 'Inspection submitted successfully!',
                    inspectionId: savedInspection.id
                }
            });

        } catch (error) {
            console.error('Error submitting inspection:', error);
            alert('Failed to submit inspection. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    }, [formData, photos, navigate]);

    // -------------------------------
    // Render Current Section
    // -------------------------------
    const renderCurrentSection = () => {
        const commonProps = {
            formData,
            photos,
            onInputChange: handleInputChange,
            onOpenCamera: openCameraForField
        };

        if (currentSection === 'basic') {
            return <BasicInfoSection {...commonProps} />;
        }

        switch (currentPart) {
            case 1:
                return (
                    <CivilSection
                        currentSection={currentSection}
                        {...commonProps}
                    />
                );
            case 2:
                return (
                    <PlumbingSection
                        currentSection={currentSection}
                        {...commonProps}
                    />
                );
            case 3:
                return (
                    <ElectricalSection
                        currentSection={currentSection}
                        {...commonProps}
                    />
                );
            default:
                return null;
        }
    };

    // -------------------------------
    // Get section label
    // -------------------------------
    const getSectionLabel = () => {
        if (currentSection === 'basic') return 'Basic Information';

        const sectionLabels = {
            'A': 'Foundations & Substructure',
            'B': 'Superstructure (RCC / Masonry)',
            'C': 'Crack Assessment',
            'D': 'Stairs, Ramps & Cantilevers',
            'E': 'Roof & Waterproofing',
            'F': currentPart === 1 ? 'External Works' :
                currentPart === 3 ? 'Solar System' : 'Geyser & Gas'
        };

        return sectionLabels[currentSection] || `Section ${currentSection}`;
    };

    // Calculate progress
    const sections = getSectionsForPart(currentPart);
    const currentIndex = sections.indexOf(currentSection);
    const progress = ((currentIndex + 1) / sections.length) * 100;

    const confidenceScore = calculateConfidenceScore(formData);

    if (loadingDraft) {
        return (
            <div className="loading">
                <h2>Loading inspection form...</h2>
                <p>Please wait while we restore your previous work.</p>
            </div>
        );
    }

    return (
        <div className="complete-inspection-page">
            {/* Header */}
            <div className="page-header">
                <div>
                    <h1>🏗️ Complete Building Inspection</h1>
                    <p className="subtitle">Professional Structural, Plumbing & Electrical Assessment</p>
                </div>
                <div className="header-right">
                    <div className="part-indicator">
                        PART {currentPart}: {
                            currentPart === 1 ? 'CIVIL / STRUCTURAL WORKS (High Risk – Mandatory)' :
                                currentPart === 2 ? 'PLUMBING & SANITARY WORKS' :
                                    'ELECTRICAL & SOLAR WORKS (High Fire Risk)'
                        }
                    </div>
                    <button
                        type="button"
                        onClick={handleManualSave}
                        className="save-button"
                    >
                        💾 Save Progress
                    </button>
                </div>
            </div>

            {/* Section Progress */}
            <div className="section-progress">
                <div className="progress-bar">
                    <div
                        className="progress-fill"
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>
                <div className="section-info">
                    <span className="current-section">
                        {currentSection === 'basic' ? '🔸 Screen 1:' : `Section ${currentSection}:`}
                        <strong> {getSectionLabel()}</strong>
                    </span>
                    <span className="section-count">
                        {currentIndex + 1} of {sections.length}
                    </span>
                </div>
            </div>

            {/* Part Navigation */}
            <div className="part-navigation">
                {[1, 2, 3].map(part => (
                    <button
                        key={part}
                        type="button"
                        className={`part-btn ${currentPart === part ? 'active' : ''}`}
                        onClick={() => {
                            setCurrentPart(part);
                            setCurrentSection(part === 1 ? 'basic' : 'A');
                        }}
                    >
                        <div className="part-number">PART {part}</div>
                        <div className="part-title">
                            {part === 1 ? 'Civil / Structural' :
                                part === 2 ? 'Plumbing & Sanitary' :
                                    'Electrical & Solar'}
                        </div>
                    </button>
                ))}
            </div>

            {/* Section Navigation (for non-basic sections) */}
            {currentSection !== 'basic' && (
                <div className="section-navigation">
                    <div className="section-group">
                        {sections
                            .filter(s => s !== 'basic')
                            .map(section => (
                                <button
                                    key={section}
                                    type="button"
                                    className={`section-btn ${currentSection === section ? 'active' : ''}`}
                                    onClick={() => setCurrentSection(section)}
                                >
                                    {section}
                                </button>
                            ))}
                    </div>
                </div>
            )}

            {/* Main Form Content */}
            <div className="form-content">
                {renderCurrentSection()}
            </div>

            {/* Navigation Controls */}
            <NavigationControls
                currentPart={currentPart}
                currentSection={currentSection}
                totalSections={sections.length}
                currentSectionIndex={currentIndex}
                onPrev={goToPrev}
                onNext={goToNext}
                onSubmit={handleSubmit}
                isSubmitting={isSubmitting}
            />

            {/* Progress Indicator */}
            <ProgressIndicator
                confidenceScore={confidenceScore}
                lastSaved={lastSaved}
            />

            {/* Camera Modal */}
            <CameraModal
                isOpen={showCamera}
                field={currentPhotoField}
                onCapture={handlePhotoCapture}
                onCancel={handleCameraCancel}
            />

            {/* Summary Section (only for last section of part 3) */}
            {currentPart === 3 && currentSection === 'F' && (
                <SummaryCard
                    formData={formData}
                    photos={photos}
                    onSave={handleManualSave}
                    onSubmit={handleSubmit}
                    isSubmitting={isSubmitting}
                />
            )}
        </div>
    );
};

export default CompleteInspectionForm;