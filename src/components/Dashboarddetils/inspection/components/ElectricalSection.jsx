// src/pages/inspections/components/ElectricalSection.jsx
import React, { useState, useEffect } from 'react';
// import QuestionWithPhoto from './QuestionWithPhoto';
// import { conduitTypes, equipmentQuality } from '../dataPersistenceIndexedDB';

const ElectricalSection = ({
    currentSection,
    formData,
    photos,
    onInputChange,
    onOpenCamera
}) => {
    const [electricalData, setElectricalData] = useState({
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
    });

    useEffect(() => {
        if (formData?.electricalWorks) {
            setElectricalData(formData.electricalWorks);
        }
    }, [formData]);

    const handleSectionChange = (section, field, value) => {
        const updated = { ...electricalData };
        updated[section][field] = value;
        setElectricalData(updated);
        onInputChange('electricalWorks', null, updated);
    };

    const renderSectionA = () => (
        <div className="form-section">
            <h4>A. Incoming Supply</h4>

            <QuestionWithPhoto
                question="Meter Condition"
                field="meterCondition"
                value={electricalData.incomingSupply.meterCondition}
                options={['Good', 'Damaged']}
                onChange={(value) => handleSectionChange('incomingSupply', 'meterCondition', value)}
                onOpenCamera={() => onOpenCamera('meterCondition_photo')}
                photos={photos['meterCondition_photo']}
                photoField="meterCondition_photo"
            />

            <QuestionWithPhoto
                question="Main Isolator"
                field="mainIsolator"
                value={electricalData.incomingSupply.mainIsolator}
                options={['Present', 'Missing']}
                onChange={(value) => handleSectionChange('incomingSupply', 'mainIsolator', value)}
                onOpenCamera={() => onOpenCamera('mainIsolator_photo')}
                photos={photos['mainIsolator_photo']}
                photoField="mainIsolator_photo"
            />

            <QuestionWithPhoto
                question="Load Adequacy"
                field="loadAdequacy"
                value={electricalData.incomingSupply.loadAdequacy}
                options={['Adequate', 'Overloaded']}
                onChange={(value) => handleSectionChange('incomingSupply', 'loadAdequacy', value)}
                onOpenCamera={() => onOpenCamera('loadAdequacy_photo')}
                photos={photos['loadAdequacy_photo']}
                photoField="loadAdequacy_photo"
            />

            <QuestionWithPhoto
                question="Unauthorized Connections"
                field="unauthorizedConnections"
                value={electricalData.incomingSupply.unauthorizedConnections}
                options={['Yes', 'No']}
                onChange={(value) => handleSectionChange('incomingSupply', 'unauthorizedConnections', value)}
                onOpenCamera={() => onOpenCamera('unauthorizedConnections_photo')}
                photos={photos['unauthorizedConnections_photo']}
                photoField="unauthorizedConnections_photo"
            />
        </div>
    );

    const renderSectionB = () => (
        <div className="form-section">
            <h4>B. Distribution Boards (DB)</h4>
            <p className="section-subtitle">📸 DB Photos Mandatory</p>

            <QuestionWithPhoto
                question="DB Labelling"
                field="dbLabelling"
                value={electricalData.distributionBoards.dbLabelling}
                options={['Proper', 'Missing']}
                onChange={(value) => handleSectionChange('distributionBoards', 'dbLabelling', value)}
                onOpenCamera={() => onOpenCamera('dbLabelling_photo')}
                photos={photos['dbLabelling_photo']}
                photoField="dbLabelling_photo"
                mandatoryPhoto={true}
            />

            <QuestionWithPhoto
                question="Circuit Segregation"
                field="circuitSegregation"
                value={electricalData.distributionBoards.circuitSegregation}
                options={['Yes', 'No']}
                onChange={(value) => handleSectionChange('distributionBoards', 'circuitSegregation', value)}
                onOpenCamera={() => onOpenCamera('circuitSegregation_photo')}
                photos={photos['circuitSegregation_photo']}
                photoField="circuitSegregation_photo"
            />

            <QuestionWithPhoto
                question="MCB/MCCB Rating"
                field="mcbMccbRating"
                value={electricalData.distributionBoards.mcbMccbRating}
                options={['Correct', 'Incorrect']}
                onChange={(value) => handleSectionChange('distributionBoards', 'mcbMccbRating', value)}
                onOpenCamera={() => onOpenCamera('mcbRating_photo')}
                photos={photos['mcbRating_photo']}
                photoField="mcbRating_photo"
            />

            <QuestionWithPhoto
                question="RCD / ELCB"
                field="rcdElcb"
                value={electricalData.distributionBoards.rcdElcb}
                options={['Installed', 'Not Installed']}
                onChange={(value) => handleSectionChange('distributionBoards', 'rcdElcb', value)}
                onOpenCamera={() => onOpenCamera('rcdElcb_photo')}
                photos={photos['rcdElcb_photo']}
                photoField="rcdElcb_photo"
            />

            <QuestionWithPhoto
                question="DB Enclosure"
                field="dbEnclosure"
                value={electricalData.distributionBoards.dbEnclosure}
                options={['Covered', 'Open']}
                onChange={(value) => handleSectionChange('distributionBoards', 'dbEnclosure', value)}
                onOpenCamera={() => onOpenCamera('dbEnclosure_photo')}
                photos={photos['dbEnclosure_photo']}
                photoField="dbEnclosure_photo"
            />
        </div>
    );

    const renderSectionC = () => (
        <div className="form-section">
            <h4>C. Wiring System</h4>

            <QuestionWithPhoto
                question="Conduit Type"
                field="conduitType"
                value={electricalData.wiringSystem.conduitType}
                options={conduitTypes}
                onChange={(value) => handleSectionChange('wiringSystem', 'conduitType', value)}
                onOpenCamera={() => onOpenCamera('conduitType_photo')}
                photos={photos['conduitType_photo']}
                photoField="conduitType_photo"
            />

            <QuestionWithPhoto
                question="Exposed Wiring"
                field="exposedWiring"
                value={electricalData.wiringSystem.exposedWiring}
                options={['Yes', 'No']}
                onChange={(value) => handleSectionChange('wiringSystem', 'exposedWiring', value)}
                onOpenCamera={() => onOpenCamera('exposedWiring_photo')}
                photos={photos['exposedWiring_photo']}
                photoField="exposedWiring_photo"
            />

            <QuestionWithPhoto
                question="Joint Quality"
                field="jointQuality"
                value={electricalData.wiringSystem.jointQuality}
                options={['Proper', 'Poor']}
                onChange={(value) => handleSectionChange('wiringSystem', 'jointQuality', value)}
                onOpenCamera={() => onOpenCamera('jointQuality_photo')}
                photos={photos['jointQuality_photo']}
                photoField="jointQuality_photo"
            />

            <QuestionWithPhoto
                question="Overloading Signs"
                field="overloadingSigns"
                value={electricalData.wiringSystem.overloadingSigns}
                options={['Yes', 'No']}
                onChange={(value) => handleSectionChange('wiringSystem', 'overloadingSigns', value)}
                onOpenCamera={() => onOpenCamera('overloadingSigns_photo')}
                photos={photos['overloadingSigns_photo']}
                photoField="overloadingSigns_photo"
            />
        </div>
    );

    const renderSectionD = () => {
        const showCriticalAlert = electricalData.earthingProtection.earthPit === 'Absent';

        return (
            <div className="form-section">
                <h4>D. Earthing & Protection</h4>
                <p className="section-subtitle">⚠️ AUTO CRITICAL ALERT: If Earthing = Absent</p>

                {showCriticalAlert && (
                    <div className="risk-alert">
                        <span className="alert-icon">🔴</span>
                        <span className="alert-message">
                            CRITICAL ALERT: Earth pit is absent! This is a HIGH FIRE RISK!
                        </span>
                    </div>
                )}

                <QuestionWithPhoto
                    question="Earth Pit"
                    field="earthPit"
                    value={electricalData.earthingProtection.earthPit}
                    options={['Present', 'Absent']}
                    onChange={(value) => handleSectionChange('earthingProtection', 'earthPit', value)}
                    onOpenCamera={() => onOpenCamera('earthPit_photo')}
                    photos={photos['earthPit_photo']}
                    photoField="earthPit_photo"
                    showRiskAlert={true}
                    riskCondition={(value) => value === 'Absent'}
                    riskMessage="Earth pit absent - HIGH RISK!"
                />

                <QuestionWithPhoto
                    question="Earth Continuity"
                    field="earthContinuity"
                    value={electricalData.earthingProtection.earthContinuity}
                    options={['OK', 'Failed']}
                    onChange={(value) => handleSectionChange('earthingProtection', 'earthContinuity', value)}
                    onOpenCamera={() => onOpenCamera('earthContinuity_photo')}
                    photos={photos['earthContinuity_photo']}
                    photoField="earthContinuity_photo"
                />

                <QuestionWithPhoto
                    question="Neutral–Earth Separation"
                    field="neutralEarthSeparation"
                    value={electricalData.earthingProtection.neutralEarthSeparation}
                    options={['Correct', 'Wrong']}
                    onChange={(value) => handleSectionChange('earthingProtection', 'neutralEarthSeparation', value)}
                    onOpenCamera={() => onOpenCamera('neutralEarthSeparation_photo')}
                    photos={photos['neutralEarthSeparation_photo']}
                    photoField="neutralEarthSeparation_photo"
                />

                <QuestionWithPhoto
                    question="Metallic Bonding"
                    field="metallicBonding"
                    value={electricalData.earthingProtection.metallicBonding}
                    options={['Done', 'Not Done']}
                    onChange={(value) => handleSectionChange('earthingProtection', 'metallicBonding', value)}
                    onOpenCamera={() => onOpenCamera('metallicBonding_photo')}
                    photos={photos['metallicBonding_photo']}
                    photoField="metallicBonding_photo"
                />
            </div>
        );
    };

    const renderSectionE = () => (
        <div className="form-section">
            <h4>E. Fixtures & Safety</h4>

            <QuestionWithPhoto
                question="Switches / Sockets"
                field="switchesSockets"
                value={electricalData.fixturesSafety.switchesSockets}
                options={['OK', 'Loose']}
                onChange={(value) => handleSectionChange('fixturesSafety', 'switchesSockets', value)}
                onOpenCamera={() => onOpenCamera('switchesSockets_photo')}
                photos={photos['switchesSockets_photo']}
                photoField="switchesSockets_photo"
            />

            <QuestionWithPhoto
                question="Burn Marks"
                field="burnMarks"
                value={electricalData.fixturesSafety.burnMarks}
                options={['Yes', 'No']}
                onChange={(value) => handleSectionChange('fixturesSafety', 'burnMarks', value)}
                onOpenCamera={() => onOpenCamera('burnMarks_photo')}
                photos={photos['burnMarks_photo']}
                photoField="burnMarks_photo"
            />

            <QuestionWithPhoto
                question="RCD/GFCI Test (Wet Areas)"
                field="rcdGfciTest"
                value={electricalData.fixturesSafety.rcdGfciTest}
                options={['Pass', 'Fail']}
                onChange={(value) => handleSectionChange('fixturesSafety', 'rcdGfciTest', value)}
                onOpenCamera={() => onOpenCamera('rcdGfciTest_photo')}
                photos={photos['rcdGfciTest_photo']}
                photoField="rcdGfciTest_photo"
            />

            <QuestionWithPhoto
                question="Smoke / CO Detectors"
                field="smokeCoDetectors"
                value={electricalData.fixturesSafety.smokeCoDetectors}
                options={['Installed', 'Missing']}
                onChange={(value) => handleSectionChange('fixturesSafety', 'smokeCoDetectors', value)}
                onOpenCamera={() => onOpenCamera('detectors_photo')}
                photos={photos['detectors_photo']}
                photoField="detectors_photo"
            />
        </div>
    );

    const renderSectionF = () => (
        <div className="form-section">
            <h4>F. Solar System (If Applicable)</h4>

            <QuestionWithPhoto
                question="Panel Fixing & Orientation"
                field="panelFixingOrientation"
                value={electricalData.solarSystem.panelFixingOrientation}
                options={['OK', 'Poor']}
                onChange={(value) => handleSectionChange('solarSystem', 'panelFixingOrientation', value)}
                onOpenCamera={() => onOpenCamera('panelFixing_photo')}
                photos={photos['panelFixing_photo']}
                photoField="panelFixing_photo"
            />

            <QuestionWithPhoto
                question="Equipment Quality"
                field="equipmentQuality"
                value={electricalData.solarSystem.equipmentQuality}
                options={equipmentQuality}
                onChange={(value) => handleSectionChange('solarSystem', 'equipmentQuality', value)}
                onOpenCamera={() => onOpenCamera('equipmentQuality_photo')}
                photos={photos['equipmentQuality_photo']}
                photoField="equipmentQuality_photo"
            />

            <QuestionWithPhoto
                question="AC/DC Labelling"
                field="acDcLabelling"
                value={electricalData.solarSystem.acDcLabelling}
                options={['Present', 'Missing']}
                onChange={(value) => handleSectionChange('solarSystem', 'acDcLabelling', value)}
                onOpenCamera={() => onOpenCamera('acdcLabelling_photo')}
                photos={photos['acdcLabelling_photo']}
                photoField="acdcLabelling_photo"
            />

            <QuestionWithPhoto
                question="Inverter Ventilation"
                field="inverterVentilation"
                value={electricalData.solarSystem.inverterVentilation}
                options={['Adequate', 'Poor']}
                onChange={(value) => handleSectionChange('solarSystem', 'inverterVentilation', value)}
                onOpenCamera={() => onOpenCamera('inverterVentilation_photo')}
                photos={photos['inverterVentilation_photo']}
                photoField="inverterVentilation_photo"
            />

            <QuestionWithPhoto
                question="Panel & Inverter Earthing"
                field="panelInverterEarthing"
                value={electricalData.solarSystem.panelInverterEarthing}
                options={['OK', 'Not OK']}
                onChange={(value) => handleSectionChange('solarSystem', 'panelInverterEarthing', value)}
                onOpenCamera={() => onOpenCamera('solarEarthing_photo')}
                photos={photos['solarEarthing_photo']}
                photoField="solarEarthing_photo"
            />

            <QuestionWithPhoto
                question="Surge Protection Device"
                field="surgeProtectionDevice"
                value={electricalData.solarSystem.surgeProtectionDevice}
                options={['Installed', 'Not Installed']}
                onChange={(value) => handleSectionChange('solarSystem', 'surgeProtectionDevice', value)}
                onOpenCamera={() => onOpenCamera('surgeProtection_photo')}
                photos={photos['surgeProtection_photo']}
                photoField="surgeProtection_photo"
            />

            <QuestionWithPhoto
                question="Shading Issue"
                field="shadingIssue"
                value={electricalData.solarSystem.shadingIssue}
                options={['Yes', 'No']}
                onChange={(value) => handleSectionChange('solarSystem', 'shadingIssue', value)}
                onOpenCamera={() => onOpenCamera('shadingIssue_photo')}
                photos={photos['shadingIssue_photo']}
                photoField="shadingIssue_photo"
            />
        </div>
    );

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

export default ElectricalSection;