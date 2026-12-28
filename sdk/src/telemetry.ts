
export class TelemetryData {


    //  Map<environment, Map<flagKey, {
    //     success: number,
    //     failure: number,
    //     requests: number
    //  }


    private telemetryData = new Map<string, Map<string, { success: number, failure: number }>>();

    update(flagKey: string, response: "success" | "failure", environment: string): void {

        let env = this.telemetryData.get(environment);


        // Creating environment for the first time

        if(env === undefined){

            this.telemetryData.set(environment, new Map<string, {success: number, failure: number}>());
            env = this.telemetryData.get(environment);
        }

        

        // Environment already exists

        if (env !== undefined) {
            // Update success

            if (response === "success") {
                const t = env.get(flagKey);

                if (t === undefined) {
                    env.set(flagKey, { success: 1, failure: 0 });
                }

                else {
                    env.set(flagKey, {
                        ...t,
                        success: t.success + 1
                    })
                }
            }

            // Update failure

            if (response === "failure") {
                const t = env.get(flagKey);

                if (t === undefined) {
                    env.set(flagKey, { success: 0, failure: 1 });
                }

                else {
                    env.set(flagKey, {
                        ...t,
                        failure: t.failure + 1
                    })
                }
            }
        }

        


        // console.log("telemetry Data:::", this.telemetryData.get(flagKey));

    }

    getData(flagKey: string, environment: string) {

        return this.telemetryData.get(environment)?.get(flagKey);
        
    }

    getFullTelemetryData() {
        return this.telemetryData;
    }
}