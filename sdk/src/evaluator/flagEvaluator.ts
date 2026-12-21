import { Context, Flag } from "../types";
import { evaluateRollout } from "./rollout/rollout";
import { applyRule } from "./rule/applyRule";
import { matchRule } from "./rule/ruleMatcher";
import { selectVariant } from "./variant/selectVariant";



export function evaluateFlag(flagKey: string, env: string, flag: Flag, context: Context) {

  if (!flag?.environments) return { enabled: false };


  // Check against rules 

  const [selectedEnv] = flag.environments.filter((e) => e.environment == env);

  // If no rules

  if(selectedEnv.rules.length === 0) return selectedEnv.enabled;

  // If rules exist
       
     // But flag is off
  if(selectedEnv.enabled === false) return false;

     // Only when flag is on, then evaluate rules

    // console.log("rules", selectedEnv.rules[0].conditions.conditions);

  for (const rule of selectedEnv.rules || []) {

    if (matchRule(rule, context)) {
      //console.log("matched", rule.conditions.conditions, context)
      //console.log("applyRule", applyRule(rule, flag, context));
      // Rule matched
       return applyRule(rule, flag, context);
       
    }

  }

  console.log("not matched")
  return false;

  // Rule didn't match


  // Apply default behaviour


  // Assuming that default behaviour is rollout with flag.rolloutPercentage
  // and variant with one of flag.variants

  // const passes = evaluateRollout(flagKey, flag, context);

  // if (!passes) return { enabled: false };

  // if (flag.variants?.length) {
  //   const variant = selectVariant(flagKey, flag, context);
  //   return { enabled: true, variant }
  // }

  // return { enabled: true };

}