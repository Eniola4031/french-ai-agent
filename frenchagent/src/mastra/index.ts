import { Mastra } from "@mastra/core";
import { frenchLearningAgent } from "./agents/frenchLearningAgent.js";
import { dailyFrenchWorkflow } from "./workflows/dailyFrenchWorkflow.js";

// Create a Mastra instance
export const mastra = new Mastra({
  agents: {
    frenchLearningAgent,
  },
  workflows: {
    dailyFrenchWorkflow,
  },
  // Optional: add logger, storage, etc.
});

console.log("🇫🇷 Daily French Learning Agent is ready.");

// If you want to trigger a workflow or agent manually:
async function main() {
  // Example: run the workflow
  const result = await dailyFrenchWorkflow.runs;

  console.log("✅ Daily French workflow executed successfully!",result);
}

main().catch((err) => {
  console.error("❌ Error running French learning workflow:", err);
  process.exit(1);
});