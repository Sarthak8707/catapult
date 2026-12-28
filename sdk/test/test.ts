import { FlagClient } from "../src/client";

const client = new FlagClient("YOUR_SDK_KEY");

async function main() {


   console.log(`Loading data, please wait...`);

   try {
      await client.init();

      //console.log(client.testSomething()) ;

      const att = { age: 25, plan: "platinum", device: "android", something: "good"};

      {
         console.log("test results:", client.evaluate("flag-4", { userId: 414, attributes: att }));
      }

      //console.log("data:::::", client.isEnabled("greeting", "dev"));
   }
   catch (err) {
      console.log("Error Occurred", err);
   }

}


function telemetryTest () {

   console.log("Sending responses, wait...")
   for(let i=0; i<30000; i++) client.sendResponse("greeting", "success", "dev");

   for(let i=0; i<30000; i++) client.sendResponse("f3", "success", "dev");
   for(let i=0; i<20000; i++) client.sendResponse("f3", "success", "stag");

   for(let i=0; i<800; i++) client.sendResponse("greeting", "failure", "dev");
   console.log("Sent all responses, all OK");

   console.log("Health is::", client.getHealthStatus("greeting", "dev"));
   client.sendTelemetryToServer();
}

//main();
telemetryTest();