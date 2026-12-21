import { Flag } from "./types";


export class FlagCache {

    private flags = new Map<string, Flag>();
    private something: any

    setSomething(someData: any){
        this.something = someData;
    }

    getSomething(){
        return this.something;
    }

    setFlags(flags: Flag[]){
        for(const flag of flags){
            this.flags.set(flag.key, flag);
        }
    }

    getFlag(key: string): Flag | undefined {
        return this.flags.get(key);
    }

    getAllFlags(){
        return Array.from(this.flags.values());
    }

}

export class TelemetryData {

    private telemetryData = new Map<string, { success: number, failure: number }>();

    update(flagKey: string, response: "success" | "failure"): void {

        // Update success
        
        if(response === "success") {
            const t = this.telemetryData.get(flagKey);

            if(t === undefined){
                this.telemetryData.set(flagKey, {success: 1, failure: 0});
            }

            else{
                this.telemetryData.set(flagKey, {
                    ...t, 
                    success: t.success+1
                })
            }
        }

        // Update failure

        if(response === "failure") {
            const t = this.telemetryData.get(flagKey);

            if(t === undefined){
                this.telemetryData.set(flagKey, {success: 0, failure: 1});
            }

            else{
                this.telemetryData.set(flagKey, {
                    ...t, 
                    failure: t.failure+1
                })
            }
        }

       // console.log("telemetry Data:::", this.telemetryData.get(flagKey));

    }

    getData(flagKey: string){

        return this.telemetryData.get(flagKey);
    }
}