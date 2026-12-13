import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import axios from 'axios';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@/components/ui/tabs';
import { Pen, Pencil } from 'lucide-react';
import FlagEvaluation from '@/components/FlagEvaluation';
import FlagVariants from '@/components/FlagVariants';
import FlagGuardrails from '../components/FlagGuardrails';
import { toastManager } from '@/components/ui/toast';
import { Separator } from '@/components/ui/separator';
import { HugeiconsIcon } from '@hugeicons/react';
import { BookmarkAdd02Icon, ChartRelationshipIcon, Link01Icon, TrashIcon } from '@hugeicons/core-free-icons';

type VariantsType = {
    variantName: string,
    variantID: number,
    value: {
        param: string,
        val: any
    }
}[]

type RulesType = {

    ruleID: number,
    ruleName: string,
    conditions: {
        operator: string,
        conditions: {
            field: string,
            value: string,
            operator: string
        }[]
    },

    segments: {
        segmentID: number,
        segmentName: string,
        segmentData: {
            operator: string,
            conditions: {
                field: string,
                value: any,
                operator: string
            }[]
        }
    }[],

    rollouts: {
        rolloutID: number,
        percentage: number,
        variantName: string,
        variantID: number,
        value: {
            param: string,
            val: any
        }
    }[]
}


const FlagDetails = () => {
    const { flagID } = useParams();
    const { projectID } = useParams();
    const Id = Number(flagID);

    const [devRules, setDevRules] = useState<RulesType[]>([]);
    const [stagRules, setStagRules] = useState<RulesType[]>([]);

    const [flagInfo, setFlagInfo] = useState<{ name: string, description: string, type: string, variants: VariantsType }>();
    const [devEnabled, setDevEnabled] = useState(false);
    const [stagEnabled, setStagEnabled] = useState(false);
    const [loading, setLoading] = useState(true);
    const [fcID1, setFcID1] = useState("");
    const [fcID2, setFcID2] = useState("");

    const [editing, setEditing] = useState(false);
    const [description, setDescription] = useState("");
    const [saving, setSaving] = useState(false);
    const [segments, setSegments] = useState<{ id: number, name: string }[]>([])

    useEffect(() => {
        const getFlagData = async () => {
            const response = await axios.get(`http://localhost:3000/flags/${flagID}`);

            const res2 = await axios.get(`http://localhost:3000/flags/${flagID}/summary`);
            setFlagInfo(res2.data);

            const res3 = await axios.get(`http://localhost:3000/projects/${projectID}/segments`);
            setSegments(res3.data);
            console.log("ProjectSegments", res3.data);
            const dev = response.data.find((c: any) => c.environment == "dev");
            if (dev) { setDevRules(dev.rules); console.log(dev.rules); }
            else setDevRules([])
            console.log("dev rules", dev.rules)
            const stag = response.data.find((c: any) => c.environment == "stag");
            if (stag) setStagRules(stag.rules);
            else setStagRules([])

            console.log("configID", response.data[0].configID)
            console.log("configID", response.data[1].configID)
            if (response.data.length) setFcID1(response.data[0].configID);
            if (response.data.length) setFcID2(response.data[1].configID)
            if (response.data.length) setDevEnabled(response.data[0].enabled);
            if (response.data.length) setStagEnabled(response.data[1].enabled);
            setLoading(false);
            setDescription(res2.data.description)

        }

        getFlagData();
    }, [])

    const [disabled, setDisabled] = useState(false);

    const handleChange = async (check: boolean, env: string) => {
        setDisabled(true);

        let flagConfigID = fcID1;
        if (env == "stag") flagConfigID = fcID2;

        const data = await axios.put(`http://localhost:3000/flags/${flagID}/`, {
            enabled: check,
            flagConfigID
        })
        setDisabled(false);
        if (env == "dev") setDevEnabled(check);
        else setStagEnabled(check);
        toastManager.add({
            description: "Your changes were successfully saved",
            title: "Flag Updated!"
        })
    }



    const handleSaveDescription = async () => {
        setSaving(true);
        console.log("here")
        try {
            const data = await axios.put(`http://localhost:3000/flags/${flagID}`, {
                description: description
            });
            console.log("done");
            setFlagInfo(prev =>
                prev ? { ...prev, description } : prev
            )

            toastManager.add({
                title: "Description Updated!",
                description: "Your flag description was successfully updated"
            })
        }
        catch (err) {
            console.log("error:", err);
            setDescription(flagInfo?.description ?? "")
        }
        finally {
            setSaving(false);
            setEditing(false);
        }
    };

    return (
        <div className='h-screen overflow-hidden px-10 bg-neutral-900 text-neutral-100 flex'>


            <div className='w-240 shrink-0 h-full overflow-y-auto py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>

                <div className='mb-5'>
                    <div className=' border-neutral-800 ml-0'>
                        {/* */}
                        <div>
                            <div className="border-neutral-800 flex">
                                <div className="text-2xl font-medium">
                                    {flagInfo ? flagInfo?.name : "Flag Name"}
                                </div>

                                <div className="ml-auto mr-5">
                                    {/* <Actions flagID={Id} /> */}
                                </div>
                            </div>

                            {editing ? <div className='mt-2 flex gap-2 text-sm'>
                                <input type="text" value={description} onChange={(e) => { setDescription(e.target.value) }} className='border border-neutral-800 bg-neutral-900 text-neutral-100 w-150 rounded-xs' />
                                <button onClick={handleSaveDescription} className='cursor-pointer text-neutral-100'> {saving ? <>Saving...</> : <>Save</>} </button>
                                {!saving && <button onClick={() => { setEditing(false); setDescription(flagInfo?.description ?? "") }} className='cursor-pointer text-neutral-400' > Cancel </button>}
                            </div> : <div>

                                <div> {flagInfo ?
                                    <div className='flex text-neutral-400 text-sm'> {flagInfo?.description}
                                        <button className='cursor-pointer ml-2 text-neutral-100' onClick={() => { setEditing(true) }}> <div className='border border-neutral-400 p-1 rounded-full'><Pen className='h-3 w-3' /></div> </button>
                                    </div> : "flag description"}  </div>

                            </div>
                            }


                        </div>

                        {/* */}
                    </div>

                </div>

                {/* <Separator className="my-2" />         */}


                {/* Flag Rules */}


                <div className='mt-10 bg-'>
                    <Tabs>
                        <TabsList variant='underline'>
                            <TabsTab value="val-1" className="w-40">Evaluation</TabsTab>
                            <TabsTab value="val-2" className="w-40">Variants</TabsTab>
                            <TabsTab value="val-3" className="w-40">Guardrails</TabsTab>
                        </TabsList>
                        <TabsPanel value="val-1">
                            <div className=''>
                                <FlagEvaluation loading={loading} devEnabled={devEnabled} devRules={devRules} stagRules={stagRules}
                                    stagEnabled={stagEnabled} disabled={disabled} handleChange={handleChange} setDevRules={setDevRules}
                                    variants={flagInfo?.variants} segments={segments} />
                            </div>
                        </TabsPanel>
                        <TabsPanel value="val-2">
                            <div className=''> {flagInfo?.variants && <FlagVariants variants={flagInfo?.variants} flagID={Id} />} </div>
                        </TabsPanel>
                        <TabsPanel value="val-3">
                            <div className=''> <FlagGuardrails flagID={Id} /> </div>
                        </TabsPanel>
                    </Tabs>
                </div>


                <div className="mt-10 h-[0.5px] w-full bg-neutral-800" />

                {/* About Flag */}

                <div className='text-xl mt-8 font-semibold'>About</div>
                <div className='mt-1 text-neutral-400 text-sm'> Details about the flag </div>
                <div className='mt-5 border-neutral-800 bg-neutral-900 text-sm flex'>

                    <div className='flex flex-col border-neutral-800 w-140 pt-5 pb-5 pl-10 gap-3 text-sm'>
                        <div className='flex text-sm'> <div className='text-neutral-500 w-40'>Type</div> Release flag  </div>
                        <div className='flex'> <div className='text-neutral-500 w-40'>Environment</div> Production </div>
                        <div className='flex'> <div className='text-neutral-500 w-40'>Type</div> {flagInfo ? (flagInfo?.type) : (<>type</>)}  </div>
                    </div>

                    <div className='flex flex-col  border-neutral-800 w-140 pt-5 pb-5 pl-10 gap-3 ml-auto'>
                        <div className='flex text-sm'> <div className='text-neutral-500 w-40'>Created </div> 23 June, 2026 </div>
                        <div className='flex'> <div className='text-neutral-500 w-40'>Created by</div> Nick  </div>
                        <div className='flex'> <div className='text-neutral-500 w-40'>Tags</div> Dashboard  </div>
                    </div>

                </div>
            </div>

            {/** this separator shooul be running from topo of screen to bottom and should be of fixed length */}

            <Separator orientation='vertical' className="h-screen shrink-0 bg-neutral-800" />

            <div className=' w-60 shrink-0 h-full '>

                <div className='pt-6 pl-6'>

                    <div className='flex gap-11 text-sm text-neutral-400'>
                        <div className='flex items-center gap-1 cursor-pointer'>
                            <HugeiconsIcon icon={Link01Icon} strokeWidth={2} className="!w-4.5 !h-4.5 shrink-0 text-neutral-400" />
                            
                        </div>

                        <div className='flex items-center gap-1 cursor-pointer'>
                            <HugeiconsIcon icon={BookmarkAdd02Icon} strokeWidth={2} className="!w-4.5 !h-4.5 shrink-0 text-neutral-400" />
                            
                        </div>
                        
                        <div className='flex items-center gap-1 cursor-pointer'>
                            <HugeiconsIcon icon={TrashIcon} strokeWidth={2} className="!w-4.5 !h-4.5 shrink-0 text-neutral-400" />
                            
                        </div>  

                        <div className='flex items-center gap-1 cursor-pointer'>
                            <HugeiconsIcon icon={ChartRelationshipIcon} strokeWidth={2} className="!w-4.5 !h-4.5 shrink-0 text-neutral-400" />
                            
                        </div>                   
                    </div>

                    <Separator className="bg-neutral-800 my-5" />

                    <div className='text-sm flex flex-col gap-7'>
                        <div className='flex flex-col gap-1'>
                            <div className='text-neutral-400'>Key</div>
                            <div className='text-neutral-100'>greetings</div>
                        </div>

                        <div className='flex flex-col gap-1'>
                            <div className='text-neutral-400'>Created By</div>
                            <div className='text-neutral-100'>Nick</div>
                        </div>

                        <div className='flex flex-col gap-1'>
                            <div className='text-neutral-400'>Last Updated</div>
                            <div className='text-neutral-100'>23 June 2026</div>
                        </div>
                    </div>
                </div>

            </div>

        </div>
    )
}

export default FlagDetails