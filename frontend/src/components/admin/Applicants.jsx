import React, { useEffect, useState } from 'react'
import Navbar from '../shared/Navbar'
import ApplicantsTable from './ApplicantsTable'
import axios from 'axios';
import { APPLICATION_API_END_POINT } from '@/utils/constant';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setAllApplicants } from '@/redux/applicationSlice';

const Applicants = () => {
    const params = useParams();
    const dispatch = useDispatch();
    const {applicants} = useSelector(store=>store.application);
    const [status, setStatus] = useState("");
    const [skills, setSkills] = useState("");
    const [shortlisted, setShortlisted] = useState("");
    const [qualification, setQualification] = useState("");
    const [minExperience, setMinExperience] = useState("");

    const fetchAllApplicants = async () => {
        try {
            const query = new URLSearchParams();
            if(status) query.append('status', status);
            if(skills) query.append('skills', skills);
            if(shortlisted !== "") query.append('shortlisted', shortlisted);
            if(qualification) query.append('qualification', qualification);
            if(minExperience) query.append('minExperience', minExperience);
            const res = await axios.get(`${APPLICATION_API_END_POINT}/${params.id}/applicants?${query.toString()}`, { withCredentials: true });
            dispatch(setAllApplicants(res.data.job));
        } catch (error) {
            console.log(error);
        }
    }

    useEffect(() => { fetchAllApplicants(); }, [status, skills, shortlisted, qualification, minExperience]);
    return (
        <div>
            <Navbar />
            <div className='max-w-7xl mx-auto'>
                <h1 className='font-bold text-xl my-5'>Applicants {applicants?.applications?.length}</h1>
                <div className='flex flex-wrap gap-3 mb-4'>
                    <select className='border rounded p-2' value={status} onChange={(e)=>setStatus(e.target.value)}>
                        <option value="">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="accepted">Accepted</option>
                        <option value="rejected">Rejected</option>
                    </select>
                    <input className='border rounded p-2 flex-1' placeholder='Filter by skills (comma separated)' value={skills} onChange={(e)=>setSkills(e.target.value)} />
                    <select className='border rounded p-2' value={shortlisted} onChange={(e)=>setShortlisted(e.target.value)}>
                        <option value="">All</option>
                        <option value="true">Shortlisted</option>
                        <option value="false">Not Shortlisted</option>
                    </select>
                    <input className='border rounded p-2 flex-1' placeholder='Qualification' value={qualification} onChange={(e)=>setQualification(e.target.value)} />
                    <input className='border rounded p-2 w-32' type='number' placeholder='Min Exp' value={minExperience} onChange={(e)=>setMinExperience(e.target.value)} />
                </div>
                <ApplicantsTable />
            </div>
        </div>
    )
}

export default Applicants