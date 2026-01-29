import React from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import CivilInspectionForm from './civilsectionDetailsins';
import PlumbingInspectionForm from './PlumbingSection';
import ElectricalInspectionForm from './ElectricalInspectionForm.JSX';
// import ElectricalInspectionForm from './ElectricalInspectionForm';


const Inspectionlinkselection = () => {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const part = searchParams.get('part'); // Get 'part' from query string

    switch (part) {
        case 'civil':
            return <CivilInspectionForm />;
        case 'plumbing':
            return <PlumbingInspectionForm />;
        case 'electrical':
            return <ElectricalInspectionForm />;
        default:
            return <div>Invalid inspection part</div>;
    }
};

export default Inspectionlinkselection;