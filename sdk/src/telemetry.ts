
export class TelemetryData {

    
    //  Map<environment, Map<flagKey, {
    //     success: number,
    //     failure: number,
    //     requests: number
    //  }
     
    
    private telemetryData = new Map<string,  { success: number, failure: number }>();

    update(flagKey: string, response: "success" | "failure", environment: string): void {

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

    getFullTelemetryData(){
        return this.telemetryData;
    }
}