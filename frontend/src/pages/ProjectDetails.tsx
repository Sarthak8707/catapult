import FlagDialog from '@/components/FlagDialog';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { usePreferenceStore } from '@/store/userPreferences';
import axios from 'axios';
import Cookies from 'js-cookie';
import { ArrowRight, ChevronRight, CircleCheckIcon, Dot, EllipsisVertical, Plus, PlusIcon, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import {useShallow} from "zustand/react/shallow"


import { Link, useParams } from 'react-router-dom'


const ProjectDetails = () => {

    const { projectID } = useParams();
    const {globalProjectID, setGlobalProjectID} = usePreferenceStore(useShallow((state) => ({
        globalProjectID: state.globalProjectID,
        setGlobalProjectID: state.setGlobalProjectID
    })));

    const id = Number(projectID);
    setGlobalProjectID(id);
    console.log("globalProjectID::", globalProjectID);

    
    let token = Cookies.get("token")
    if (token == null) token = ""

    const [flags, setFlags] = useState<{
        flagID: number,
        flagName: string,
        type: string,

        envs: {
            environment: string,
            enabled: boolean,
            status: string
        }[]
    }[]>();

    const [activity, setActivity] = useState<{
        message: string
    }[]>([]);

    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value);
    }

    const filteredFlags = flags?.filter((flag) => {
        const query = search.toLowerCase()
        return flag.flagName.toLowerCase().includes(query);
    })

    useEffect(() => {
        const getProjectData = async () => {
            // const response = await axios.get(`http://localhost:3000/projects/${id}/environments`);
            // setEnvironments(response.data);
            const resp = await axios.get(`http://localhost:3000/projects/${id}/flags`);
            const resp2 = await axios.get(`http://localhost:3000/projects/${id}/activity`)
            setFlags(resp.data);
            setActivity(resp2.data);
            setLoading(false);
        }

        getProjectData();
    }, [])



    return (
        <div className='min-h-screen py-5 bg-neutral-900 '>


            <div className='flex mb-5 px-10'>
                <div className=' border-amber-950 ml-0'>
                    <div>
                        <div className='text-2xl font-medium text-neutral-100'> Checkout Service </div>
                        <div className='text-neutral-400' > Themes and Payments flag rollouts </div>
                    </div>
                </div>

            </div>

            <Separator className="my-2 bg-neutral-800" />


            <div className=' mt-10 flex gap-5 px-10 min-h-screen'>

                {/* Flags */}

                <div className=' w-full'>
                    <div className='flex'>
                        <div className='text-xl text-neutral-100 font-medium'> Flags </div>
                        <div className='ml-auto mr-5'>

                            <FlagDialog id={id} token={token} />

                        </div>
                    </div>

                    <div className='mt-3'>
                        <div className="relative">
                            <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                            <input
                                type="text"
                                value={search}
                                onChange={handleSearch}
                                placeholder="Search flag by name, key or description..."
                                className="h-8 w-120 rounded-xs border pl-8 text-sm text-neutral-100 border-neutral-800"
                            />
                        </div>
                    </div>

                    {loading ? (<div className='h-100 flex items-center justify-center text-gray-800'> <div className='flex flex-col items-center gap-3'> <Spinner /> Loading Flags </div> </div>) :
                        (<>
                            <div className='mt-5 bg-white rounded-[6px]'>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Name</TableHead>
                                            <TableHead>Type</TableHead>
                                            <TableHead>Dev</TableHead>
                                            <TableHead>Staging</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {
                                            filteredFlags?.length == 0 ? (
                                                <div className='py-5 text-center'> No matching results </div>
                                            ) : (

                                                filteredFlags?.map((flag) => {
                                                    const dev = flag.envs.find(
                                                        (env) => env.environment === "dev"
                                                    );

                                                    const staging = flag.envs.find(
                                                        (env) => env.environment === "stag"
                                                    );

                                                    return (
                                                        <TableRow key={flag.flagID}>
                                                            <TableCell>
                                                                <Link to={`/projects/${projectID}/flags/${flag.flagID}`}>
                                                                    {flag.flagName}
                                                                </Link>
                                                            </TableCell>

                                                            <TableCell>{flag.type}</TableCell>

                                                            <TableCell>
                                                                <Switch className="cursor-pointer" checked={staging?.enabled} />
                                                            </TableCell>

                                                            <TableCell>
                                                                <Switch className="cursor-pointer" checked={dev?.enabled} />
                                                            </TableCell>
                                                        </TableRow>
                                                    );
                                                }
                                                ))
                                        }
                                    </TableBody>
                                </Table>
                            </div>
                        </>)}

                </div>



            </div>


        </div>

    )
}

export default ProjectDetails