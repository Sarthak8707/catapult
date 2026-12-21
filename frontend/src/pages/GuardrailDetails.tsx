import { Separator } from '@/components/ui/separator'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import React, { useState } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { CodeXml } from 'lucide-react'
import axios from 'axios'


const transform = (word: string): string => {
    if (word == "error rate") return "errorRate";
    if (word == "latency") return "latency";
    if (word == "kill switch") return "killSwitch";

    return ""
}

const GuardrailDetails = ({ environmentName, triggers, actions, guardrailID }: {

    environmentName: string,
    guardrailID: number,

    triggers: {
        metric: string,
        enabled: boolean,
        threshold: any,
        timeWindow: number
    }[],

    actions: {
        type: string,
        enabled: boolean,
        config: any
    }[]
}) => {

    let obj = {};
    let obj2 = {};

    for (const trigger of triggers) {
        obj = { ...obj, [transform(trigger.metric)]: trigger.enabled }
    }

    for (const action of actions) {
        obj2 = { ...obj2, [transform(action.type)]: action.enabled }
    }

    // console.log("trigger enabled values", guardrailID, obj)


    const [newGuardrail, setNewGuardrail] = useState<{

        guardrailID: number,
        updateTriggers: boolean,
        triggerEnabledValues: {
            errorRate?: boolean,
            latency?: boolean
        },

        updateActions: boolean,
        actionEnabledValues: {
            killSwitch?: boolean
        }

    }>({
        guardrailID: guardrailID,
        updateTriggers: true,
        triggerEnabledValues: obj,
        updateActions: false,
        actionEnabledValues: obj2
    })

    // console.log(" newGuardrail", (newGuardrail));

    const handleCheck = (checked: boolean, type: string, name: string) => {

        if (type == "trigger") {
            setNewGuardrail((prev) => ({
                ...prev,
                triggerEnabledValues: {
                    ...prev.triggerEnabledValues,
                    [name]: checked
                }
            }))
        }


    }

    const [saving, setSaving] = useState(false);

    const handleSubmit = async () => {
        setSaving(true);
        const response = await axios.put(`http://localhost:3000/guardrails/${guardrailID}`, {
            "guardrail": newGuardrail
        })
        setSaving(false);
        console.log("response.data", response.data)
    }

    // console.log("newchanged Value", newGuardrail);

    //const 

    return (
        <div className=' border-neutral-800 py-5 bg-neutral-800/40 rounded-sm text-neutral-100 '>
            <div className='flex border-neutral-800 items-center justify-center pl-6 pr-6'>
                <div className=' text-blue-500 rounded-full text-sm   border-blue-500 '> {environmentName == "dev" ? <> <div className='flex items-center gap-2'>  Development  </div>  </> : "Staging"} </div>

                <div className='ml-auto flex gap-3'>
                    <button className='  border border-[#e6f542] text-[#e6f542] flex items-center gap-1 px-4.5 py-1  text-sm transition-colors duration-200 rounded-full cursor-pointer'> <div>Pause</div> </button>
                </div>
            </div>

            

            <div className=' h-100 py-5 px-7 flex border-neutral-800'>

                <div className='w-180 pr-3 border-neutral-800 '>
                    <div>
                        <div className='text-xl font-medium'> Triggers </div>
                        <div className='text-neutral-400 text-sm mt-1'> The set of conditions which a user has to follow to lie in this segment. </div>
                    </div>

                    <div className='border border-neutral-800 bg-neutral-900 text-sm rounded-sm flex flex-col gap-5 h-70 py-3 px-3 mt-5 '>
                        <div className='flex gap-40 pl-17'>
                            <div className='text-neutral-400 '>
                                <div> Metric </div>

                            </div>
                            <div className='text-neutral-400'>
                                Threshold
                            </div>
                            <div className='text-neutral-400'>
                                Time Window
                            </div>
                        </div>

                        <div className=' border-neutral-800 text-neutral-100 flex flex-col gap-2'>
                            <div className='bg-neutral-800/40 rounded-md flex h-15 items-center pl-2 gap-9'>
                                <Checkbox className='size-6 cursor-pointer'
                                    checked={newGuardrail.triggerEnabledValues.errorRate}
                                    onCheckedChange={(checked) => handleCheck(checked === true, "trigger", "errorRate")}
                                />
                                <div className='flex '>
                                    <div className=''> {triggers[0]?.metric} reaches</div>
                                    <div className='ml-25'> {triggers[0]?.threshold}% </div>
                                    <div className='ml-45'> within {triggers[0]?.timeWindow} minutes </div>
                                </div>
                            </div>
                            {/* <div className=" h-[0.5px] w-full bg-border" /> */}
                            {
                                triggers.length >= 2 &&

                                <div className='flex bg-neutral-800/40 rounded-md h-15 items-center pl-2 gap-9'>
                                    <Checkbox className='size-6 cursor-pointer'
                                        checked={newGuardrail.triggerEnabledValues.latency}
                                        onCheckedChange={(checked) => handleCheck(checked === true, "trigger", "latency")}
                                    />
                                    <div className='flex '>
                                        <div className=''> {triggers[1]?.metric} reaches</div>
                                        <div className='ml-25'> {triggers[1]?.threshold || 0}ms </div>
                                        <div className='ml-45'> within {triggers[1]?.timeWindow} minutes </div>
                                    </div>
                                </div>
                            }
                            {/* <div className=" h-[0.5px] w-full bg-border" /> */}
                            {/* <div className='flex bg-neutral-800/40 rounded-md h-15 items-center pl-2 gap-9'>
                                <Checkbox className='size-6 cursor-pointer' />
                                <div className='flex '>
                                    <div className=''> Traffic spikes upto </div>
                                    <div className='ml-18'> 10K requests </div>
                                    <div className='ml-37'> within 10 minutes </div>
                                </div>
                            </div> */}
                        </div>
                    </div>
                </div>

                <div></div>

                <div className='pl-3 w-110 border-neutral-800'>
                    <div className='text-xl font-medium'> Actions </div>
                    <div className='text-neutral-400 text-sm mt-1'> Actions which will be executed. </div>
                    <div className='border text-sm bg-neutral-900 border-neutral-800 rounded-sm flex flex-col h-70 py-3 px-3 mt-5'>
                        <div className='mb-4 mt-1'>
                            <div className='flex items-center h-6 gap-3'> <Switch className="cursor-pointer" checked={newGuardrail.actionEnabledValues.killSwitch} /> <div> {actions[0]?.type} </div> </div>
                            <div className='ml-11 text-xs text-neutral-400 '> Instantly turn off feature flag </div>
                        </div>
                        <Separator className="bg-neutral-800" />
                        {/* <div className='mt-2 mb-6'>
                            <div className='flex items-center h-10 gap-3 '> <Switch className="cursor-pointer" checked={reducingRollout} onCheckedChange={() => setReducingRollout((prev) => !prev)} /> <div> Rollback </div> </div>
                            <div className=''>
                                <Slider
                                    defaultValue={[75]}
                                    max={100}
                                    step={1}
                                    className="mx-auto w-full max-w-xs" disabled={!reducingRollout}
                                />
                            </div>
                            <div className='ml-11 text-xs text-neutral-400 mt-2'> Reduce rollout percentage to selected value </div>
                        </div>
                        <div className="my-2 h-[0.5px] w-full bg-neutral-800" />
                        <div className='mt-3 flex flex-col gap-0'>
                            <div className='flex items-center h-6 gap-3'> <Switch className="cursor-pointer" /> <div> Send Notification </div> </div>
                            <div className='ml-11 text-xs text-neutral-400 '> Update audit trails to notify your team members </div>
                        </div> */}
                    </div>
                </div>
            </div>

            <div className=' h-8 flex'>
                {
                (JSON.stringify(newGuardrail) !== JSON.stringify({
                    guardrailID: guardrailID,
                    updateTriggers: true,
                    triggerEnabledValues: obj,
                    updateActions: false,
                    actionEnabledValues: obj2
                })) && <div className='flex gap-2 ml-auto mr-8'>

                    <button className='rounded-full text-neutral-400 border border-neutral-800 text-sm px-3 py-1 cursor-pointer disabled:cursor-not-allowed' 
                     onClick={handleSubmit} 
                     >Cancel</button>

                    <button className='rounded-full bg-neutral-100 text-neutral-900 text-sm px-3  py-1 cursor-pointer disabled:cursor-not-allowed' 
                     onClick={handleSubmit} 
                     disabled={saving}
                     >Save</button>
                </div>
            }
            </div>


        </div>
    )
}

export default GuardrailDetails