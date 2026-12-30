import { and, eq, inArray, sql } from "drizzle-orm";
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

    }[] = []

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



// do guardrail check

export const evaluateGuardrails = async () => {

    // STEP 1: Fetch active triggers

    const triggers = await db
        .select({
            envFlagConfigID: guardrails.envFlagConfigID,
            threshold: guardrailTriggers.threshold,
        })
        .from(guardrails)
        .innerJoin(
            guardrailTriggers,
            eq(guardrailTriggers.guardrailID, guardrails.id)
        )
        .where(
            and(
                eq(guardrails.status, "active"),
                eq(guardrailTriggers.enabled, true),
                eq(guardrailTriggers.metric, "error rate")
            )
        );

    if (triggers.length === 0) return;


    // STEP 2: Fetch aggregated event statistics

    const envIDs = [
        ...new Set(triggers.map(t => t.envFlagConfigID))
    ];

    const eventStats = await db
        .select({
            flagEnvironmentID: events.flagEnvironmentID,

            failures: sql<number>`
        COALESCE(
          SUM(${events.value}::numeric)
          FILTER (WHERE ${events.metric} = 'failure'),
          0
        )
      `,

            totalRequests: sql<number>`
        COALESCE(
          SUM(${events.value}::numeric)
          FILTER (WHERE ${events.metric} IN ('success', 'failure')),
          0
        )
      `,
        })
        .from(events)
        .where(inArray(events.flagEnvironmentID, envIDs))
        .groupBy(events.flagEnvironmentID);


    // STEP 3: Identify configurations to disable

    const triggeredFlagIDs: number[] = [];

    for (const trigger of triggers) {

        const stats = eventStats.find(
            e => e.flagEnvironmentID === trigger.envFlagConfigID
        );

        if (!stats || Number(stats.totalRequests) === 0) {
            continue;
        }

        const failureRate =
            (Number(stats.failures) / Number(stats.totalRequests)) * 100;

        if (failureRate > trigger.threshold) {
            triggeredFlagIDs.push(trigger.envFlagConfigID);
        }
    }


    // STEP 4: Disable configurations

    const uniqueIDs = [...new Set(triggeredFlagIDs)];

    if (uniqueIDs.length > 0) {
        await db
            .update(environmentFlagConfig)
            .set({
                enabled: false,
                updatedAt: new Date(),
            })
            .where(
                inArray(environmentFlagConfig.id, uniqueIDs)
            );
    }

    return uniqueIDs;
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
