
'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { inspectionSchema } from '@/lib/schemas/inspection';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Checkbox } from './ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';
import { Loader2, User as UserIcon } from 'lucide-react';
import { useFirestore, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { doc, setDoc, serverTimestamp, addDoc, collection, updateDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { ImageUpload } from './image-upload';
import { Skeleton } from './ui/skeleton';
import { submitInspection } from '@/actions/submit-inspection';
import { Textarea } from './ui/textarea';


const foundationTypes = ["Isolated", "Raft", "Pile"] as const;

export function InspectionForm({ clientId, inspectionId }: { clientId: string | null, inspectionId?: string | null }) {
    const { toast } = useToast();
    const [isSaving, setIsSaving] = useState(false);
    const [isGeneratingReport, setIsGeneratingReport] = useState(false);
    const { user } = useUser();
    const firestore = useFirestore();
    const router = useRouter();

    const clientRef = useMemoFirebase(() => {
        if (!clientId) return null;
        return doc(firestore, 'clients', clientId);
    }, [firestore, clientId]);

    const { data: client, isLoading: isClientLoading } = useDoc<{ name: string, email: string, address: string, phone: string }>(clientRef);

    const inspectionRef = useMemoFirebase(() => {
        if (!inspectionId) return null;
        return doc(firestore, 'inspections', inspectionId);
    }, [firestore, inspectionId]);
    
    const { data: inspectionData, isLoading: isInspectionLoading } = useDoc<z.infer<typeof inspectionSchema>>(inspectionRef);
    
    const userProfileRef = useMemoFirebase(() => {
        if (!user) return null;
        return doc(firestore, 'users', user.uid);
    }, [user, firestore]);
    const { data: userProfile } = useDoc<{ license?: string }>(userProfileRef);

    const form = useForm<z.infer<typeof inspectionSchema>>({
        resolver: zodResolver(inspectionSchema),
        defaultValues: {}, // Will be populated by useEffect
    });

    useEffect(() => {
        if (inspectionData) {
            form.reset(inspectionData);
        } else {
             form.reset({ // Set default values for a new form
                basicInfo: {
                    title: "",
                    buildingType: "Residential",
                    constructionYear: new Date().getFullYear(),
                    floors: 1,
                    coveredArea: undefined,
                    frontPhoto: '',
                    plinthAreaPhoto: '',
                    exposedFoundationPhoto: '',
                },
                foundations: {
                    foundationType: [],
                    differentialSettlement: "None",
                    plinthProtectionCondition: "Good",
                    visibleFoundationCracks: false,
                    soilErosion: false,
                    dampProofCourse: "Present",
                },
                superstructure: {
                    columns: {
                        verticalityIssue: false,
                        honeycombing: "None",
                        spalling: false,
                        cracksType: "None",
                        corrosionSigns: false,
                    },
                    beams: {
                        deflectionSagging: false,
                        shearCracks: false,
                        flexuralCracks: false,
                        beamColumnJointCondition: "Sound",
                    },
                    slabs: {
                        crackType: "None",
                        dampnessLeakageMarks: false,
                        reinforcementExposure: false,
                        overloadingSigns: false,
                    }
                },
                crackAssessment: {
                    crackNature: "Non-Structural",
                    orientation: "Vertical",
                    width: 0,
                    length: 0,
                    activity: "Dormant",
                    location: "Wall",
                },
                stairs: {
                    junctionCracks: false,
                    deflection: false,
                    handrailStability: "Stable",
                    treadRiserUniformity: "OK",
                },
                roof: {
                    pondingWater: false,
                    waterproofMembrane: "Good",
                    roofSlabCracks: false,
                    drainOutlets: "Clear",
                },
                externalWorks: {
                    boundaryWall: "OK",
                    drivewaySettlement: false,
                    rainwaterDrainSlope: "Adequate",
                    slopesOfFloor: "Adequate",
                },
                waterSupply: {
                    source: "Municipal",
                    pipeMaterial: "PPR",
                    leakageSigns: false,
                    waterPressure: "Adequate",
                    isolationValvesAccessible: true,
                },
                waterTanks: {
                    structuralCondition: "Good",
                    leakage: false,
                    cleaningAccess: "Available",
                    overflowPipe: true,
                    airLockPipe: true,
                    coverCondition: "Proper",
                },
                fixtures: {
                    fixtureBrandQuality: "Standard",
                    fixtureBrand: undefined,
                    wcDistanceFromWalls: "Correct",
                    wcBasinSealing: "Proper",
                    rubberSealOnPTrap: true,
                    waterSealInWC: "Present",
                },
                drainage: {
                    manholePlaster: "OK",
                    manholeLevel: "Correct",
                    ventPipes: "Present",
                    roofDrainBlockage: false,
                    washroomFloorSlopes: "Correct",
                },
                geyser: {
                    geyserLocation: "Safe",
                    safetyValveInstalled: true,
                    tprDischargePipe: "Proper",
                    gasLineInstallation: "Standard",
                },
                incomingSupply: {
                    meterCondition: "Good",
                    mainIsolator: "Present",
                    loadAdequacy: "Adequate",
                    unauthorizedConnections: false,
                },
                distributionBoards: {
                    dbPhotos: '',
                    dbLabelling: "Proper",
                    circuitSegregation: true,
                    mcbMccbRating: "Correct",
                    rcdElcb: "Installed",
                    dbEnclosure: "Covered",
                },
                wiring: {
                    conduitType: "PVC",
                    exposedWiring: false,
                    jointQuality: "Proper",
                    overloadingSigns: false,
                },
                earthing: {
                    earthPit: "Present",
                    earthContinuity: "OK",
                    neutralEarthSeparation: "Correct",
                    metallicBonding: "Done",
                },
                electricalFixtures: {
                    switchesSockets: "OK",
                    burnMarks: false,
                    rcdGfciTest: "Pass",
                    smokeCoDetectors: "Installed",
                },
                solar: {
                    panelFixingOrientation: "OK",
                    equipmentQuality: "Standard",
                    acDcLabelling: "Present",
                    inverterVentilation: "Adequate",
                    panelInverterEarthing: "OK",
                    surgeProtectionDevice: "Installed",
                    shadingIssue: false,
                },
            });
        }
    }, [inspectionData, form]);

    async function onSave(values: z.infer<typeof inspectionSchema>) {
        setIsSaving(true);
        if (!user) {
            toast({ variant: 'destructive', title: 'Not Authenticated', description: 'Please log in to save an inspection.' });
            setIsSaving(false);
            return;
        }
        if (!clientId || !client) {
            toast({ variant: 'destructive', title: 'Client Not Specified', description: 'An inspection must be linked to a client.' });
            setIsSaving(false);
            return;
        }
        
        const sanitizedValues = JSON.parse(JSON.stringify(values));

        try {
            if (inspectionId) {
                const currentInspectionRef = doc(firestore, 'inspections', inspectionId);
                await setDoc(currentInspectionRef, { 
                    ...sanitizedValues, 
                    updatedAt: serverTimestamp(), 
                    status: 'In Progress',
                    inspectorName: user.displayName,
                    inspectorLicense: userProfile?.license ?? '',
                }, { merge: true });
                toast({
                    title: "Progress Saved",
                    description: "Your changes have been saved successfully.",
                });
            } else {
                const inspectionsCollection = collection(firestore, 'inspections');
                const newDocRef = await addDoc(inspectionsCollection, {
                    ...sanitizedValues,
                    clientId: clientId,
                    clientName: client.name,
                    inspectorId: user.uid,
                    inspectorName: user.displayName,
                    inspectorLicense: userProfile?.license ?? '',
                    inspectionDate: new Date().toISOString(),
                    createdAt: serverTimestamp(),
                    status: 'In Progress',
                    riskLevel: 'Pending',
                });
                
                toast({
                    title: "Inspection Started",
                    description: "The new inspection has been created. You can now save your progress.",
                });
                router.push(`/dashboard/inspections/new?clientId=${clientId}&inspectionId=${newDocRef.id}`);
            }
        } catch (error: any) {
             toast({
                variant: "destructive",
                title: "An unexpected error occurred",
                description: error.message || "Please try again later.",
            });
        } finally {
            setIsSaving(false);
        }
    }

    async function onGenerateReport(values: z.infer<typeof inspectionSchema>) {
        if (!inspectionId || !clientId) {
            toast({
                variant: 'destructive',
                title: 'Cannot Generate Report',
                description: 'Please save the inspection first.',
            });
            return;
        }

        await onSave(values);

        setIsGeneratingReport(true);
        try {
            const sanitizedValues = JSON.parse(JSON.stringify(values));
            const result = await submitInspection(sanitizedValues);

            if ('defectSummary' in result) {
                const inspectionDocRef = doc(firestore, 'inspections', inspectionId);
                await updateDoc(inspectionDocRef, {
                    ...result,
                    status: 'Completed',
                });
                toast({
                    title: "Report Generated Successfully",
                    description: "Redirecting to view your report...",
                });
                router.push(`/dashboard/inspections/${inspectionId}?clientId=${clientId}`);
            } else {
                toast({
                    variant: "destructive",
                    title: "Report Generation Failed",
                    description: result.message,
                });
            }
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "An unexpected error occurred",
                description: error.message || "Could not generate report.",
            });
        } finally {
            setIsGeneratingReport(false);
        }
    }


    const renderRadioGroup = (name: any, options: readonly string[], label: string) => (
        <FormField
            control={form.control}
            name={name}
            render={({ field }) => (
                <FormItem className="space-y-3">
                    <FormLabel>{label}</FormLabel>
                    <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value as string} className="flex flex-wrap gap-4">
                            {options.map(option => (
                                <FormItem key={option} className="flex items-center space-x-2 space-y-0">
                                    <FormControl><RadioGroupItem value={option} /></FormControl>
                                    <FormLabel className="font-normal">{option}</FormLabel>
                                </FormItem>
                            ))}
                        </RadioGroup>
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />
    );

    const renderBooleanRadioGroup = (name: any, label: string) => (
        <FormField
            control={form.control}
            name={name}
            render={({ field }) => (
                <FormItem className="space-y-3">
                    <FormLabel>{label}</FormLabel>
                    <FormControl>
                        <RadioGroup 
                            onValueChange={(val) => field.onChange(val === 'true')} 
                            value={String(field.value)} 
                            className="flex flex-wrap gap-4"
                        >
                            <FormItem className="flex items-center space-x-2 space-y-0">
                                <FormControl><RadioGroupItem value="true" /></FormControl>
                                <FormLabel className="font-normal">Yes</FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-2 space-y-0">
                                <FormControl><RadioGroupItem value="false" /></FormControl>
                                <FormLabel className="font-normal">No</FormLabel>
                            </FormItem>
                        </RadioGroup>
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />
    );
    
    const QuestionWrapper = ({ children } : { children: React.ReactNode }) => <div className="space-y-4 rounded-md border p-4">{children}</div>;
    const PhotoCommentWrapper = ({ isDefect, photoName, commentName }: { isDefect: boolean, photoName: any, commentName: any }) => (
        <div className="pl-6 space-y-4 mt-2">
            <FormField control={form.control} name={photoName} render={({ field }) => (<FormItem><FormLabel>Photo Evidence {isDefect && '(Mandatory)'}</FormLabel><FormControl><ImageUpload onFileChange={field.onChange} isMandatory={isDefect} /></FormControl><FormMessage /></FormItem>)} />
            {isDefect && (<FormField control={form.control} name={commentName} render={({ field }) => (<FormItem><FormLabel>Inspector Comments</FormLabel><FormControl><Textarea placeholder="Add comments..." {...field} value={field.value ?? ''}/></FormControl><FormMessage /></FormItem>)} />)}
        </div>
    );


    if (isClientLoading || (inspectionId && isInspectionLoading)) {
        return (
            <div className='space-y-8'>
                <Card className="mb-8">
                    <CardHeader>
                        <Skeleton className="h-6 w-1/3" />
                        <Skeleton className="h-4 w-2/3" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid sm:grid-cols-2 gap-4">
                            <Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" />
                            <Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" />
                        </div>
                    </CardContent>
                </Card>
                 <Skeleton className="h-96 w-full" />
            </div>
        )
    }


    return (
        <div>
            {client && (
                 <Card className="mb-8 border-2 shadow-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3 font-headline"><UserIcon className="h-6 w-6 text-primary" />Client Details</CardTitle>
                        <CardDescription>This inspection is for the following client.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 pt-6">
                        <div><p className="text-sm font-medium text-muted-foreground">Name</p><p className="font-semibold">{client.name}</p></div>
                        <div><p className="text-sm font-medium text-muted-foreground">Email</p><p className="font-semibold">{client.email}</p></div>
                        <div><p className="text-sm font-medium text-muted-foreground">Phone</p><p className="font-semibold">{client.phone}</p></div>
                        <div><p className="text-sm font-medium text-muted-foreground">Address</p><p className="font-semibold">{client.address}</p></div>
                    </CardContent>
                </Card>
            )}
            <Form {...form}>
                <form className="space-y-8">
                    <Tabs defaultValue="basic-info" className="w-full">
                        <TabsList className="grid w-full grid-cols-1 h-auto sm:grid-cols-2 md:grid-cols-4 md:h-10">
                            <TabsTrigger value="basic-info">Basic Info</TabsTrigger>
                            <TabsTrigger value="civil">Part 1: Civil</TabsTrigger>
                            <TabsTrigger value="plumbing">Part 2: Plumbing</TabsTrigger>
                            <TabsTrigger value="electrical">Part 3: Electrical</TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="basic-info">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Basic Information</CardTitle>
                                    <CardDescription>Enter the basic details of the property. Inspector and date are auto-filled.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6 pt-6">
                                    <FormField control={form.control} name="basicInfo.title" render={({ field }) => (<FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="e.g. Inspection for Mr. Smith's House" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>)} />
                                    {renderRadioGroup("basicInfo.buildingType", ["Residential", "Commercial", "Mixed"], "Building Type")}
                                    <FormField control={form.control} name="basicInfo.floors" render={({ field }) => (<FormItem><FormLabel>No. of Floors</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? 1} onChange={e => field.onChange(e.target.value === '' ? undefined : parseInt(e.target.value, 10))}/></FormControl><FormMessage /></FormItem>)} />
                                    <FormField control={form.control} name="basicInfo.constructionYear" render={({ field }) => (<FormItem><FormLabel>Year of Construction</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? ''} onChange={e => field.onChange(e.target.value === '' ? undefined : parseInt(e.target.value, 10))} /></FormControl><FormMessage /></FormItem>)} />
                                    <FormField control={form.control} name="basicInfo.coveredArea" render={({ field }) => (<FormItem><FormLabel>Approx. Covered Area (sq. ft.)</FormLabel><FormControl><Input type="number" placeholder="e.g. 1250" {...field} value={field.value ?? ''} onChange={e => field.onChange(e.target.value === '' ? undefined : parseInt(e.target.value, 10))} /></FormControl><FormMessage /></FormItem>)} />
                                    
                                    <div className="space-y-4 pt-4 border-t">
                                        <FormLabel>Mandatory Photos</FormLabel>
                                        <FormField control={form.control} name="basicInfo.frontPhoto" render={({ field }) => (<FormItem><FormLabel>Front View</FormLabel><FormControl><ImageUpload onFileChange={field.onChange} isMandatory={true} /></FormControl><FormMessage /></FormItem>)} />
                                        <FormField control={form.control} name="basicInfo.plinthAreaPhoto" render={({ field }) => (<FormItem><FormLabel>Plinth Area</FormLabel><FormControl><ImageUpload onFileChange={field.onChange} isMandatory={true} /></FormControl><FormMessage /></FormItem>)} />
                                        <FormField control={form.control} name="basicInfo.exposedFoundationPhoto" render={({ field }) => (<FormItem><FormLabel>Exposed foundation (if any)</FormLabel><FormControl><ImageUpload onFileChange={field.onChange} /></FormControl><FormMessage /></FormItem>)} />
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                        
                        <TabsContent value="civil">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Part 1: Civil / Structural Works</CardTitle>
                                    <CardDescription>High Risk – Mandatory Fields. Photos are mandatory if a defect is found.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Accordion type="single" collapsible className="w-full" defaultValue='foundations'>
                                        <AccordionItem value="foundations">
                                            <AccordionTrigger className='text-lg'>A. Foundations & Substructure</AccordionTrigger>
                                            <AccordionContent className="p-2 sm:p-4 space-y-6">
                                                <QuestionWrapper>
                                                    <FormField control={form.control} name="foundations.foundationType" render={() => (<FormItem><div className="mb-4"><FormLabel>Foundation Type</FormLabel></div><div className="flex flex-wrap gap-4">{foundationTypes.map((item) => (<FormField key={item} control={form.control} name="foundations.foundationType" render={({ field }) => (<FormItem key={item} className="flex flex-row items-start space-x-3 space-y-0"><FormControl><Checkbox checked={field.value?.includes(item)} onCheckedChange={(checked) => checked ? field.onChange([...(field.value || []), item]) : field.onChange(field.value?.filter((value) => value !== item))} /></FormControl><FormLabel className="font-normal">{item}</FormLabel></FormItem>)} />))}</div><FormMessage /></FormItem>)} />
                                                </QuestionWrapper>
                                                <QuestionWrapper>
                                                    {renderRadioGroup("foundations.differentialSettlement", ["None", "Minor", "Severe"], "Differential Settlement")}
                                                    <PhotoCommentWrapper isDefect={form.watch("foundations.differentialSettlement") !== "None"} photoName="foundations.differentialSettlementPhoto" commentName="foundations.differentialSettlementComment" />
                                                </QuestionWrapper>
                                                <QuestionWrapper>
                                                    {renderRadioGroup("foundations.plinthProtectionCondition", ["Good", "Cracked", "Damaged"], "Plinth Protection Condition")}
                                                    <PhotoCommentWrapper isDefect={form.watch("foundations.plinthProtectionCondition") !== "Good"} photoName="foundations.plinthProtectionConditionPhoto" commentName="foundations.plinthProtectionConditionComment" />
                                                </QuestionWrapper>
                                                <QuestionWrapper>
                                                    {renderBooleanRadioGroup("foundations.visibleFoundationCracks", "Visible Foundation Cracks")}
                                                    <PhotoCommentWrapper isDefect={form.watch("foundations.visibleFoundationCracks") === true} photoName="foundations.visibleFoundationCracksPhoto" commentName="foundations.visibleFoundationCracksComment" />
                                                </QuestionWrapper>
                                                <QuestionWrapper>
                                                    {renderBooleanRadioGroup("foundations.soilErosion", "Soil Erosion / Undermining")}
                                                    <PhotoCommentWrapper isDefect={form.watch("foundations.soilErosion") === true} photoName="foundations.soilErosionPhoto" commentName="foundations.soilErosionComment" />
                                                </QuestionWrapper>
                                                <QuestionWrapper>
                                                    {renderRadioGroup("foundations.dampProofCourse", ["Present", "Missing", "Damaged"], "Damp Proof Course (DPC)")}
                                                    <PhotoCommentWrapper isDefect={form.watch("foundations.dampProofCourse") !== "Present"} photoName="foundations.dampProofCoursePhoto" commentName="foundations.dampProofCourseComment" />
                                                </QuestionWrapper>
                                            </AccordionContent>
                                        </AccordionItem>
                                        <AccordionItem value="superstructure">
                                            <AccordionTrigger className='text-lg'>B. Superstructure (RCC / Masonry)</AccordionTrigger>
                                            <AccordionContent className="p-2 sm:p-4 space-y-6">
                                                <h4 className="font-semibold text-md mb-4">Columns</h4>
                                                <QuestionWrapper>{renderBooleanRadioGroup("superstructure.columns.verticalityIssue", "Verticality Issue")}<PhotoCommentWrapper isDefect={!!form.watch("superstructure.columns.verticalityIssue")} photoName="superstructure.columns.verticalityIssuePhoto" commentName="superstructure.columns.verticalityIssueComment" /></QuestionWrapper>
                                                <QuestionWrapper>{renderRadioGroup("superstructure.columns.honeycombing", ["None", "Minor", "Major"], "Honeycombing")}<PhotoCommentWrapper isDefect={form.watch("superstructure.columns.honeycombing") !== "None"} photoName="superstructure.columns.honeycombingPhoto" commentName="superstructure.columns.honeycombingComment" /></QuestionWrapper>
                                                <QuestionWrapper>{renderBooleanRadioGroup("superstructure.columns.spalling", "Spalling")}<PhotoCommentWrapper isDefect={!!form.watch("superstructure.columns.spalling")} photoName="superstructure.columns.spallingPhoto" commentName="superstructure.columns.spallingComment" /></QuestionWrapper>
                                                <QuestionWrapper>{renderRadioGroup("superstructure.columns.cracksType", ["Vertical", "Diagonal", "None"], "Type of cracks")}<PhotoCommentWrapper isDefect={form.watch("superstructure.columns.cracksType") !== "None"} photoName="superstructure.columns.cracksTypePhoto" commentName="superstructure.columns.cracksTypeComment" /></QuestionWrapper>
                                                <QuestionWrapper>{renderBooleanRadioGroup("superstructure.columns.corrosionSigns", "Corrosion signs (rust)")}<PhotoCommentWrapper isDefect={!!form.watch("superstructure.columns.corrosionSigns")} photoName="superstructure.columns.corrosionSignsPhoto" commentName="superstructure.columns.corrosionSignsComment" /></QuestionWrapper>
                                                
                                                <h4 className="font-semibold text-md mb-4 mt-8">Beams</h4>
                                                <QuestionWrapper>{renderBooleanRadioGroup("superstructure.beams.deflectionSagging", "Deflection / Sagging")}<PhotoCommentWrapper isDefect={!!form.watch("superstructure.beams.deflectionSagging")} photoName="superstructure.beams.deflectionSaggingPhoto" commentName="superstructure.beams.deflectionSaggingComment" /></QuestionWrapper>
                                                <QuestionWrapper>{renderBooleanRadioGroup("superstructure.beams.shearCracks", "Shear Cracks")}<PhotoCommentWrapper isDefect={!!form.watch("superstructure.beams.shearCracks")} photoName="superstructure.beams.shearCracksPhoto" commentName="superstructure.beams.shearCracksComment" /></QuestionWrapper>
                                                <QuestionWrapper>{renderBooleanRadioGroup("superstructure.beams.flexuralCracks", "Flexural Cracks")}<PhotoCommentWrapper isDefect={!!form.watch("superstructure.beams.flexuralCracks")} photoName="superstructure.beams.flexuralCracksPhoto" commentName="superstructure.beams.flexuralCracksComment" /></QuestionWrapper>
                                                <QuestionWrapper>{renderRadioGroup("superstructure.beams.beamColumnJointCondition", ["Sound", "Minor Defect", "Unsafe"], "Beam-Column joint condition")}<PhotoCommentWrapper isDefect={form.watch("superstructure.beams.beamColumnJointCondition") !== "Sound"} photoName="superstructure.beams.beamColumnJointConditionPhoto" commentName="superstructure.beams.beamColumnJointConditionComment" /></QuestionWrapper>

                                                <h4 className="font-semibold text-md mb-4 mt-8">Slabs</h4>
                                                <QuestionWrapper>{renderRadioGroup("superstructure.slabs.crackType", ["Shrinkage", "Structural", "None"], "Type of crack")}<PhotoCommentWrapper isDefect={form.watch("superstructure.slabs.crackType") !== "None"} photoName="superstructure.slabs.crackTypePhoto" commentName="superstructure.slabs.crackTypeComment" /></QuestionWrapper>
                                                <QuestionWrapper>{renderBooleanRadioGroup("superstructure.slabs.dampnessLeakageMarks", "Dampness or leakage marks")}<PhotoCommentWrapper isDefect={!!form.watch("superstructure.slabs.dampnessLeakageMarks")} photoName="superstructure.slabs.dampnessLeakageMarksPhoto" commentName="superstructure.slabs.dampnessLeakageMarksComment" /></QuestionWrapper>
                                                <QuestionWrapper>{renderBooleanRadioGroup("superstructure.slabs.reinforcementExposure", "Reinforcement Exposure")}<PhotoCommentWrapper isDefect={!!form.watch("superstructure.slabs.reinforcementExposure")} photoName="superstructure.slabs.reinforcementExposurePhoto" commentName="superstructure.slabs.reinforcementExposureComment" /></QuestionWrapper>
                                                <QuestionWrapper>{renderBooleanRadioGroup("superstructure.slabs.overloadingSigns", "Signs of overloading")}<PhotoCommentWrapper isDefect={!!form.watch("superstructure.slabs.overloadingSigns")} photoName="superstructure.slabs.overloadingSignsPhoto" commentName="superstructure.slabs.overloadingSignsComment" /></QuestionWrapper>
                                            </AccordionContent>
                                        </AccordionItem>
                                        <AccordionItem value="crack-assessment">
                                            <AccordionTrigger className='text-lg'>C. Crack Assessment</AccordionTrigger>
                                            <AccordionContent className="p-2 sm:p-4 space-y-6">
                                                <QuestionWrapper>
                                                    {renderRadioGroup("crackAssessment.crackNature", ["Structural", "Non-Structural"], "Crack Nature")}
                                                    {renderRadioGroup("crackAssessment.orientation", ["Vertical", "Horizontal", "Diagonal"], "Orientation")}
                                                    <FormField control={form.control} name="crackAssessment.width" render={({ field }) => (<FormItem><FormLabel>Width (mm)</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? 0} onChange={e => field.onChange(parseFloat(e.target.value))}/></FormControl><FormMessage /></FormItem>)} />
                                                    <FormField control={form.control} name="crackAssessment.length" render={({ field }) => (<FormItem><FormLabel>Length (approx. in meters)</FormLabel><FormControl><Input type="number" {...field} value={field.value ?? 0} onChange={e => field.onChange(parseFloat(e.target.value))}/></FormControl><FormMessage /></FormItem>)} />
                                                    {renderRadioGroup("crackAssessment.activity", ["Active", "Dormant"], "Activity")}
                                                    <FormField control={form.control} name="crackAssessment.location" render={({ field }) => (<FormItem><FormLabel>Location</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select location" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Wall">Wall</SelectItem><SelectItem value="Beam">Beam</SelectItem><SelectItem value="Slab">Slab</SelectItem><SelectItem value="Column">Column</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />
                                                    <PhotoCommentWrapper isDefect={true} photoName="crackAssessment.crackPhoto" commentName="crackAssessment.crackComment" />
                                                </QuestionWrapper>
                                            </AccordionContent>
                                        </AccordionItem>
                                        <AccordionItem value="stairs"><AccordionTrigger className='text-lg'>D. Stairs, Ramps & Cantilevers</AccordionTrigger><AccordionContent className="p-2 sm:p-4 space-y-6">
                                            <QuestionWrapper>{renderBooleanRadioGroup("stairs.junctionCracks", "Junction Cracks")}<PhotoCommentWrapper isDefect={!!form.watch("stairs.junctionCracks")} photoName="stairs.junctionCracksPhoto" commentName="stairs.junctionCracksComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderBooleanRadioGroup("stairs.deflection", "Deflection")}<PhotoCommentWrapper isDefect={!!form.watch("stairs.deflection")} photoName="stairs.deflectionPhoto" commentName="stairs.deflectionComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("stairs.handrailStability", ["Stable", "Loose"], "Handrail Stability")}<PhotoCommentWrapper isDefect={form.watch("stairs.handrailStability") === "Loose"} photoName="stairs.handrailStabilityPhoto" commentName="stairs.handrailStabilityComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("stairs.treadRiserUniformity", ["OK", "Not OK"], "Tread / Riser Uniformity")}<PhotoCommentWrapper isDefect={form.watch("stairs.treadRiserUniformity") === "Not OK"} photoName="stairs.treadRiserUniformityPhoto" commentName="stairs.treadRiserUniformityComment" /></QuestionWrapper>
                                        </AccordionContent></AccordionItem>
                                        <AccordionItem value="roof"><AccordionTrigger className='text-lg'>E. Roof & Waterproofing</AccordionTrigger><AccordionContent className="p-2 sm:p-4 space-y-6">
                                            <QuestionWrapper>{renderBooleanRadioGroup("roof.pondingWater", "Ponding Water")}<PhotoCommentWrapper isDefect={!!form.watch("roof.pondingWater")} photoName="roof.pondingWaterPhoto" commentName="roof.pondingWaterComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("roof.waterproofMembrane", ["Good", "Failed"], "Waterproof Membrane")}<PhotoCommentWrapper isDefect={form.watch("roof.waterproofMembrane") === "Failed"} photoName="roof.waterproofMembranePhoto" commentName="roof.waterproofMembraneComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderBooleanRadioGroup("roof.roofSlabCracks", "Roof Slab Cracks")}<PhotoCommentWrapper isDefect={!!form.watch("roof.roofSlabCracks")} photoName="roof.roofSlabCracksPhoto" commentName="roof.roofSlabCracksComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("roof.drainOutlets", ["Clear", "Blocked"], "Drain Outlets")}<PhotoCommentWrapper isDefect={form.watch("roof.drainOutlets") === "Blocked"} photoName="roof.drainOutletsPhoto" commentName="roof.drainOutletsComment" /></QuestionWrapper>
                                        </AccordionContent></AccordionItem>
                                        <AccordionItem value="external-works"><AccordionTrigger className='text-lg'>F. External Works</AccordionTrigger><AccordionContent className="p-2 sm:p-4 space-y-6">
                                            <QuestionWrapper>{renderRadioGroup("externalWorks.boundaryWall", ["OK", "Cracked", "Tilted"], "Boundary Wall Condition")}<PhotoCommentWrapper isDefect={form.watch("externalWorks.boundaryWall") !== "OK"} photoName="externalWorks.boundaryWallPhoto" commentName="externalWorks.boundaryWallComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderBooleanRadioGroup("externalWorks.drivewaySettlement", "Driveway Settlement")}<PhotoCommentWrapper isDefect={!!form.watch("externalWorks.drivewaySettlement")} photoName="externalWorks.drivewaySettlementPhoto" commentName="externalWorks.drivewaySettlementComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("externalWorks.rainwaterDrainSlope", ["Adequate", "Poor"], "Rainwater Drain Slope")}<PhotoCommentWrapper isDefect={form.watch("externalWorks.rainwaterDrainSlope") === "Poor"} photoName="externalWorks.rainwaterDrainSlopePhoto" commentName="externalWorks.rainwaterDrainSlopeComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("externalWorks.slopesOfFloor", ["Adequate", "Poor"], "Slopes of Floor (Car Porch/etc)")}<PhotoCommentWrapper isDefect={form.watch("externalWorks.slopesOfFloor") === "Poor"} photoName="externalWorks.slopesOfFloorPhoto" commentName="externalWorks.slopesOfFloorComment" /></QuestionWrapper>
                                        </AccordionContent></AccordionItem>
                                    </Accordion>
                                </CardContent>
                            </Card>
                        </TabsContent>
                        
                        <TabsContent value="plumbing">
                            <Card>
                                <CardHeader><CardTitle>Part 2: Plumbing & Sanitary Works</CardTitle><CardDescription>Assess all plumbing and sanitary systems.</CardDescription></CardHeader>
                                <CardContent>
                                    <Accordion type="single" collapsible className="w-full" defaultValue="water-supply">
                                        <AccordionItem value="water-supply"><AccordionTrigger className='text-lg'>A. Water Supply System</AccordionTrigger><AccordionContent className="p-2 sm:p-4 space-y-6">
                                            <QuestionWrapper>{renderRadioGroup("waterSupply.source", ["Municipal", "Bore", "Tank"], "Source")}</QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("waterSupply.pipeMaterial", ["GI", "PPR", "CPVC"], "Pipe Material")}</QuestionWrapper>
                                            <QuestionWrapper>{renderBooleanRadioGroup("waterSupply.leakageSigns", "Leakage Signs")}<PhotoCommentWrapper isDefect={!!form.watch("waterSupply.leakageSigns")} photoName="waterSupply.leakageSignsPhoto" commentName="waterSupply.leakageSignsComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("waterSupply.waterPressure", ["Adequate", "Low"], "Water Pressure")}<PhotoCommentWrapper isDefect={form.watch("waterSupply.waterPressure") === "Low"} photoName="waterSupply.waterPressurePhoto" commentName="waterSupply.waterPressureComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderBooleanRadioGroup("waterSupply.isolationValvesAccessible", "Isolation Valves Accessible")}<PhotoCommentWrapper isDefect={!form.watch("waterSupply.isolationValvesAccessible")} photoName="waterSupply.isolationValvesAccessiblePhoto" commentName="waterSupply.isolationValvesAccessibleComment" /></QuestionWrapper>
                                        </AccordionContent></AccordionItem>
                                        <AccordionItem value="water-tanks"><AccordionTrigger className='text-lg'>B. Water Tanks (OHWT / UGWT)</AccordionTrigger><AccordionContent className="p-2 sm:p-4 space-y-6">
                                            <QuestionWrapper>{renderRadioGroup("waterTanks.structuralCondition", ["Good", "Cracked"], "Structural Condition")}<PhotoCommentWrapper isDefect={form.watch("waterTanks.structuralCondition") === "Cracked"} photoName="waterTanks.structuralConditionPhoto" commentName="waterTanks.structuralConditionComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderBooleanRadioGroup("waterTanks.leakage", "Leakage")}<PhotoCommentWrapper isDefect={!!form.watch("waterTanks.leakage")} photoName="waterTanks.leakagePhoto" commentName="waterTanks.leakageComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("waterTanks.cleaningAccess", ["Available", "Not Available"], "Cleaning Access")}<PhotoCommentWrapper isDefect={form.watch("waterTanks.cleaningAccess") === "Not Available"} photoName="waterTanks.cleaningAccessPhoto" commentName="waterTanks.cleaningAccessComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderBooleanRadioGroup("waterTanks.overflowPipe", "Overflow Pipe")}<PhotoCommentWrapper isDefect={!form.watch("waterTanks.overflowPipe")} photoName="waterTanks.overflowPipePhoto" commentName="waterTanks.overflowPipeComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderBooleanRadioGroup("waterTanks.airLockPipe", "Air Lock Pipe (OHWT)")}<PhotoCommentWrapper isDefect={!form.watch("waterTanks.airLockPipe")} photoName="waterTanks.airLockPipePhoto" commentName="waterTanks.airLockPipeComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("waterTanks.coverCondition", ["Proper", "Missing"], "Cover Condition")}<PhotoCommentWrapper isDefect={form.watch("waterTanks.coverCondition") === "Missing"} photoName="waterTanks.coverConditionPhoto" commentName="waterTanks.coverConditionComment" /></QuestionWrapper>
                                        </AccordionContent></AccordionItem>
                                        <AccordionItem value="fixtures"><AccordionTrigger className='text-lg'>C. Fixtures & Washrooms</AccordionTrigger><AccordionContent className="p-2 sm:p-4 space-y-6">
                                            <QuestionWrapper>{renderRadioGroup("fixtures.fixtureBrandQuality", ["Standard", "Substandard"], "Fixture Brand Quality")}<PhotoCommentWrapper isDefect={form.watch("fixtures.fixtureBrandQuality") === "Substandard"} photoName="fixtures.fixtureBrandQualityPhoto" commentName="fixtures.fixtureBrandQualityComment" /></QuestionWrapper>
                                            <QuestionWrapper><FormField control={form.control} name="fixtures.fixtureBrand" render={({ field }) => (<FormItem><FormLabel>Fixture Brand</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a brand" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Master Sanitary">Master Sanitary</SelectItem><SelectItem value="Sonex Sanitary">Sonex Sanitary</SelectItem><SelectItem value="Porta Sanitary">Porta Sanitary</SelectItem><SelectItem value="Brite Sanitary">Brite Sanitary</SelectItem><SelectItem value="Royal Sanitary">Royal Sanitary</SelectItem><SelectItem value="Cotto Pakistan">Cotto Pakistan</SelectItem><SelectItem value="Ittehad Ceramics (Sanitary Range)">Ittehad Ceramics (Sanitary Range)</SelectItem><SelectItem value="Matco Sanitary">Matco Sanitary</SelectItem><SelectItem value="Fine Sanitary">Fine Sanitary</SelectItem><SelectItem value="Classic Sanitary">Classic Sanitary</SelectItem><SelectItem value="Other">Other</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />{form.watch("fixtures.fixtureBrand") === "Other" && (<FormField control={form.control} name="fixtures.fixtureBrandOther" render={({ field }) => (<FormItem className="mt-2"><FormLabel>Other Brand Name</FormLabel><FormControl><Input placeholder="Enter brand name" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>)} />)}</QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("fixtures.wcDistanceFromWalls", ["Correct", "Incorrect"], "WC Distance from Walls")}<PhotoCommentWrapper isDefect={form.watch("fixtures.wcDistanceFromWalls") === "Incorrect"} photoName="fixtures.wcDistanceFromWallsPhoto" commentName="fixtures.wcDistanceFromWallsComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("fixtures.wcBasinSealing", ["Proper", "Improper"], "WC & Basin Sealing")}<PhotoCommentWrapper isDefect={form.watch("fixtures.wcBasinSealing") === "Improper"} photoName="fixtures.wcBasinSealingPhoto" commentName="fixtures.wcBasinSealingComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderBooleanRadioGroup("fixtures.rubberSealOnPTrap", "Rubber Seal on P-Trap")}<PhotoCommentWrapper isDefect={!form.watch("fixtures.rubberSealOnPTrap")} photoName="fixtures.rubberSealOnPTrapPhoto" commentName="fixtures.rubberSealOnPTrapComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("fixtures.waterSealInWC", ["Present", "Absent"], "Water Seal in WC")}<PhotoCommentWrapper isDefect={form.watch("fixtures.waterSealInWC") === "Absent"} photoName="fixtures.waterSealInWCPhoto" commentName="fixtures.waterSealInWCComment" /></QuestionWrapper>
                                        </AccordionContent></AccordionItem>
                                        <AccordionItem value="drainage"><AccordionTrigger className='text-lg'>D. Drainage & Waste</AccordionTrigger><AccordionContent className="p-2 sm:p-4 space-y-6">
                                            <QuestionWrapper>{renderRadioGroup("drainage.manholePlaster", ["OK", "Poor"], "Manhole Plaster")}<PhotoCommentWrapper isDefect={form.watch("drainage.manholePlaster") === "Poor"} photoName="drainage.manholePlasterPhoto" commentName="drainage.manholePlasterComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("drainage.manholeLevel", ["Correct", "Incorrect"], "Manhole Level")}<PhotoCommentWrapper isDefect={form.watch("drainage.manholeLevel") === "Incorrect"} photoName="drainage.manholeLevelPhoto" commentName="drainage.manholeLevelComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("drainage.ventPipes", ["Present", "Missing"], "Vent Pipes")}<PhotoCommentWrapper isDefect={form.watch("drainage.ventPipes") === "Missing"} photoName="drainage.ventPipesPhoto" commentName="drainage.ventPipesComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderBooleanRadioGroup("drainage.roofDrainBlockage", "Roof Drain Blockage")}<PhotoCommentWrapper isDefect={!!form.watch("drainage.roofDrainBlockage")} photoName="drainage.roofDrainBlockagePhoto" commentName="drainage.roofDrainBlockageComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("drainage.washroomFloorSlopes", ["Correct", "Incorrect"], "Washroom Floor Slopes")}<PhotoCommentWrapper isDefect={form.watch("drainage.washroomFloorSlopes") === "Incorrect"} photoName="drainage.washroomFloorSlopesPhoto" commentName="drainage.washroomFloorSlopesComment" /></QuestionWrapper>
                                        </AccordionContent></AccordionItem>
                                        <AccordionItem value="geyser"><AccordionTrigger className='text-lg'>E. Geyser & Gas</AccordionTrigger><AccordionContent className="p-2 sm:p-4 space-y-6">
                                            <QuestionWrapper>{renderRadioGroup("geyser.geyserLocation", ["Safe", "Unsafe"], "Geyser Location")}<PhotoCommentWrapper isDefect={form.watch("geyser.geyserLocation") === "Unsafe"} photoName="geyser.geyserLocationPhoto" commentName="geyser.geyserLocationComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderBooleanRadioGroup("geyser.safetyValveInstalled", "Safety Valve Installed")}<PhotoCommentWrapper isDefect={!form.watch("geyser.safetyValveInstalled")} photoName="geyser.safetyValveInstalledPhoto" commentName="geyser.safetyValveInstalledComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("geyser.tprDischargePipe", ["Proper", "Missing"], "TPR Discharge Pipe")}<PhotoCommentWrapper isDefect={form.watch("geyser.tprDischargePipe") === "Missing"} photoName="geyser.tprDischargePipePhoto" commentName="geyser.tprDischargePipeComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("geyser.gasLineInstallation", ["Standard", "Non-Standard"], "Gas Line Installation")}<PhotoCommentWrapper isDefect={form.watch("geyser.gasLineInstallation") === "Non-Standard"} photoName="geyser.gasLineInstallationPhoto" commentName="geyser.gasLineInstallationComment" /></QuestionWrapper>
                                        </AccordionContent></AccordionItem>
                                    </Accordion>
                                </CardContent>
                            </Card>
                        </TabsContent>
                        <TabsContent value="electrical">
                            <Card>
                                <CardHeader><CardTitle>Part 3: Electrical & Solar Works</CardTitle><CardDescription>High Fire Risk. Assess all electrical and solar systems.</CardDescription></CardHeader>
                                <CardContent>
                                    <Accordion type="single" collapsible className="w-full" defaultValue="incoming-supply">
                                        <AccordionItem value="incoming-supply"><AccordionTrigger className='text-lg'>A. Incoming Supply</AccordionTrigger><AccordionContent className="p-2 sm:p-4 space-y-6">
                                            <QuestionWrapper>{renderRadioGroup("incomingSupply.meterCondition", ["Good", "Damaged"], "Meter Condition")}<PhotoCommentWrapper isDefect={form.watch("incomingSupply.meterCondition") === "Damaged"} photoName="incomingSupply.meterConditionPhoto" commentName="incomingSupply.meterConditionComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("incomingSupply.mainIsolator", ["Present", "Missing"], "Main Isolator")}<PhotoCommentWrapper isDefect={form.watch("incomingSupply.mainIsolator") === "Missing"} photoName="incomingSupply.mainIsolatorPhoto" commentName="incomingSupply.mainIsolatorComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("incomingSupply.loadAdequacy", ["Adequate", "Overloaded"], "Load Adequacy")}<PhotoCommentWrapper isDefect={form.watch("incomingSupply.loadAdequacy") === "Overloaded"} photoName="incomingSupply.loadAdequacyPhoto" commentName="incomingSupply.loadAdequacyComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderBooleanRadioGroup("incomingSupply.unauthorizedConnections", "Unauthorized Connections")}<PhotoCommentWrapper isDefect={!!form.watch("incomingSupply.unauthorizedConnections")} photoName="incomingSupply.unauthorizedConnectionsPhoto" commentName="incomingSupply.unauthorizedConnectionsComment" /></QuestionWrapper>
                                        </AccordionContent></AccordionItem>
                                        <AccordionItem value="distribution-boards"><AccordionTrigger className='text-lg'>B. Distribution Boards (DBs)</AccordionTrigger><AccordionContent className="p-2 sm:p-4 space-y-6">
                                            <QuestionWrapper><FormField control={form.control} name="distributionBoards.dbPhotos" render={({ field }) => (<FormItem><FormLabel>DB Photos (Mandatory)</FormLabel><FormControl><ImageUpload onFileChange={field.onChange} isMandatory={true} /></FormControl><FormMessage /></FormItem>)} /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("distributionBoards.dbLabelling", ["Proper", "Missing"], "DB Labelling")}<PhotoCommentWrapper isDefect={form.watch("distributionBoards.dbLabelling") === "Missing"} photoName="distributionBoards.dbLabellingPhoto" commentName="distributionBoards.dbLabellingComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderBooleanRadioGroup("distributionBoards.circuitSegregation", "Circuit Segregation (Light/Power)")}<PhotoCommentWrapper isDefect={!form.watch("distributionBoards.circuitSegregation")} photoName="distributionBoards.circuitSegregationPhoto" commentName="distributionBoards.circuitSegregationComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("distributionBoards.mcbMccbRating", ["Correct", "Incorrect"], "MCB/MCCB Rating")}<PhotoCommentWrapper isDefect={form.watch("distributionBoards.mcbMccbRating") === "Incorrect"} photoName="distributionBoards.mcbMccbRatingPhoto" commentName="distributionBoards.mcbMccbRatingComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("distributionBoards.rcdElcb", ["Installed", "Not Installed"], "RCD / ELCB")}<PhotoCommentWrapper isDefect={form.watch("distributionBoards.rcdElcb") === "Not Installed"} photoName="distributionBoards.rcdElcbPhoto" commentName="distributionBoards.rcdElcbComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("distributionBoards.dbEnclosure", ["Covered", "Open"], "DB Enclosure")}<PhotoCommentWrapper isDefect={form.watch("distributionBoards.dbEnclosure") === "Open"} photoName="distributionBoards.dbEnclosurePhoto" commentName="distributionBoards.dbEnclosureComment" /></QuestionWrapper>
                                        </AccordionContent></AccordionItem>
                                        <AccordionItem value="wiring-system"><AccordionTrigger className='text-lg'>C. Wiring System</AccordionTrigger><AccordionContent className="p-2 sm:p-4 space-y-6">
                                            <QuestionWrapper>{renderRadioGroup("wiring.conduitType", ["PVC", "Metal"], "Conduit Type")}</QuestionWrapper>
                                            <QuestionWrapper>{renderBooleanRadioGroup("wiring.exposedWiring", "Exposed Wiring")}<PhotoCommentWrapper isDefect={!!form.watch("wiring.exposedWiring")} photoName="wiring.exposedWiringPhoto" commentName="wiring.exposedWiringComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("wiring.jointQuality", ["Proper", "Poor"], "Joint Quality")}<PhotoCommentWrapper isDefect={form.watch("wiring.jointQuality") === "Poor"} photoName="wiring.jointQualityPhoto" commentName="wiring.jointQualityComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderBooleanRadioGroup("wiring.overloadingSigns", "Overloading Signs")}<PhotoCommentWrapper isDefect={!!form.watch("wiring.overloadingSigns")} photoName="wiring.overloadingSignsPhoto" commentName="wiring.overloadingSignsComment" /></QuestionWrapper>
                                        </AccordionContent></AccordionItem>
                                        <AccordionItem value="earthing-system"><AccordionTrigger className='text-lg'>D. Earthing & Protection</AccordionTrigger><AccordionContent className="p-2 sm:p-4 space-y-6">
                                            <QuestionWrapper>{renderRadioGroup("earthing.earthPit", ["Present", "Absent"], "Earth Pit")}<PhotoCommentWrapper isDefect={form.watch("earthing.earthPit") === "Absent"} photoName="earthing.earthPitPhoto" commentName="earthing.earthPitComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("earthing.earthContinuity", ["OK", "Failed"], "Earth Continuity")}<PhotoCommentWrapper isDefect={form.watch("earthing.earthContinuity") === "Failed"} photoName="earthing.earthContinuityPhoto" commentName="earthing.earthContinuityComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("earthing.neutralEarthSeparation", ["Correct", "Wrong"], "Neutral-Earth Separation")}<PhotoCommentWrapper isDefect={form.watch("earthing.neutralEarthSeparation") === "Wrong"} photoName="earthing.neutralEarthSeparationPhoto" commentName="earthing.neutralEarthSeparationComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("earthing.metallicBonding", ["Done", "Not Done"], "Metallic Bonding")}<PhotoCommentWrapper isDefect={form.watch("earthing.metallicBonding") === "Not Done"} photoName="earthing.metallicBondingPhoto" commentName="earthing.metallicBondingComment" /></QuestionWrapper>
                                        </AccordionContent></AccordionItem>
                                        <AccordionItem value="fixtures-safety"><AccordionTrigger className='text-lg'>E. Fixtures and Safety</AccordionTrigger><AccordionContent className="p-2 sm:p-4 space-y-6">
                                            <QuestionWrapper>{renderRadioGroup("electricalFixtures.switchesSockets", ["OK", "Loose"], "Switches / Sockets")}<PhotoCommentWrapper isDefect={form.watch("electricalFixtures.switchesSockets") === "Loose"} photoName="electricalFixtures.switchesSocketsPhoto" commentName="electricalFixtures.switchesSocketsComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderBooleanRadioGroup("electricalFixtures.burnMarks", "Burn Marks")}<PhotoCommentWrapper isDefect={!!form.watch("electricalFixtures.burnMarks")} photoName="electricalFixtures.burnMarksPhoto" commentName="electricalFixtures.burnMarksComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("electricalFixtures.rcdGfciTest", ["Pass", "Fail"], "RCD/GFCI Test (Wet Areas)")}<PhotoCommentWrapper isDefect={form.watch("electricalFixtures.rcdGfciTest") === "Fail"} photoName="electricalFixtures.rcdGfciTestPhoto" commentName="electricalFixtures.rcdGfciTestComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("electricalFixtures.smokeCoDetectors", ["Installed", "Missing"], "Smoke / CO Detectors")}<PhotoCommentWrapper isDefect={form.watch("electricalFixtures.smokeCoDetectors") === "Missing"} photoName="electricalFixtures.smokeCoDetectorsPhoto" commentName="electricalFixtures.smokeCoDetectorsComment" /></QuestionWrapper>
                                        </AccordionContent></AccordionItem>
                                        <AccordionItem value="solar-system"><AccordionTrigger className='text-lg'>F. Solar System (If Applicable)</AccordionTrigger><AccordionContent className="p-2 sm:p-4 space-y-6">
                                            <QuestionWrapper>{renderRadioGroup("solar.panelFixingOrientation", ["OK", "Poor"], "Panel Fixing & Orientation")}<PhotoCommentWrapper isDefect={form.watch("solar.panelFixingOrientation") === "Poor"} photoName="solar.panelFixingOrientationPhoto" commentName="solar.panelFixingOrientationComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("solar.equipmentQuality", ["Standard", "Low"], "Equipment Quality")}<PhotoCommentWrapper isDefect={form.watch("solar.equipmentQuality") === "Low"} photoName="solar.equipmentQualityPhoto" commentName="solar.equipmentQualityComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("solar.acDcLabelling", ["Present", "Missing"], "AC/DC Labelling")}<PhotoCommentWrapper isDefect={form.watch("solar.acDcLabelling") === "Missing"} photoName="solar.acDcLabellingPhoto" commentName="solar.acDcLabellingComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("solar.inverterVentilation", ["Adequate", "Poor"], "Inverter Ventilation")}<PhotoCommentWrapper isDefect={form.watch("solar.inverterVentilation") === "Poor"} photoName="solar.inverterVentilationPhoto" commentName="solar.inverterVentilationComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("solar.panelInverterEarthing", ["OK", "Not OK"], "Panel & Inverter Earthing")}<PhotoCommentWrapper isDefect={form.watch("solar.panelInverterEarthing") === "Not OK"} photoName="solar.panelInverterEarthingPhoto" commentName="solar.panelInverterEarthingComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderRadioGroup("solar.surgeProtectionDevice", ["Installed", "Not Installed"], "Surge Protection Device")}<PhotoCommentWrapper isDefect={form.watch("solar.surgeProtectionDevice") === "Not Installed"} photoName="solar.surgeProtectionDevicePhoto" commentName="solar.surgeProtectionDeviceComment" /></QuestionWrapper>
                                            <QuestionWrapper>{renderBooleanRadioGroup("solar.shadingIssue", "Shading Issue")}<PhotoCommentWrapper isDefect={!!form.watch("solar.shadingIssue")} photoName="solar.shadingIssuePhoto" commentName="solar.shadingIssueComment" /></QuestionWrapper>
                                        </AccordionContent></AccordionItem>
                                    </Accordion>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>

                    <div className="flex flex-col sm:flex-row gap-4 mt-8">
                        <Button type="button" onClick={form.handleSubmit(onSave)} size="lg" className="w-full sm:w-auto" disabled={isSaving || isGeneratingReport}>
                            {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : (inspectionId ? 'Save Progress' : 'Start Inspection')}
                        </Button>
                        {inspectionId && (
                            <Button
                                type="button"
                                onClick={form.handleSubmit(onGenerateReport)}
                                size="lg"
                                className="w-full sm:w-auto"
                                disabled={isSaving || isGeneratingReport}
                            >
                                {isGeneratingReport ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating Report...</> : 'Save & Generate Report'}
                            </Button>
                        )}
                    </div>
                </form>
            </Form>
        </div>
    );
}
