import { and, eq, inArray, sql } from "drizzle-orm"
import { db } from "../db/client"
import { guardrails, environmentFlagConfig, flags, guardrailTriggers, guardrailActions } from "../db/schema"


type GuardrailType = {
  name: string,
  description?: string,
  flagEnvironmentID: number,
  service?: string,
  triggerMetric: string[],
  errorThreshold: number,
  actionType: string,
  action: string

}

export const getProjectGuardrailsService = async (projectID: number) => {

  const data = await db.select({

    name: guardrails.name,
    description: guardrails.description,
    status: guardrails.status,
    createdAt: guardrails.createdAt,

    environment: environmentFlagConfig.environment,
    flag: flags.name

  })
    .from(flags)
    .innerJoin(environmentFlagConfig,
      eq(environmentFlagConfig.flagID, flags.id)
    )
    .innerJoin(guardrails,
      eq(guardrails.envFlagConfigID, environmentFlagConfig.id)
    )
    .where(eq(flags.projectID, projectID));

  return data;

}


export const getFlagGuardrailsService = async (flagID: number) => {

  const data = await db.select({
    environmentName: environmentFlagConfig.environment,
    environmentID: environmentFlagConfig.id,

    guardrailName: guardrails.name,
    guardrailStatus: guardrails.status,
    guardrailID: guardrails.id,

    triggerMetric: guardrailTriggers.metric,
    triggerEnabled: guardrailTriggers.enabled,
    triggerThreshold: guardrailTriggers.threshold,
    triggerTimeWindow: guardrailTriggers.timeWindow,

    actionType: guardrailActions.type,
    actionEnabled: guardrailActions.enabled,
    actionConfig: guardrailActions.config
  })
    .from(flags)
    .innerJoin(environmentFlagConfig,
      eq(environmentFlagConfig.flagID, flags.id)
    )
    .innerJoin(guardrails,
      eq(guardrails.envFlagConfigID, environmentFlagConfig.id)
    )
    .leftJoin(guardrailTriggers,
      eq(guardrailTriggers.guardrailID, guardrails.id)
    )
    .leftJoin(guardrailActions,
      eq(guardrailActions.guardrailID, guardrails.id)
    )
    .where(eq(flags.id, flagID));

  const environments = new Map<number, any>();

  for (const row of data) {
    // Environment
    if (!environments.has(row.environmentID)) {
      environments.set(row.environmentID, {
        environmentID: row.environmentID,
        environmentName: row.environmentName,
        guardrails: new Map<number, any>(),
      });
    }

    const environment = environments.get(row.environmentID);

    // Guardrail
    if (!environment.guardrails.has(row.guardrailID)) {
      environment.guardrails.set(row.guardrailID, {
        guardrailID: row.guardrailID,
        guardrailName: row.guardrailName,
        guardrailStatus: row.guardrailStatus,
        triggers: [],
        actions: [],
      });
    }

    const guardrail = environment.guardrails.get(row.guardrailID);

    // Trigger
    if (row.triggerMetric !== null) {
      const exists = guardrail.triggers.some(
        (trigger: any) => trigger.metric === row.triggerMetric
      );

      if (!exists) {
        guardrail.triggers.push({
          metric: row.triggerMetric,
          enabled: row.triggerEnabled,
          threshold: row.triggerThreshold,
          timeWindow: row.triggerTimeWindow,
        });
      }
    }

    // Action
    if (row.actionType !== null) {
      const exists = guardrail.actions.some(
        (action: any) => action.type === row.actionType
      );

      if (!exists) {
        guardrail.actions.push({
          type: row.actionType,
          enabled: row.actionEnabled,
          config: row.actionConfig,
        });
      }
    }
  }

  return [...environments.values()].map((environment) => ({
    environmentID: environment.environmentID,
    environmentName: environment.environmentName,
    guardrails: [...environment.guardrails.values()]
  }));

}


export const createGuardrailsService = async (name: string, description: string, flagID: number, environment: string) => {

  const [env] = await db.select().from(environmentFlagConfig).where(
    and(
      eq(environmentFlagConfig.flagID, flagID),
      eq(environmentFlagConfig.environment, environment)
    )
  )

  console.log("envFlagConfigID", env.id);

  const [newGuardrail] = await db.insert(guardrails)
    .values({ name, description, envFlagConfigID: env.id })
    .returning({ id: guardrails.id });

  // triggers

  await db.insert(guardrailTriggers).values([
    {
      guardrailID: newGuardrail.id,
      enabled: false,
      metric: "error rate",
      threshold: 10,
      timeWindow: 30
    },
    {
      guardrailID: newGuardrail.id,
      enabled: false,
      metric: "latency",
      threshold: 10,
      timeWindow: 30
    }
  ])

  return { msg: "done" };


}



export const updateGaurdrailsService = async (guardrail: {

  guardrailID: number,
  updateTriggers: boolean,
  triggerEnabledValues: {
    errorRate: boolean,
    latency: boolean
  },

  updateActions: boolean,
  actionEnabledValues: {
    killSwitch: boolean
  }

}) => {

  if (guardrail.updateTriggers) {

    console.log("updating triggers...")

    console.log(guardrail.triggerEnabledValues)

    await db.update(guardrailTriggers).set({
      enabled:
        sql <boolean> `CASE 
      WHEN ${guardrailTriggers.metric} = 'error rate' THEN ${guardrail.triggerEnabledValues.errorRate}::boolean 
      WHEN ${guardrailTriggers.metric} = 'latency' 
      THEN COALESCE(${guardrail.triggerEnabledValues.latency ?? null}::boolean, ${guardrailTriggers.enabled})
      ELSE ${guardrailTriggers.enabled}::boolean
      END`
    })
      .where(and(
        inArray(guardrailTriggers.metric, ["error rate", "latency"]),
        eq(guardrailTriggers.guardrailID, guardrail.guardrailID)
      ))
  }

  if (guardrail.updateActions) {

    console.log("updating actions...")

    await db.update(guardrailActions).set({
      enabled:
        sql <boolean> `CASE
      WHEN ${guardrailActions.type} = 'kill switch' THEN ${guardrail.actionEnabledValues.killSwitch}:: boolean 
      ELSE ${guardrailActions.enabled}:: boolean 
      END`
    })
      .where(and(
        inArray(guardrailActions.type, ["kill switch"]),
        eq(guardrailActions.guardrailID, guardrail.guardrailID)
      ))
  }

  return { msg: "updated" };

}