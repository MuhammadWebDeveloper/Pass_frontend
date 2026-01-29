// src/pages/inspections/components/CivilSection.jsx
import React, { useState, useEffect } from 'react';
// import QuestionWithPhoto from './QuestionWithPhoto';
import {
    foundationTypes,
    conditionOptions,
    yesNoOptions,
    crackLocations
} from '../datapersistance';

const CivilSection = ({
    currentSection,
    formData,
    photos,
    onInputChange,
    onOpenCamera
}) => {
    const [civilData, setCivilData] = useState({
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
    });

    // Initialize with existing data
    useEffect(() => {
        if (formData?.civilWorks) {
            setCivilData(formData.civilWorks);
        }
    }, [formData]);

    const handleSectionChange = (section, subsection, field, value) => {
        const updated = { ...civilData };

        if (subsection) {
            updated[section][subsection][field] = value;
        } else {
            updated[section][field] = value;
        }

        setCivilData(updated);
        onInputChange('civilWorks', null, updated);
    };

    const renderSectionA = () => {
        const showFoundationCrackAlert = civilData.foundation.visibleFoundationCracks === 'Yes';

        return (
            <div className="civil-section">
                <div className="section-header">
                    <h3>A. Foundations & Substructure</h3>
                    <div className="section-subtitle">
                        📸 Mandatory Photos: Plinth area, Exposed foundation (if any)
                    </div>
                </div>

                <div className="form-content">
                    <QuestionWithPhoto
                        question="Foundation Type"
                        field="foundationType"
                        value={civilData.foundation.foundationType}
                        options={foundationTypes}
                        onChange={(value) => handleSectionChange('foundation', null, 'foundationType', value)}
                        onOpenCamera={() => onOpenCamera('foundationType_photo')}
                        photos={photos['foundationType_photo']}
                        photoField="foundationType_photo"
                        mandatoryPhoto={true}
                    />

                    <QuestionWithPhoto
                        question="Differential Settlement"
                        field="differentialSettlement"
                        value={civilData.foundation.differentialSettlement}
                        options={conditionOptions}
                        onChange={(value) => handleSectionChange('foundation', null, 'differentialSettlement', value)}
                        onOpenCamera={() => onOpenCamera('differentialSettlement_photo')}
                        photos={photos['differentialSettlement_photo']}
                        photoField="differentialSettlement_photo"
                    />

                    <QuestionWithPhoto
                        question="Plinth Protection Condition"
                        field="plinthProtectionCondition"
                        value={civilData.foundation.plinthProtectionCondition}
                        options={['Good', 'Cracked', 'Damaged']}
                        onChange={(value) => handleSectionChange('foundation', null, 'plinthProtectionCondition', value)}
                        onOpenCamera={() => onOpenCamera('plinthProtection_photo')}
                        photos={photos['plinthProtection_photo']}
                        photoField="plinthProtection_photo"
                        mandatoryPhoto={true}
                    />

                    <QuestionWithPhoto
                        question="Visible Foundation Cracks"
                        field="visibleFoundationCracks"
                        value={civilData.foundation.visibleFoundationCracks}
                        options={yesNoOptions}
                        onChange={(value) => handleSectionChange('foundation', null, 'visibleFoundationCracks', value)}
                        onOpenCamera={() => onOpenCamera('foundationCracks_photo')}
                        photos={photos['foundationCracks_photo']}
                        photoField="foundationCracks_photo"
                    />

                    {showFoundationCrackAlert && (
                        <div className="risk-alert">
                            <span className="alert-icon">⚠️</span>
                            <span className="alert-message">
                                Foundation cracks detected! This requires immediate attention. Please take detailed photos and measurements.
                            </span>
                        </div>
                    )}

                    <QuestionWithPhoto
                        question="Soil Erosion / Undermining"
                        field="soilErosionUndermining"
                        value={civilData.foundation.soilErosionUndermining}
                        options={yesNoOptions}
                        onChange={(value) => handleSectionChange('foundation', null, 'soilErosionUndermining', value)}
                        onOpenCamera={() => onOpenCamera('soilErosion_photo')}
                        photos={photos['soilErosion_photo']}
                        photoField="soilErosion_photo"
                    />

                    <QuestionWithPhoto
                        question="Damp Proof Course (DPC)"
                        field="dampProofCourse"
                        value={civilData.foundation.dampProofCourse}
                        options={['Present', 'Missing', 'Damaged']}
                        onChange={(value) => handleSectionChange('foundation', null, 'dampProofCourse', value)}
                        onOpenCamera={() => onOpenCamera('dpc_photo')}
                        photos={photos['dpc_photo']}
                        photoField="dpc_photo"
                    />
                </div>

                <div className="section-notes">
                    <h5>🔍 Inspection Notes:</h5>
                    <ul>
                        <li>Foundation photos are MANDATORY for all inspections</li>
                        <li>Take clear photos of all four corners of the foundation</li>
                        <li>If cracks are visible, measure width with scale in photo</li>
                        <li>Check for water accumulation near foundation</li>
                        <li>Document any vegetation growing near foundation</li>
                    </ul>
                </div>
            </div>
        );
    };

    const renderSectionB = () => {
        return (
            <div className="civil-section">
                <div className="section-header">
                    <h3>B. Superstructure (RCC / Masonry)</h3>
                    <div className="section-subtitle">
                        📸 Photos mandatory if defect = Yes
                    </div>
                </div>

                <div className="form-content">
                    <div className="subsection">
                        <h4 className="subsection-title">Columns</h4>

                        <QuestionWithPhoto
                            question="Verticality Issue"
                            field="verticalityIssue"
                            value={civilData.superstructure.columns.verticalityIssue}
                            options={yesNoOptions}
                            onChange={(value) => handleSectionChange('superstructure', 'columns', 'verticalityIssue', value)}
                            onOpenCamera={() => onOpenCamera('columnsVerticality_photo')}
                            photos={photos['columnsVerticality_photo']}
                            photoField="columnsVerticality_photo"
                        />

                        <QuestionWithPhoto
                            question="Honeycombing"
                            field="honeycombing"
                            value={civilData.superstructure.columns.honeycombing}
                            options={['None', 'Minor', 'Major']}
                            onChange={(value) => handleSectionChange('superstructure', 'columns', 'honeycombing', value)}
                            onOpenCamera={() => onOpenCamera('honeycombing_photo')}
                            photos={photos['honeycombing_photo']}
                            photoField="honeycombing_photo"
                        />

                        <QuestionWithPhoto
                            question="Spalling"
                            field="spalling"
                            value={civilData.superstructure.columns.spalling}
                            options={yesNoOptions}
                            onChange={(value) => handleSectionChange('superstructure', 'columns', 'spalling', value)}
                            onOpenCamera={() => onOpenCamera('spalling_photo')}
                            photos={photos['spalling_photo']}
                            photoField="spalling_photo"
                        />

                        <QuestionWithPhoto
                            question="Cracks Type"
                            field="cracksType"
                            value={civilData.superstructure.columns.cracksType}
                            options={['Vertical', 'Diagonal', 'None']}
                            onChange={(value) => handleSectionChange('superstructure', 'columns', 'cracksType', value)}
                            onOpenCamera={() => onOpenCamera('columnCracks_photo')}
                            photos={photos['columnCracks_photo']}
                            photoField="columnCracks_photo"
                        />

                        <QuestionWithPhoto
                            question="Corrosion Signs (Rust)"
                            field="corrosionSigns"
                            value={civilData.superstructure.columns.corrosionSigns}
                            options={yesNoOptions}
                            onChange={(value) => handleSectionChange('superstructure', 'columns', 'corrosionSigns', value)}
                            onOpenCamera={() => onOpenCamera('corrosion_photo')}
                            photos={photos['corrosion_photo']}
                            photoField="corrosion_photo"
                        />
                    </div>

                    <div className="subsection">
                        <h4 className="subsection-title">Beams</h4>

                        <QuestionWithPhoto
                            question="Deflection / Sagging"
                            field="deflectionSagging"
                            value={civilData.superstructure.beams.deflectionSagging}
                            options={yesNoOptions}
                            onChange={(value) => handleSectionChange('superstructure', 'beams', 'deflectionSagging', value)}
                            onOpenCamera={() => onOpenCamera('beamDeflection_photo')}
                            photos={photos['beamDeflection_photo']}
                            photoField="beamDeflection_photo"
                        />

                        <QuestionWithPhoto
                            question="Shear Cracks"
                            field="shearCracks"
                            value={civilData.superstructure.beams.shearCracks}
                            options={yesNoOptions}
                            onChange={(value) => handleSectionChange('superstructure', 'beams', 'shearCracks', value)}
                            onOpenCamera={() => onOpenCamera('shearCracks_photo')}
                            photos={photos['shearCracks_photo']}
                            photoField="shearCracks_photo"
                        />

                        <QuestionWithPhoto
                            question="Flexural Cracks"
                            field="flexuralCracks"
                            value={civilData.superstructure.beams.flexuralCracks}
                            options={yesNoOptions}
                            onChange={(value) => handleSectionChange('superstructure', 'beams', 'flexuralCracks', value)}
                            onOpenCamera={() => onOpenCamera('flexuralCracks_photo')}
                            photos={photos['flexuralCracks_photo']}
                            photoField="flexuralCracks_photo"
                        />

                        <QuestionWithPhoto
                            question="Beam–Column Joint Condition"
                            field="beamColumnJointCondition"
                            value={civilData.superstructure.beams.beamColumnJointCondition}
                            options={['Sound', 'Minor Defect', 'Unsafe']}
                            onChange={(value) => handleSectionChange('superstructure', 'beams', 'beamColumnJointCondition', value)}
                            onOpenCamera={() => onOpenCamera('beamJoint_photo')}
                            photos={photos['beamJoint_photo']}
                            photoField="beamJoint_photo"
                        />
                    </div>

                    <div className="subsection">
                        <h4 className="subsection-title">Slabs</h4>

                        <QuestionWithPhoto
                            question="Crack Type"
                            field="crackType"
                            value={civilData.superstructure.slabs.crackType}
                            options={['Shrinkage', 'Structural', 'None']}
                            onChange={(value) => handleSectionChange('superstructure', 'slabs', 'crackType', value)}
                            onOpenCamera={() => onOpenCamera('slabCracks_photo')}
                            photos={photos['slabCracks_photo']}
                            photoField="slabCracks_photo"
                        />

                        <QuestionWithPhoto
                            question="Dampness / Leakage Marks"
                            field="dampnessLeakageMarks"
                            value={civilData.superstructure.slabs.dampnessLeakageMarks}
                            options={yesNoOptions}
                            onChange={(value) => handleSectionChange('superstructure', 'slabs', 'dampnessLeakageMarks', value)}
                            onOpenCamera={() => onOpenCamera('dampness_photo')}
                            photos={photos['dampness_photo']}
                            photoField="dampness_photo"
                        />

                        <QuestionWithPhoto
                            question="Reinforcement Exposure"
                            field="reinforcementExposure"
                            value={civilData.superstructure.slabs.reinforcementExposure}
                            options={yesNoOptions}
                            onChange={(value) => handleSectionChange('superstructure', 'slabs', 'reinforcementExposure', value)}
                            onOpenCamera={() => onOpenCamera('rebarExposure_photo')}
                            photos={photos['rebarExposure_photo']}
                            photoField="rebarExposure_photo"
                        />

                        <QuestionWithPhoto
                            question="Overloading Signs"
                            field="overloadingSigns"
                            value={civilData.superstructure.slabs.overloadingSigns}
                            options={yesNoOptions}
                            onChange={(value) => handleSectionChange('superstructure', 'slabs', 'overloadingSigns', value)}
                            onOpenCamera={() => onOpenCamera('overloading_photo')}
                            photos={photos['overloading_photo']}
                            photoField="overloading_photo"
                        />
                    </div>
                </div>

                <div className="section-notes">
                    <h5>🔍 Inspection Notes:</h5>
                    <ul>
                        <li>Inspect all structural members on each floor</li>
                        <li>Use spirit level to check verticality of columns</li>
                        <li>Check for cracks at beam-column junctions</li>
                        <li>Document slab deflection with measurements</li>
                        <li>Take photos of any exposed reinforcement</li>
                    </ul>
                </div>
            </div>
        );
    };

    const renderSectionC = () => {
        const crackWidth = parseFloat(civilData.crackAssessment.width) || 0;
        const showHighRiskAlert = crackWidth > 2;
        const showMediumRiskAlert = crackWidth > 1 && crackWidth <= 2;

        return (
            <div className="civil-section">
                <div className="section-header">
                    <h3>C. Crack Assessment</h3>
                    <div className="section-subtitle">
                        ⚠️ AUTO FLAG: If Width &gt; 2 mm → High Risk (Red Alert)
                    </div>
                </div>

                {showHighRiskAlert && (
                    <div className="risk-alert critical">
                        <span className="alert-icon">🔴</span>
                        <span className="alert-message">
                            <strong>HIGH RISK ALERT:</strong> Crack width ({crackWidth} mm) exceeds 2 mm safety threshold!
                            Immediate structural assessment required.
                        </span>
                    </div>
                )}

                {showMediumRiskAlert && (
                    <div className="risk-alert warning">
                        <span className="alert-icon">🟡</span>
                        <span className="alert-message">
                            <strong>WARNING:</strong> Crack width ({crackWidth} mm) exceeds 1 mm. Requires monitoring.
                        </span>
                    </div>
                )}

                <div className="form-content">
                    <QuestionWithPhoto
                        question="Crack Nature"
                        field="crackNature"
                        value={civilData.crackAssessment.crackNature}
                        options={['Structural', 'Non-Structural']}
                        onChange={(value) => handleSectionChange('crackAssessment', null, 'crackNature', value)}
                        onOpenCamera={() => onOpenCamera('crackNature_photo')}
                        photos={photos['crackNature_photo']}
                        photoField="crackNature_photo"
                    />

                    <QuestionWithPhoto
                        question="Orientation"
                        field="orientation"
                        value={civilData.crackAssessment.orientation}
                        options={['Vertical', 'Horizontal', 'Diagonal']}
                        onChange={(value) => handleSectionChange('crackAssessment', null, 'orientation', value)}
                        onOpenCamera={() => onOpenCamera('crackOrientation_photo')}
                        photos={photos['crackOrientation_photo']}
                        photoField="crackOrientation_photo"
                    />

                    <QuestionWithPhoto
                        question="Width (mm)"
                        field="width"
                        value={civilData.crackAssessment.width}
                        type="number"
                        onChange={(value) => handleSectionChange('crackAssessment', null, 'width', value)}
                        onOpenCamera={() => onOpenCamera('crackWidth_photo')}
                        photos={photos['crackWidth_photo']}
                        photoField="crackWidth_photo"
                        placeholder="Enter width in mm"
                        min="0"
                        step="0.1"
                        mandatoryPhoto={true}
                        showRiskAlert={true}
                        riskCondition={(value) => parseFloat(value) > 2}
                        riskMessage="Crack width exceeds safe limit!"
                    />

                    <QuestionWithPhoto
                        question="Length (approx. in cm)"
                        field="length"
                        value={civilData.crackAssessment.length}
                        type="number"
                        onChange={(value) => handleSectionChange('crackAssessment', null, 'length', value)}
                        onOpenCamera={() => onOpenCamera('crackLength_photo')}
                        photos={photos['crackLength_photo']}
                        photoField="crackLength_photo"
                        placeholder="Enter length in cm"
                        min="0"
                    />

                    <QuestionWithPhoto
                        question="Activity"
                        field="activity"
                        value={civilData.crackAssessment.activity}
                        options={['Active', 'Dormant']}
                        onChange={(value) => handleSectionChange('crackAssessment', null, 'activity', value)}
                        onOpenCamera={() => onOpenCamera('crackActivity_photo')}
                        photos={photos['crackActivity_photo']}
                        photoField="crackActivity_photo"
                    />

                    <QuestionWithPhoto
                        question="Location"
                        field="location"
                        value={civilData.crackAssessment.location}
                        options={crackLocations}
                        type="select"
                        onChange={(value) => handleSectionChange('crackAssessment', null, 'location', value)}
                        onOpenCamera={() => onOpenCamera('crackLocation_photo')}
                        photos={photos['crackLocation_photo']}
                        photoField="crackLocation_photo"
                    />
                </div>

                <div className="section-notes">
                    <h5>📏 Crack Assessment Guidelines:</h5>
                    <ul>
                        <li>Use crack width gauge for accurate measurement</li>
                        <li>Include scale/ruler in all crack photos</li>
                        <li>Mark crack ends with chalk for future monitoring</li>
                        <li>Document pattern: Straight, stepped, or branched</li>
                        <li>Check for efflorescence (white salt deposits)</li>
                        <li>Cracks &gt; 2mm require immediate professional evaluation</li>
                    </ul>

                    <div className="crack-classification">
                        <h6>Crack Severity Classification:</h6>
                        <div className="classification-grid">
                            <div className="classification-item low">
                                <span className="class-label">Low Risk:</span>
                                <span className="class-range">0 - 1 mm</span>
                            </div>
                            <div className="classification-item medium">
                                <span className="class-label">Medium Risk:</span>
                                <span className="class-range">1 - 2 mm</span>
                            </div>
                            <div className="classification-item high">
                                <span className="class-label">High Risk:</span>
                                <span className="class-range">&gt; 2 mm</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const renderSectionD = () => {
        return (
            <div className="civil-section">
                <div className="section-header">
                    <h3>D. Stairs, Ramps & Cantilevers</h3>
                </div>

                <div className="form-content">
                    <QuestionWithPhoto
                        question="Junction Cracks"
                        field="junctionCracks"
                        value={civilData.stairsRampsCantilevers.junctionCracks}
                        options={yesNoOptions}
                        onChange={(value) => handleSectionChange('stairsRampsCantilevers', null, 'junctionCracks', value)}
                        onOpenCamera={() => onOpenCamera('stairsJunction_photo')}
                        photos={photos['stairsJunction_photo']}
                        photoField="stairsJunction_photo"
                    />

                    <QuestionWithPhoto
                        question="Deflection"
                        field="deflection"
                        value={civilData.stairsRampsCantilevers.deflection}
                        options={yesNoOptions}
                        onChange={(value) => handleSectionChange('stairsRampsCantilevers', null, 'deflection', value)}
                        onOpenCamera={() => onOpenCamera('stairsDeflection_photo')}
                        photos={photos['stairsDeflection_photo']}
                        photoField="stairsDeflection_photo"
                    />

                    <QuestionWithPhoto
                        question="Handrail Stability"
                        field="handrailStability"
                        value={civilData.stairsRampsCantilevers.handrailStability}
                        options={['Stable', 'Loose']}
                        onChange={(value) => handleSectionChange('stairsRampsCantilevers', null, 'handrailStability', value)}
                        onOpenCamera={() => onOpenCamera('handrail_photo')}
                        photos={photos['handrail_photo']}
                        photoField="handrail_photo"
                    />

                    <QuestionWithPhoto
                        question="Tread / Riser Uniformity"
                        field="treadRiserUniformity"
                        value={civilData.stairsRampsCantilevers.treadRiserUniformity}
                        options={['OK', 'Not OK']}
                        onChange={(value) => handleSectionChange('stairsRampsCantilevers', null, 'treadRiserUniformity', value)}
                        onOpenCamera={() => onOpenCamera('treadRiser_photo')}
                        photos={photos['treadRiser_photo']}
                        photoField="treadRiser_photo"
                    />
                </div>

                <div className="section-notes">
                    <h5>🪜 Safety Checklist:</h5>
                    <ul>
                        <li>Check for consistent tread depth (min 250mm)</li>
                        <li>Verify riser height uniformity (max 190mm)</li>
                        <li>Test handrail stability with moderate force</li>
                        <li>Check nosing condition (wear and tear)</li>
                        <li>Inspect for proper lighting on staircases</li>
                        <li>Ensure adequate headroom (min 2m)</li>
                    </ul>
                </div>
            </div>
        );
    };

    const renderSectionE = () => {
        const showPondingAlert = civilData.roofWaterproofing.pondingWater === 'Yes';

        return (
            <div className="civil-section">
                <div className="section-header">
                    <h3>E. Roof & Waterproofing</h3>
                </div>

                {showPondingAlert && (
                    <div className="risk-alert warning">
                        <span className="alert-icon">⚠️</span>
                        <span className="alert-message">
                            Ponding water detected! This can lead to waterproofing failure and structural damage.
                        </span>
                    </div>
                )}

                <div className="form-content">
                    <QuestionWithPhoto
                        question="Ponding Water"
                        field="pondingWater"
                        value={civilData.roofWaterproofing.pondingWater}
                        options={yesNoOptions}
                        onChange={(value) => handleSectionChange('roofWaterproofing', null, 'pondingWater', value)}
                        onOpenCamera={() => onOpenCamera('pondingWater_photo')}
                        photos={photos['pondingWater_photo']}
                        photoField="pondingWater_photo"
                    />

                    <QuestionWithPhoto
                        question="Waterproof Membrane"
                        field="waterproofMembrane"
                        value={civilData.roofWaterproofing.waterproofMembrane}
                        options={['Good', 'Failed']}
                        onChange={(value) => handleSectionChange('roofWaterproofing', null, 'waterproofMembrane', value)}
                        onOpenCamera={() => onOpenCamera('waterproofing_photo')}
                        photos={photos['waterproofing_photo']}
                        photoField="waterproofing_photo"
                    />

                    <QuestionWithPhoto
                        question="Roof Slab Cracks"
                        field="roofSlabCracks"
                        value={civilData.roofWaterproofing.roofSlabCracks}
                        options={yesNoOptions}
                        onChange={(value) => handleSectionChange('roofWaterproofing', null, 'roofSlabCracks', value)}
                        onOpenCamera={() => onOpenCamera('roofCracks_photo')}
                        photos={photos['roofCracks_photo']}
                        photoField="roofCracks_photo"
                    />

                    <QuestionWithPhoto
                        question="Drain Outlets"
                        field="drainOutlets"
                        value={civilData.roofWaterproofing.drainOutlets}
                        options={['Clear', 'Blocked']}
                        onChange={(value) => handleSectionChange('roofWaterproofing', null, 'drainOutlets', value)}
                        onOpenCamera={() => onOpenCamera('drainOutlets_photo')}
                        photos={photos['drainOutlets_photo']}
                        photoField="drainOutlets_photo"
                    />
                </div>

                <div className="section-notes">
                    <h5>🏗️ Roof Inspection Guidelines:</h5>
                    <ul>
                        <li>Check entire roof surface for ponding areas</li>
                        <li>Inspect flashing around parapet walls</li>
                        <li>Test all drain outlets with water flow</li>
                        <li>Check expansion joints condition</li>
                        <li>Look for signs of vegetation growth</li>
                        <li>Inspect roof access safety</li>
                    </ul>
                </div>
            </div>
        );
    };

    const renderSectionF = () => {
        return (
            <div className="civil-section">
                <div className="section-header">
                    <h3>F. External Works</h3>
                </div>

                <div className="form-content">
                    <QuestionWithPhoto
                        question="Boundary Wall"
                        field="boundaryWall"
                        value={civilData.externalWorks.boundaryWall}
                        options={['OK', 'Cracked', 'Tilted']}
                        onChange={(value) => handleSectionChange('externalWorks', null, 'boundaryWall', value)}
                        onOpenCamera={() => onOpenCamera('boundaryWall_photo')}
                        photos={photos['boundaryWall_photo']}
                        photoField="boundaryWall_photo"
                    />

                    <QuestionWithPhoto
                        question="Driveway Settlement"
                        field="drivewaySettlement"
                        value={civilData.externalWorks.drivewaySettlement}
                        options={yesNoOptions}
                        onChange={(value) => handleSectionChange('externalWorks', null, 'drivewaySettlement', value)}
                        onOpenCamera={() => onOpenCamera('driveway_photo')}
                        photos={photos['driveway_photo']}
                        photoField="driveway_photo"
                    />

                    <QuestionWithPhoto
                        question="Rainwater Drain Slope"
                        field="rainwaterDrainSlope"
                        value={civilData.externalWorks.rainwaterDrainSlope}
                        options={['Adequate', 'Poor']}
                        onChange={(value) => handleSectionChange('externalWorks', null, 'rainwaterDrainSlope', value)}
                        onOpenCamera={() => onOpenCamera('drainSlope_photo')}
                        photos={photos['drainSlope_photo']}
                        photoField="drainSlope_photo"
                    />

                    <QuestionWithPhoto
                        question="Slopes of Floor"
                        field="slopesOfFloor"
                        value={civilData.externalWorks.slopesOfFloor}
                        options={['Adequate', 'Poor']}
                        onChange={(value) => handleSectionChange('externalWorks', null, 'slopesOfFloor', value)}
                        onOpenCamera={() => onOpenCamera('floorSlopes_photo')}
                        photos={photos['floorSlopes_photo']}
                        photoField="floorSlopes_photo"
                    />
                </div>

                <div className="section-notes">
                    <h5>🌳 External Works Checklist:</h5>
                    <ul>
                        <li>Check boundary wall alignment and stability</li>
                        <li>Test driveway for even surface and drainage</li>
                        <li>Inspect rainwater drains for proper slope (min 1:100)</li>
                        <li>Verify external floor slopes away from building</li>
                        <li>Check for tree roots affecting foundations</li>
                        <li>Inspect external lighting and security features</li>
                    </ul>
                </div>
            </div>
        );
    };

    const renderSectionSummary = () => {
        // Calculate risk factors
        const criticalIssues = [];

        if (parseFloat(civilData.crackAssessment.width) > 2) {
            criticalIssues.push(`Crack width ${civilData.crackAssessment.width}mm exceeds 2mm threshold`);
        }

        if (civilData.foundation.differentialSettlement === 'Severe') {
            criticalIssues.push('Severe differential settlement in foundation');
        }

        if (civilData.foundation.visibleFoundationCracks === 'Yes') {
            criticalIssues.push('Visible foundation cracks detected');
        }

        if (civilData.superstructure.columns.corrosionSigns === 'Yes') {
            criticalIssues.push('Corrosion signs in structural columns');
        }

        if (civilData.roofWaterproofing.pondingWater === 'Yes') {
            criticalIssues.push('Ponding water on roof');
        }

        const totalQuestions = 28; // Total questions in civil section
        const answeredQuestions = Object.values(civilData).reduce((acc, section) => {
            if (typeof section === 'object') {
                return acc + Object.values(section).filter(value =>
                    value && (typeof value !== 'object' || Object.values(value).some(v => v))
                ).length;
            }
            return acc + (section ? 1 : 0);
        }, 0);

        const completionPercentage = Math.round((answeredQuestions / totalQuestions) * 100);

        return (
            <div className="civil-summary">
                <div className="summary-header">
                    <h3>Civil Works Summary</h3>
                    <div className="completion-badge">
                        {completionPercentage}% Complete
                    </div>
                </div>

                <div className="summary-stats">
                    <div className="stat-card">
                        <div className="stat-value">{answeredQuestions}</div>
                        <div className="stat-label">Questions Answered</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-value">{criticalIssues.length}</div>
                        <div className="stat-label">Critical Issues</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-value">
                            {Object.values(photos).flat().length}
                        </div>
                        <div className="stat-label">Photos Taken</div>
                    </div>
                </div>

                {criticalIssues.length > 0 && (
                    <div className="critical-issues">
                        <h4>⚠️ Critical Issues Identified:</h4>
                        <ul>
                            {criticalIssues.map((issue, index) => (
                                <li key={index}>{issue}</li>
                            ))}
                        </ul>
                    </div>
                )}

                <div className="next-steps">
                    <h4>📋 Recommended Next Steps:</h4>
                    <div className="steps-grid">
                        <div className="step-item">
                            <span className="step-icon">📸</span>
                            <span className="step-text">Review all mandatory photos</span>
                        </div>
                        <div className="step-item">
                            <span className="step-icon">⚡</span>
                            <span className="step-text">Proceed to Plumbing Section</span>
                        </div>
                        <div className="step-item">
                            <span className="step-icon">💾</span>
                            <span className="step-text">Save progress before continuing</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    switch (currentSection) {
        case 'A': return renderSectionA();
        case 'B': return renderSectionB();
        case 'C': return renderSectionC();
        case 'D': return renderSectionD();
        case 'E': return renderSectionE();
        case 'F': return renderSectionF();
        default: return null;
    }
};

export default CivilSection;