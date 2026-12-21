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




main();
