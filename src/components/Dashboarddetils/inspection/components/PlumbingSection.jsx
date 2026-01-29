// src/pages/inspections/components/PlumbingSection.jsx
import React, { useState, useEffect } from 'react';
// import QuestionWithPhoto from './QuestionWithPhoto';
// import { waterSources, pipeMaterials, sanitaryBrands } from '../dataPersistenceIndexedDB';

const PlumbingSection = ({ 
    currentSection, 
    formData, 
    photos, 
    onInputChange, 
    onOpenCamera 
}) => {
    const [plumbingData, setPlumbingData] = useState({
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
    });

    useEffect(() => {
        if (formData?.plumbingWorks) {
            setPlumbingData(formData.plumbingWorks);
        }
    }, [formData]);

    const handleSectionChange = (section, field, value) => {
        const updated = { ...plumbingData };
        updated[section][field] = value;
        setPlumbingData(updated);
        onInputChange('plumbingWorks', null, updated);
    };

    const renderSectionA = () => (
        <div className="form-section">
            <h4>A. Water Supply System</h4>
            
            <QuestionWithPhoto
                question="Source"
                field="source"
                value={plumbingData.waterSupplySystem.source}
                options={waterSources}
                onChange={(value) => handleSectionChange('waterSupplySystem', 'source', value)}
                onOpenCamera={() => onOpenCamera('waterSource_photo')}
                photos={photos['waterSource_photo']}
                photoField="waterSource_photo"
            />
            
            <QuestionWithPhoto
                question="Pipe Material"
                field="pipeMaterial"
                value={plumbingData.waterSupplySystem.pipeMaterial}
                options={pipeMaterials}
                onChange={(value) => handleSectionChange('waterSupplySystem', 'pipeMaterial', value)}
                onOpenCamera={() => onOpenCamera('pipeMaterial_photo')}
                photos={photos['pipeMaterial_photo']}
                photoField="pipeMaterial_photo"
            />
            
            <QuestionWithPhoto
                question="Leakage Signs"
                field="leakageSigns"
                value={plumbingData.waterSupplySystem.leakageSigns}
                options={['Yes', 'No']}
                onChange={(value) => handleSectionChange('waterSupplySystem', 'leakageSigns', value)}
                onOpenCamera={() => onOpenCamera('leakageSigns_photo')}
                photos={photos['leakageSigns_photo']}
                photoField="leakageSigns_photo"
            />
            
            <QuestionWithPhoto
                question="Water Pressure"
                field="waterPressure"
                value={plumbingData.waterSupplySystem.waterPressure}
                options={['Adequate', 'Low']}
                onChange={(value) => handleSectionChange('waterSupplySystem', 'waterPressure', value)}
                onOpenCamera={() => onOpenCamera('waterPressure_photo')}
                photos={photos['waterPressure_photo']}
                photoField="waterPressure_photo"
            />
            
            <QuestionWithPhoto
                question="Isolation Valves Accessible"
                field="isolationValvesAccessible"
                value={plumbingData.waterSupplySystem.isolationValvesAccessible}
                options={['Yes', 'No']}
                onChange={(value) => handleSectionChange('waterSupplySystem', 'isolationValvesAccessible', value)}
                onOpenCamera={() => onOpenCamera('isolationValves_photo')}
                photos={photos['isolationValves_photo']}
                photoField="isolationValves_photo"
            />
        </div>
    );

    const renderSectionB = () => (
        <div className="form-section">
            <h4>B. Water Tanks (OHWT / UGWT)</h4>
            
            <QuestionWithPhoto
                question="Structural Condition"
                field="structuralCondition"
                value={plumbingData.waterTanks.structuralCondition}
                options={['Good', 'Cracked']}
                onChange={(value) => handleSectionChange('waterTanks', 'structuralCondition', value)}
                onOpenCamera={() => onOpenCamera('tankStructure_photo')}
                photos={photos['tankStructure_photo']}
                photoField="tankStructure_photo"
            />
            
            <QuestionWithPhoto
                question="Leakage"
                field="leakage"
                value={plumbingData.waterTanks.leakage}
                options={['Yes', 'No']}
                onChange={(value) => handleSectionChange('waterTanks', 'leakage', value)}
                onOpenCamera={() => onOpenCamera('tankLeakage_photo')}
                photos={photos['tankLeakage_photo']}
                photoField="tankLeakage_photo"
            />
            
            <QuestionWithPhoto
                question="Cleaning Access"
                field="cleaningAccess"
                value={plumbingData.waterTanks.cleaningAccess}
                options={['Available', 'Not Available']}
                onChange={(value) => handleSectionChange('waterTanks', 'cleaningAccess', value)}
                onOpenCamera={() => onOpenCamera('cleaningAccess_photo')}
                photos={photos['cleaningAccess_photo']}
                photoField="cleaningAccess_photo"
            />
            
            <QuestionWithPhoto
                question="Overflow Pipe"
                field="overflowPipe"
                value={plumbingData.waterTanks.overflowPipe}
                options={['Yes', 'No']}
                onChange={(value) => handleSectionChange('waterTanks', 'overflowPipe', value)}
                onOpenCamera={() => onOpenCamera('overflowPipe_photo')}
                photos={photos['overflowPipe_photo']}
                photoField="overflowPipe_photo"
            />
            
            <QuestionWithPhoto
                question="Air Lock Pipe (OHWT)"
                field="airLockPipe"
                value={plumbingData.waterTanks.airLockPipe}
                options={['Yes', 'No']}
                onChange={(value) => handleSectionChange('waterTanks', 'airLockPipe', value)}
                onOpenCamera={() => onOpenCamera('airLockPipe_photo')}
                photos={photos['airLockPipe_photo']}
                photoField="airLockPipe_photo"
            />
            
            <QuestionWithPhoto
                question="Cover Condition"
                field="coverCondition"
                value={plumbingData.waterTanks.coverCondition}
                options={['Proper', 'Missing']}
                onChange={(value) => handleSectionChange('waterTanks', 'coverCondition', value)}
                onOpenCamera={() => onOpenCamera('tankCover_photo')}
                photos={photos['tankCover_photo']}
                photoField="tankCover_photo"
            />
        </div>
    );

    const renderSectionC = () => (
        <div className="form-section">
            <h4>C. Fixtures & Washrooms</h4>
            
            <QuestionWithPhoto
                question="Fixture Brand Quality"
                field="fixtureBrandQuality"
                value={plumbingData.fixturesWashrooms.fixtureBrandQuality}
                options={sanitaryBrands}
                type="select"
                onChange={(value) => handleSectionChange('fixturesWashrooms', 'fixtureBrandQuality', value)}
                onOpenCamera={() => onOpenCamera('fixtureBrand_photo')}
                photos={photos['fixtureBrand_photo']}
                photoField="fixtureBrand_photo"
            />
            
            <QuestionWithPhoto
                question="WC Distance from Walls"
                field="wcDistanceFromWalls"
                value={plumbingData.fixturesWashrooms.wcDistanceFromWalls}
                options={['Correct', 'Incorrect']}
                onChange={(value) => handleSectionChange('fixturesWashrooms', 'wcDistanceFromWalls', value)}
                onOpenCamera={() => onOpenCamera('wcDistance_photo')}
                photos={photos['wcDistance_photo']}
                photoField="wcDistance_photo"
            />
            
            <QuestionWithPhoto
                question="WC & Basin Sealing"
                field="wcBasinSealing"
                value={plumbingData.fixturesWashrooms.wcBasinSealing}
                options={['Proper', 'Improper']}
                onChange={(value) => handleSectionChange('fixturesWashrooms', 'wcBasinSealing', value)}
                onOpenCamera={() => onOpenCamera('sealing_photo')}
                photos={photos['sealing_photo']}
                photoField="sealing_photo"
            />
            
            <QuestionWithPhoto
                question="Rubber Seal on P-Trap"
                field="rubberSealOnPTrap"
                value={plumbingData.fixturesWashrooms.rubberSealOnPTrap}
                options={['Yes', 'No']}
                onChange={(value) => handleSectionChange('fixturesWashrooms', 'rubberSealOnPTrap', value)}
                onOpenCamera={() => onOpenCamera('ptrapSeal_photo')}
                photos={photos['ptrapSeal_photo']}
                photoField="ptrapSeal_photo"
            />
            
            <QuestionWithPhoto
                question="Water Seal in WC"
                field="waterSealInWC"
                value={plumbingData.fixturesWashrooms.waterSealInWC}
                options={['Present', 'Absent']}
                onChange={(value) => handleSectionChange('fixturesWashrooms', 'waterSealInWC', value)}
                onOpenCamera={() => onOpenCamera('wcWaterSeal_photo')}
                photos={photos['wcWaterSeal_photo']}
                photoField="wcWaterSeal_photo"
            />
        </div>
    );

    const renderSectionD = () => (
        <div className="form-section">
            <h4>D. Drainage & Waste</h4>
            
            <QuestionWithPhoto
                question="Manhole Plaster"
                field="manholePlaster"
                value={plumbingData.drainageWaste.manholePlaster}
                options={['OK', 'Poor']}
                onChange={(value) => handleSectionChange('drainageWaste', 'manholePlaster', value)}
                onOpenCamera={() => onOpenCamera('manholePlaster_photo')}
                photos={photos['manholePlaster_photo']}
                photoField="manholePlaster_photo"
            />
            
            <QuestionWithPhoto
                question="Manhole Level"
                field="manholeLevel"
                value={plumbingData.drainageWaste.manholeLevel}
                options={['Correct', 'Incorrect']}
                onChange={(value) => handleSectionChange('drainageWaste', 'manholeLevel', value)}
                onOpenCamera={() => onOpenCamera('manholeLevel_photo')}
                photos={photos['manholeLevel_photo']}
                photoField="manholeLevel_photo"
            />
            
            <QuestionWithPhoto
                question="Vent Pipes"
                field="ventPipes"
                value={plumbingData.drainageWaste.ventPipes}
                options={['Present', 'Missing']}
                onChange={(value) => handleSectionChange('drainageWaste', 'ventPipes', value)}
                onOpenCamera={() => onOpenCamera('ventPipes_photo')}
                photos={photos['ventPipes_photo']}
                photoField="ventPipes_photo"
            />
            
            <QuestionWithPhoto
                question="Roof Drain Blockage"
                field="roofDrainBlockage"
                value={plumbingData.drainageWaste.roofDrainBlockage}
                options={['Yes', 'No']}
                onChange={(value) => handleSectionChange('drainageWaste', 'roofDrainBlockage', value)}
                onOpenCamera={() => onOpenCamera('roofDrain_photo')}
                photos={photos['roofDrain_photo']}
                photoField="roofDrain_photo"
            />
            
            <QuestionWithPhoto
                question="Washroom Floor Slopes"
                field="washroomFloorSlopes"
                value={plumbingData.drainageWaste.washroomFloorSlopes}
                options={['Correct', 'Incorrect']}
                onChange={(value) => handleSectionChange('drainageWaste', 'washroomFloorSlopes', value)}
                onOpenCamera={() => onOpenCamera('floorSlopes_photo')}
                photos={photos['floorSlopes_photo']}
                photoField="floorSlopes_photo"
            />
        </div>
    );

    const renderSectionE = () => (
        <div className="form-section">
            <h4>E. Geyser & Gas</h4>
            
            <QuestionWithPhoto
                question="Geyser Location"
                field="geyserLocation"
                value={plumbingData.geyserGas.geyserLocation}
                options={['Safe', 'Unsafe']}
                onChange={(value) => handleSectionChange('geyserGas', 'geyserLocation', value)}
                onOpenCamera={() => onOpenCamera('geyserLocation_photo')}
                photos={photos['geyserLocation_photo']}
                photoField="geyserLocation_photo"
            />
            
            <QuestionWithPhoto
                question="Safety Valve Installed"
                field="safetyValveInstalled"
                value={plumbingData.geyserGas.safetyValveInstalled}
                options={['Yes', 'No']}
                onChange={(value) => handleSectionChange('geyserGas', 'safetyValveInstalled', value)}
                onOpenCamera={() => onOpenCamera('safetyValve_photo')}
                photos={photos['safetyValve_photo']}
                photoField="safetyValve_photo"
            />
            
            <QuestionWithPhoto
                question="TPR Discharge Pipe"
                field="tprDischargePipe"
                value={plumbingData.geyserGas.tprDischargePipe}
                options={['Proper', 'Missing']}
                onChange={(value) => handleSectionChange('geyserGas', 'tprDischargePipe', value)}
                onOpenCamera={() => onOpenCamera('tprDischarge_photo')}
                photos={photos['tprDischarge_photo']}
                photoField="tprDischarge_photo"
            />
            
            <QuestionWithPhoto
                question="Gas Line Installation"
                field="gasLineInstallation"
                value={plumbingData.geyserGas.gasLineInstallation}
                options={['Standard', 'Non-Standard']}
                onChange={(value) => handleSectionChange('geyserGas', 'gasLineInstallation', value)}
                onOpenCamera={() => onOpenCamera('gasLine_photo')}
                photos={photos['gasLine_photo']}
                photoField="gasLine_photo"
            />
        </div>
    );

    switch (currentSection) {
        case 'A': return renderSectionA();
        case 'B': return renderSectionB();
        case 'C': return renderSectionC();
        case 'D': return renderSectionD();
        case 'E': return renderSectionE();
        default: return null;
    }
};

export default PlumbingSection;