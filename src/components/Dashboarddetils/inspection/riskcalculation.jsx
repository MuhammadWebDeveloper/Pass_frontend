// src/pages/inspections/riskCalculation.js

export function calculateConfidenceScore(formData) {
    let score = 100;
    let deductions = 0;
    const totalChecks = 45; // Approximate total checks

    // Civil Works Deductions
    if (formData.civilWorks?.foundation?.differentialSettlement === 'Severe') deductions += 20;
    else if (formData.civilWorks?.foundation?.differentialSettlement === 'Minor') deductions += 10;

    if (formData.civilWorks?.foundation?.visibleFoundationCracks === 'Yes') deductions += 15;
    if (formData.civilWorks?.foundation?.soilErosionUndermining === 'Yes') deductions += 10;
    if (formData.civilWorks?.foundation?.dampProofCourse === 'Missing') deductions += 5;
    if (formData.civilWorks?.foundation?.dampProofCourse === 'Damaged') deductions += 8;

    // Crack Assessment
    const crackWidth = parseFloat(formData.civilWorks?.crackAssessment?.width) || 0;
    if (crackWidth > 2) deductions += 25;
    else if (crackWidth > 1) deductions += 10;

    if (formData.civilWorks?.crackAssessment?.crackNature === 'Structural') deductions += 15;
    if (formData.civilWorks?.crackAssessment?.activity === 'Active') deductions += 10;

    // Plumbing Deductions
    if (formData.plumbingWorks?.waterSupplySystem?.leakageSigns === 'Yes') deductions += 10;
    if (formData.plumbingWorks?.waterTanks?.leakage === 'Yes') deductions += 15;
    if (formData.plumbingWorks?.waterTanks?.coverCondition === 'Missing') deductions += 8;
    if (formData.plumbingWorks?.drainageWaste?.roofDrainBlockage === 'Yes') deductions += 5;

    // Electrical Deductions (HIGH RISK)
    if (formData.electricalWorks?.earthingProtection?.earthPit === 'Absent') deductions += 30;
    if (formData.electricalWorks?.incomingSupply?.unauthorizedConnections === 'Yes') deductions += 20;
    if (formData.electricalWorks?.wiringSystem?.exposedWiring === 'Yes') deductions += 15;
    if (formData.electricalWorks?.fixturesSafety?.burnMarks === 'Yes') deductions += 20;
    if (formData.electricalWorks?.fixturesSafety?.rcdGfciTest === 'Fail') deductions += 15;

    // Calculate final score
    score -= deductions;

    // Ensure score is between 0 and 100
    return Math.max(0, Math.min(100, Math.round(score)));
}

export function calculateRiskLevel(formData) {
    const score = calculateConfidenceScore(formData);

    if (score >= 80) return 'Low';
    if (score >= 60) return 'Medium';
    return 'High';
}

export function generateCriticalDefects(formData) {
    const defects = [];

    // Civil Works Critical Defects
    if (formData.civilWorks?.foundation?.differentialSettlement === 'Severe') {
        defects.push('Severe differential settlement in foundation');
    }

    if (parseFloat(formData.civilWorks?.crackAssessment?.width) > 2) {
        defects.push(`Structural crack width exceeds 2mm (${formData.civilWorks.crackAssessment.width}mm)`);
    }

    if (formData.civilWorks?.superstructure?.columns?.corrosionSigns === 'Yes') {
        defects.push('Corrosion signs in structural columns');
    }

    if (formData.civilWorks?.superstructure?.beams?.beamColumnJointCondition === 'Unsafe') {
        defects.push('Unsafe beam-column joints detected');
    }

    // Plumbing Critical Defects
    if (formData.plumbingWorks?.waterTanks?.leakage === 'Yes') {
        defects.push('Water tank leakage detected');
    }

    if (formData.plumbingWorks?.geyserGas?.safetyValveInstalled === 'No') {
        defects.push('Geyser safety valve not installed');
    }

    // Electrical Critical Defects
    if (formData.electricalWorks?.earthingProtection?.earthPit === 'Absent') {
        defects.push('Earth pit absent - HIGH FIRE RISK');
    }

    if (formData.electricalWorks?.incomingSupply?.unauthorizedConnections === 'Yes') {
        defects.push('Unauthorized electrical connections detected');
    }

    if (formData.electricalWorks?.wiringSystem?.exposedWiring === 'Yes') {
        defects.push('Exposed electrical wiring - Safety hazard');
    }

    if (formData.electricalWorks?.fixturesSafety?.burnMarks === 'Yes') {
        defects.push('Burn marks on electrical fixtures - Potential fire hazard');
    }

    return defects;
}

export function getRiskColor(riskLevel) {
    switch (riskLevel) {
        case 'Low': return '#10b981';
        case 'Medium': return '#f59e0b';
        case 'High': return '#ef4444';
        default: return '#6b7280';
    }
}

export function getRiskEmoji(riskLevel) {
    switch (riskLevel) {
        case 'Low': return '🟢';
        case 'Medium': return '🟡';
        case 'High': return '🔴';
        default: return '⚪';
    }
}