import { FlagCache } from "./cache";
import { TelemetryData } from "./telemetry"
import { evaluateFlag } from "./evaluator/flagEvaluator";
import { fetchFlags } from "./fetcher";
import { Context, Flag } from "./types";


export class FlagClient {
    
    private cache = new FlagCache();
    private telemetry = new TelemetryData();
    private baseUrl = "http://localhost:3000";
    private sdkKey: string

    constructor(sdkKey: string) {
        this.sdkKey = sdkKey;
    }

    // Initialize 
    async init() {
        //const data = await fetchFlags(this.baseUrl, this.sdkKey);
        const data = await fetchFlags();
        console.log("data", data.length);
        this.cache.setFlags(data);
    }

    testSomething() {
        let a = this.cache.getFlag("greeting")?.environments || [];
        const b = a.filter((e) => e.environment == "dev");
        const r = b[0].rules;
        return r[1].conditions;



    }

    // Check for enabled
    isEnabled(key: string, env: string): boolean {
        const envs = this.cache.getFlag(key)?.environments;

        const e = envs?.filter((obj) => obj.environment == env);

        if (e) return e[0].enabled

        return false
    }

    // Refresh
    async refresh() {
        // const data = await fetchFlags(this.baseUrl, this.sdkKey);
        // this.cache.setFlags(data.flags);
    }

    // Evaluate flag against context
    evaluate(flagKey: string, context: Context): any {

        const flag = this.cache.getFlag(flagKey);
        if (flag === undefined) throw new Error("flag does not exist!");

        return evaluateFlag(flagKey, "dev", flag, context);
    }


    // Send responses to sdk
    sendResponse(flagKey: string, response: "success" | "failure", environment: string): void {
        
        this.telemetry.update(flagKey, response, environment);
    }


    // Get Success and Failure count
    getHealthStatus(flagKey: string, environment: string): { success: number, failure: number } {
        
        const d = this.telemetry.getData(flagKey, environment);
        
        return d || { success: 0, failure: 0 };

    }


    // Send data to backend server
     async sendTelemetryToServer() {
       
        const data = this.telemetry.getFullTelemetryData();

        const da = Object.fromEntries(
            [...data].map(([e, f]) => [
                e, Object.fromEntries(f)
            ])
        )

        let cleanedData : {
            dev?: { flagKey: string, success?: number, failure?: number }[],
            stag?: { flagKey: string, success?: number, failure?: number }[]
        } = {}

        for(const [key, val] of Object.entries(da)){
            
            let arr: { flagKey: string, success: number, failure: number }[] = [];
            
            for(const [k, v] of Object.entries(val)){
              
                arr.push({flagKey: k, success: v.success, failure: v.failure});
            }

            cleanedData = {...cleanedData, [key]: arr}
            
        }

        console.log("Telemetry data to be sent::", cleanedData);

        const response = await fetch("http://localhost:3000/events", {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ eventData: {
                projectID: 2,
                environments: cleanedData
            } })
        });

        console.log("response", await response.json());

    }



}