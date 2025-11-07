import { Mastra } from '@mastra/core/mastra';
import { Agent } from '@mastra/core/agent';
import { openai } from '@ai-sdk/openai';
import { createWorkflow, createStep } from '@mastra/core/workflows';
import { z } from 'zod';

const frenchLessonSchema = z.object({
  word: z.string(),
  meaning: z.string(),
  sentence: z.string(),
  translation: z.string()
});
const fetchFrenchWord = createStep({
  id: "fetch-french-word",
  description: "Fetches a random French word with its definition",
  inputSchema: z.object({}),
  outputSchema: z.object({
    word: z.string(),
    meaning: z.string()
  }),
  execute: async () => {
    const response = await fetch(
      "https://random-word-api.herokuapp.com/word?lang=fr"
    );
    const data = await response.json();
    const word = data[0];
    const meaningRes = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/fr/${word}`
    );
    const meaningData = await meaningRes.json();
    let meaning = "Meaning not found.";
    if (Array.isArray(meaningData) && meaningData[0]?.meanings?.[0]?.definitions?.[0]?.definition) {
      meaning = meaningData[0].meanings[0].definitions[0].definition;
    }
    return { word, meaning };
  }
});
const createFrenchSentence = createStep({
  id: "create-french-sentence",
  description: "Creates a sentence with the French word and translates it",
  inputSchema: z.object({
    word: z.string(),
    meaning: z.string()
  }),
  outputSchema: frenchLessonSchema,
  execute: async ({ inputData }) => {
    const { word, meaning } = inputData;
    const templates = [
      `J'aime utiliser le mot "${word}" quand je parle.`,
      `Le mot "${word}" est tr\xE8s utile en fran\xE7ais.`,
      `Aujourd'hui, nous apprenons le mot "${word}".`,
      `Peux-tu \xE9crire une phrase avec "${word}" ?`
    ];
    const sentence = templates[Math.floor(Math.random() * templates.length)];
    const translationUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      sentence
    )}&langpair=fr|en`;
    const translationResponse = await fetch(translationUrl);
    const translationData = await translationResponse.json();
    const translation = translationData?.responseData?.translatedText || "Translation unavailable.";
    return {
      word,
      meaning,
      sentence,
      translation
    };
  }
});
const dailyFrenchWorkflow = createWorkflow({
  id: "daily-french-workflow",
  inputSchema: z.object({}),
  outputSchema: frenchLessonSchema
}).then(fetchFrenchWord).then(createFrenchSentence);

const frenchLearningAgent = new Agent({
  name: "french-learning-agent",
  description: "Helps users learn new French words and phrases daily.",
  instructions: `
You are a friendly French-learning assistant. 
The user can say 'learn' to get a new word and its meaning, sentence and translation, or 'repeat' to review what they learned today.
`,
  model: openai("gpt-4o-mini"),
  workflows: {
    dailyFrench: dailyFrenchWorkflow
  }
});

const mastra = new Mastra({
  agents: {
    frenchLearningAgent
  },
  workflows: {
    dailyFrenchWorkflow
  }
  // You can optionally configure storage, logger, etc here
});
async function start() {
  await mastra.start();
  console.log("\u{1F1EB}\u{1F1F7} Daily French Learning Agent is running...");
}
start().catch((err) => {
  console.error("Failed to start Mastra:", err);
  process.exit(1);
});

export { mastra };
