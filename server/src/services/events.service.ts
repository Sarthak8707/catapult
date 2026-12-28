import { and, eq, sql } from "drizzle-orm";
import { db } from "../db/client"
import { environmentFlagConfig, events, guardrailActions, guardrails, guardrailTriggers } from "../db/schema"

type EventData = {
    projectID: number,
    environments: Record<string, {
        flagKey: string,
       
        success?: number,
        failure?: number,

        latency?: number,

        requests?: number
    }[]>
}

export const reportEventsService = async (eventData: EventData) => {

    // write every event to DB

    //console.log("eventData::", eventData.environments.dev)

    const rows: {

        projectID: number,
        environment: string,
        flagKey: string,
        metric: string,
        value: number

    } [] = []

    for (const [environment, envData] of Object.entries(eventData.environments)) {

        // traversing across environments
        for (const event of envData) {


            const metrics = [
                ["success", event.success],
                ["failure", event.failure],
                ["latency", event.latency],
                ["requests", event.requests],
            ]

            for (const [metric, value] of metrics) {
                if (value !== undefined) {
                    rows.push({
                        projectID: eventData.projectID,
                        environment: environment,
                        flagKey: event.flagKey,
                        metric: String(metric),
                        value: Number(value)
                    })
                }
            }
        }
    }

    console.log("rows:::", rows);

    // sql query

    await db.execute(sql`

        INSERT INTO events (
        flag_environment_id,
        metric,
        value
        )

        SELECT efc.id, incoming.metric, incoming.value 

        FROM (
            VALUES ${sql.join(
        rows.map(row => sql`(
                    ${row.projectID},
                    ${row.environment},
                    ${row.flagKey},
                    ${row.metric},
                    ${row.value}
                )`),
        sql`, `
    )}
        ) AS incoming (
            project_id, environment, flag_key, metric, value
        )

        JOIN flags f 
        ON f.key = incoming.flag_key 
        AND f.project_id = CAST(incoming.project_id AS INT)

        JOIN environment_flag_config efc 
        ON efc.flag_id = f.id 
        AND efc.environment = incoming.environment

        `)

        return



    // automate action 



}
// to check against a given metric and trigger action

export const automateActions = async (flagEnvironmentID: number, guardrailName: string, metric: string,) => {

    // check for threshold

    const totalEvents = await db.select().from(events).where(and(
        eq(events.flagEnvironmentID, flagEnvironmentID),
        eq(events.metric, metric)
    ))

    let failed = 0;

    for (const event of totalEvents) {
        if (event.value == "failed") failed++;
    }

    let per = 0;

    if (totalEvents.length != 0) { per = (failed * 100) / (totalEvents.length); }

    const [g] = await db.select().from(guardrails).where(and(
        eq(guardrails.envFlagConfigID, flagEnvironmentID),
        eq(guardrails.name, guardrailName)
    ))

    const data = await db.select().from(guardrailTriggers).where(and(
        eq(guardrailTriggers.guardrailID, g.id),
        eq(guardrailTriggers.metric, metric)
    ));

    const threshold = data[0].threshold;

    if (per >= threshold) {

        // perform actions 
        const actions = await db.select().from(guardrailActions).where(and(
            eq(guardrailActions.guardrailID, g.id)
        ))

        for (const action of actions) {
            performAction(action.guardrailID, action.type);
        }
    }
}

const performAction = async (guardrailID: number, action: string) => {

    const [fc] = await db.select().from(guardrails).where(eq(guardrails.id, guardrailID));

    if (action === "kill switch") {
        await db.update(environmentFlagConfig).set({ enabled: false }).where(eq(environmentFlagConfig.id, fc.envFlagConfigID));
    }

}
