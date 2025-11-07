import { Agent } from "@mastra/core/agent";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { dailyFrenchWorkflow } from "../workflows/dailyFrenchWorkflow.js"; // ensure .js or .ts path matches build

/**
 * Agent: French Learning Assistant
 * Purpose: Guides users through daily French word lessons.
 */
export const frenchLearningAgent = new Agent({
  name: "french-learning-agent",
  description: "Helps users learn new French words and phrases daily.",
  instructions: `
You are a friendly French-learning assistant. 
The user can say 'learn' to get a new word and its meaning, sentence and translation, or 'repeat' to review what they learned today.
`,
model: openai("gpt-4o-mini"),
workflows: {
    dailyFrench: dailyFrenchWorkflow,
  },
});
