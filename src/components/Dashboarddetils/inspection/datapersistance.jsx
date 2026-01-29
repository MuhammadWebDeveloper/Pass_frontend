// src/pages/inspections/dataPersistenceIndexedDB.js
import { openDB } from 'idb';

const DB_NAME = 'buildingInspectionDB';
const DB_VERSION = 2;
const DRAFT_STORE = 'drafts';
const INSPECTION_STORE = 'inspections';
const PHOTO_STORE = 'photos';

// Database initialization
async function getDB() {
    return openDB(DB_NAME, DB_VERSION, {
        upgrade(db, oldVersion, newVersion) {
            // Create drafts store if it doesn't exist
            if (!db.objectStoreNames.contains(DRAFT_STORE)) {
                db.createObjectStore(DRAFT_STORE, { keyPath: 'id' });
            }

            // Create inspections store with indexes
            if (!db.objectStoreNames.contains(INSPECTION_STORE)) {
                const store = db.createObjectStore(INSPECTION_STORE, {
                    keyPath: 'id',
                    autoIncrement: true
                });
                // Create indexes for better querying
                store.createIndex('submittedAt', 'summary.submittedAt');
                store.createIndex('clientId', 'basicInfo.clientId');
                store.createIndex('inspectionType', 'basicInfo.inspectionType');
                store.createIndex('riskLevel', 'summary.riskLevel');
                store.createIndex('status', 'status');
            }

            // Create photos store (optional for better performance)
            if (!db.objectStoreNames.contains(PHOTO_STORE)) {
                db.createObjectStore(PHOTO_STORE, { keyPath: 'id' });
            }
        },
    });
}

// -----------------------------
// DRAFT OPERATIONS
// -----------------------------
export async function loadDraft() {
    try {
        const db = await getDB();
        const draft = await db.get(DRAFT_STORE, 'currentDraft');

        if (draft && draft.data) {
            return draft.data;
        }

        // Return initial draft structure
        return getInitialDraftData();
    } catch (error) {
        console.error('Error loading draft:', error);
        return getInitialDraftData();
    }
}

export async function saveDraft(draftData) {
    try {
        const db = await getDB();
        const draft = {
            id: 'currentDraft',
            data: draftData,
            lastSaved: new Date().toISOString(),
            lastModified: new Date().toISOString()
        };

        await db.put(DRAFT_STORE, draft);
        return {
            success: true,
            lastSaved: draft.lastSaved,
            message: 'Draft saved successfully'
        };
    } catch (error) {
        console.error('Error saving draft:', error);
        throw new Error('Failed to save draft');
    }
}

export async function clearDraft() {
    try {
        const db = await getDB();
        await db.delete(DRAFT_STORE, 'currentDraft');
        return { success: true, message: 'Draft cleared' };
    } catch (error) {
        console.error('Error clearing draft:', error);
        throw new Error('Failed to clear draft');
    }
}

// -----------------------------
// INSPECTION OPERATIONS
// -----------------------------
export async function addInspection(inspectionData) {
    try {
        const db = await getDB();

        // Generate unique ID
        const inspectionId = Date.now();

        // Prepare complete inspection object
        const inspection = {
            ...inspectionData,
            id: inspectionId,
            inspectionNumber: `INS-${inspectionId.toString().slice(-6)}`,
            submittedAt: new Date().toISOString(),
            status: 'completed',
            version: '1.0',
            lastModified: new Date().toISOString()
        };

        // Add to database
        await db.put(INSPECTION_STORE, inspection);

        // Return the saved inspection
        const savedInspection = await db.get(INSPECTION_STORE, inspectionId);
        return {
            success: true,
            inspection: savedInspection,
            message: 'Inspection submitted successfully'
        };
    } catch (error) {
        console.error('Error adding inspection:', error);
        throw new Error('Failed to submit inspection');
    }
}

export async function getAllInspections() {
    try {
        const db = await getDB();
        const inspections = await db.getAll(INSPECTION_STORE);

        // Sort by submission date (newest first)
        return inspections.sort((a, b) =>
            new Date(b.submittedAt || b.summary?.submittedAt || 0) -
            new Date(a.submittedAt || a.summary?.submittedAt || 0)
        );
    } catch (error) {
        console.error('Error getting all inspections:', error);
        return [];
    }
}

export async function getInspectionById(id) {
    try {
        const db = await getDB();
        const inspection = await db.get(INSPECTION_STORE, Number(id));

        if (!inspection) {
            throw new Error(`Inspection with ID ${id} not found`);
        }

        return inspection;
    } catch (error) {
        console.error('Error getting inspection by ID:', error);
        throw error;
    }
}

export async function updateInspection(id, updates) {
    try {
        const db = await getDB();
        const existing = await db.get(INSPECTION_STORE, Number(id));

        if (!existing) {
            throw new Error('Inspection not found');
        }

        const updated = {
            ...existing,
            ...updates,
            updatedAt: new Date().toISOString(),
            lastModified: new Date().toISOString()
        };

        await db.put(INSPECTION_STORE, updated);
        return {
            success: true,
            inspection: updated,
            message: 'Inspection updated successfully'
        };
    } catch (error) {
        console.error('Error updating inspection:', error);
        throw new Error('Failed to update inspection');
    }
}

export async function deleteInspection(id) {
    try {
        const db = await getDB();
        await db.delete(INSPECTION_STORE, Number(id));
        return {
            success: true,
            message: 'Inspection deleted successfully'
        };
    } catch (error) {
        console.error('Error deleting inspection:', error);
        throw new Error('Failed to delete inspection');
    }
}

export async function searchInspections(query) {
    try {
        const inspections = await getAllInspections();

        if (!query || query.trim() === '') {
            return inspections;
        }

        const searchTerm = query.toLowerCase().trim();

        return inspections.filter(inspection => {
            const searchableText = [
                inspection.inspectionNumber,
                inspection.basicInfo?.clientName,
                inspection.basicInfo?.siteName,
                inspection.basicInfo?.location,
                inspection.basicInfo?.inspectionType,
                inspection.basicInfo?.buildingType,
                inspection.summary?.riskLevel
            ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();

            return searchableText.includes(searchTerm);
        });
    } catch (error) {
        console.error('Error searching inspections:', error);
        return [];
    }
}

export async function getInspectionsByRiskLevel(riskLevel) {
    try {
        const db = await getDB();
        const tx = db.transaction(INSPECTION_STORE, 'readonly');
        const store = tx.objectStore(INSPECTION_STORE);
        const index = store.index('riskLevel');

        const inspections = await index.getAll(riskLevel);
        return inspections.sort((a, b) =>
            new Date(b.submittedAt) - new Date(a.submittedAt)
        );
    } catch (error) {
        console.error('Error getting inspections by risk level:', error);
        return [];
    }
}

export async function getInspectionsByClientId(clientId) {
    try {
        const db = await getDB();
        const tx = db.transaction(INSPECTION_STORE, 'readonly');
        const store = tx.objectStore(INSPECTION_STORE);
        const index = store.index('clientId');

        return await index.getAll(clientId);
    } catch (error) {
        console.error('Error getting inspections by client ID:', error);
        return [];
    }
}

// -----------------------------
// PHOTO OPERATIONS
// -----------------------------
export async function savePhoto(photoData) {
    try {
        const db = await getDB();
        const photo = {
            id: Date.now(),
            ...photoData,
            uploadedAt: new Date().toISOString()
        };

        await db.put(PHOTO_STORE, photo);
        return photo;
    } catch (error) {
        console.error('Error saving photo:', error);
        throw new Error('Failed to save photo');
    }
}

export async function getPhotosByInspection(inspectionId) {
    try {
        const db = await getDB();
        const tx = db.transaction(PHOTO_STORE, 'readonly');
        const store = tx.objectStore(PHOTO_STORE);
        const allPhotos = await store.getAll();

        return allPhotos.filter(photo =>
            photo.inspectionId === inspectionId
        );
    } catch (error) {
        console.error('Error getting photos by inspection:', error);
        return [];
    }
}

export async function deletePhotosByInspection(inspectionId) {
    try {
        const db = await getDB();
        const tx = db.transaction(PHOTO_STORE, 'readwrite');
        const store = tx.objectStore(PHOTO_STORE);
        const allPhotos = await store.getAll();

        const photosToDelete = allPhotos
            .filter(photo => photo.inspectionId === inspectionId)
            .map(photo => photo.id);

        for (const photoId of photosToDelete) {
            await store.delete(photoId);
        }

        await tx.done;
        return {
            success: true,
            deletedCount: photosToDelete.length,
            message: `${photosToDelete.length} photos deleted`
        };
    } catch (error) {
        console.error('Error deleting photos:', error);
        throw new Error('Failed to delete photos');
    }
}

// -----------------------------
// DATABASE MANAGEMENT
// -----------------------------
export async function getDatabaseStats() {
    try {
        const db = await getDB();

        const [inspections, draft] = await Promise.all([
            db.getAll(INSPECTION_STORE),
            db.get(DRAFT_STORE, 'currentDraft')
        ]);

        const totalPhotos = inspections.reduce((acc, inspection) => {
            const inspectionPhotos = inspection.photos || {};
            return acc + Object.values(inspectionPhotos).flat().length;
        }, 0);

        const riskLevels = {
            High: inspections.filter(i => i.summary?.riskLevel === 'High').length,
            Medium: inspections.filter(i => i.summary?.riskLevel === 'Medium').length,
            Low: inspections.filter(i => i.summary?.riskLevel === 'Low').length
        };

        const avgConfidence = inspections.length > 0
            ? Math.round(inspections.reduce((acc, i) => acc + (i.summary?.confidenceScore || 0), 0) / inspections.length)
            : 0;

        return {
            totalInspections: inspections.length,
            totalPhotos,
            riskLevels,
            avgConfidence,
            hasDraft: !!draft,
            lastModified: draft?.lastModified || null,
            databaseSize: JSON.stringify({ inspections, draft }).length
        };
    } catch (error) {
        console.error('Error getting database stats:', error);
        return null;
    }
}

export async function exportData() {
    try {
        const db = await getDB();
        const [inspections, draft] = await Promise.all([
            db.getAll(INSPECTION_STORE),
            db.get(DRAFT_STORE, 'currentDraft')
        ]);

        const exportData = {
            inspections,
            draft,
            exportedAt: new Date().toISOString(),
            version: '1.0',
            totalRecords: inspections.length,
            metadata: {
                databaseName: DB_NAME,
                version: DB_VERSION,
                exportFormat: 'JSON'
            }
        };

        return {
            success: true,
            data: exportData,
            message: `Exported ${inspections.length} inspections successfully`
        };
    } catch (error) {
        console.error('Error exporting data:', error);
        throw new Error('Failed to export data');
    }
}

export async function importData(data) {
    try {
        const db = await getDB();
        const tx = db.transaction([INSPECTION_STORE, DRAFT_STORE], 'readwrite');

        // Clear existing data
        await tx.objectStore(INSPECTION_STORE).clear();
        await tx.objectStore(DRAFT_STORE).clear();

        let importedCount = 0;

        // Import inspections
        if (data.inspections && Array.isArray(data.inspections)) {
            for (const inspection of data.inspections) {
                // Ensure the inspection has required fields
                const processedInspection = {
                    ...inspection,
                    lastModified: new Date().toISOString()
                };

                await tx.objectStore(INSPECTION_STORE).add(processedInspection);
                importedCount++;
            }
        }

        // Import draft
        if (data.draft) {
            await tx.objectStore(DRAFT_STORE).put(data.draft);
        }

        await tx.done;

        return {
            success: true,
            importedCount,
            message: `Imported ${importedCount} inspections successfully`
        };
    } catch (error) {
        console.error('Error importing data:', error);
        throw new Error('Failed to import data');
    }
}

export async function clearDatabase() {
    try {
        const db = await getDB();
        const tx = db.transaction([INSPECTION_STORE, DRAFT_STORE, PHOTO_STORE], 'readwrite');

        await Promise.all([
            tx.objectStore(INSPECTION_STORE).clear(),
            tx.objectStore(DRAFT_STORE).clear(),
            tx.objectStore(PHOTO_STORE).clear()
        ]);

        await tx.done;

        return {
            success: true,
            message: 'Database cleared successfully'
        };
    } catch (error) {
        console.error('Error clearing database:', error);
        throw new Error('Failed to clear database');
    }
}

export async function backupDatabase() {
    try {
        const exportResult = await exportData();

        // Create backup with timestamp
        const backup = {
            ...exportResult.data,
            backupDate: new Date().toISOString(),
            backupType: 'manual'
        };

        // Store backup in localStorage for emergency recovery
        localStorage.setItem('inspectionDB_backup', JSON.stringify(backup));

        return {
            success: true,
            backup,
            message: 'Database backup created successfully'
        };
    } catch (error) {
        console.error('Error creating backup:', error);
        throw new Error('Failed to create backup');
    }
}

export async function restoreBackup() {
    try {
        const backupData = localStorage.getItem('inspectionDB_backup');

        if (!backupData) {
            throw new Error('No backup found');
        }

        const backup = JSON.parse(backupData);
        return await importData(backup);
    } catch (error) {
        console.error('Error restoring backup:', error);
        throw new Error('Failed to restore backup');
    }
}

// -----------------------------
// UTILITY FUNCTIONS
// -----------------------------
function getInitialDraftData() {
    return {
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
        },
        photos: {},
        currentPart: 1,
        currentSection: 'basic',
        lastModified: new Date().toISOString()
    };
}

// Generate unique client ID
export function generateClientId() {
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `CL-${timestamp}-${random}`;
}

// Generate unique inspection number
export function generateInspectionNumber() {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
    return `INS-${timestamp}-${random}`;
}

// -----------------------------
// CONSTANTS (Form Options)
// -----------------------------
export const buildingTypes = ['Residential', 'Commercial', 'Mixed'];
export const foundationTypes = ['Isolated', 'Raft', 'Pile'];
export const conditionOptions = ['None', 'Minor', 'Severe'];
export const yesNoOptions = ['Yes', 'No'];
export const goodFairPoor = ['Good', 'Fair', 'Poor'];
export const waterSources = ['Municipal', 'Bore', 'Tank'];
export const pipeMaterials = ['GI', 'PPR', 'CPVC'];
export const sanitaryBrands = [
    "Standard",
    "Substandard",
    "Master Sanitary",
    "Sonex Sanitary",
    "Porta Sanitary",
    "Brite Sanitary",
    "Royal Sanitary",
    "Cotto Pakistan",
    "Ittehad Ceramics (Sanitary Range)",
    "Matco Sanitary",
    "Fine Sanitary",
    "Classic Sanitary"
];
export const crackLocations = ['Wall', 'Beam', 'Slab', 'Column'];
export const conduitTypes = ['PVC', 'Metal'];
export const equipmentQuality = ['Standard', 'Low'];
export const riskLevels = ['Low', 'Medium', 'High'];
export const inspectionTypes = [
    'Full Building Inspection',
    'Structural Only',
    'Plumbing Only',
    'Electrical Only',
    'Pre-Purchase Inspection'
];

// -----------------------------
// DEFAULT EXPORT
// -----------------------------
export default {
    // Draft operations
    loadDraft,
    saveDraft,
    clearDraft,

    // Inspection operations
    addInspection,
    getAllInspections,
    getInspectionById,
    updateInspection,
    deleteInspection,
    searchInspections,
    getInspectionsByRiskLevel,
    getInspectionsByClientId,

    // Photo operations
    savePhoto,
    getPhotosByInspection,
    deletePhotosByInspection,

    // Database management
    getDatabaseStats,
    exportData,
    importData,
    clearDatabase,
    backupDatabase,
    restoreBackup,

    // Utility functions
    generateClientId,
    generateInspectionNumber,

    // Constants
    buildingTypes,
    foundationTypes,
    conditionOptions,
    yesNoOptions,
    goodFairPoor,
    waterSources,
    pipeMaterials,
    sanitaryBrands,
    crackLocations,
    conduitTypes,
    equipmentQuality,
    riskLevels,
    inspectionTypes
};