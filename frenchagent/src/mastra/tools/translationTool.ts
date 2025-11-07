import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';



/**
 * Schema for the daily French lesson
 */
const frenchLessonSchema = z.object({
  word: z.string(),
  meaning: z.string(),
  sentence: z.string(),
  translation: z.string(),
});

/**
 * Step 1: Fetch a random French word
 * Uses the Free Dictionary API for reliable and free data
 */
const fetchFrenchWord = createStep({
  id: 'fetch-french-word',
  description: 'Fetches a random French word with its definition',
  inputSchema: z.object({}),
  outputSchema: z.object({
    word: z.string(),
    meaning: z.string(),
  }),
  execute: async () => {
    // Use Free Dictionary API (reliable, free, no API key needed)
    const response = await fetch('https://random-word-api.herokuapp.com/word?lang=fr');
    const data = (await response.json()) as string[];

    const word = data[0];

    // Get meaning using Free Dictionary API
    const meaningRes = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/fr/${word}`);
    const meaningData = await meaningRes.json();

    let meaning = 'Meaning not found.';
    if (Array.isArray(meaningData) && meaningData[0]?.meanings?.[0]?.definitions?.[0]?.definition) {
      meaning = meaningData[0].meanings[0].definitions[0].definition;
    }

    return { word, meaning };
  },
});

/**
 * Step 2: Create a sentence using the French word and translate it to English
 */
const createFrenchSentence = createStep({
  id: 'create-french-sentence',
  description: 'Creates a simple sentence with the French word and translates it into English',
  inputSchema: z.object({
    word: z.string(),
    meaning: z.string(),
  }),
  outputSchema: frenchLessonSchema,
  execute: async ({ inputData }) => {
    const { word, meaning } = inputData;

    // Simple sentence templates
    const templates = [
      `J'aime utiliser le mot "${word}" quand je parle.`,
      `Le mot "${word}" est très utile en français.`,
      `Aujourd'hui, nous apprenons le mot "${word}".`,
      `Peux-tu écrire une phrase avec "${word}" ?`,
    ];

    const sentence = templates[Math.floor(Math.random() * templates.length)];

    // Translate sentence to English using MyMemory Translation API
    const translationUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      sentence,
    )}&langpair=fr|en`;

    const translationResponse = await fetch(translationUrl);
    const translationData = await translationResponse.json();

    const translation =
      translationData?.responseData?.translatedText || 'Translation unavailable.';

    return {
      word,
      meaning,
      sentence,
      translation,
    };
  },
});

/**
 * Step 3: Create the French Learning Workflow
 */
const frenchLearningWorkflow = createWorkflow({
  id: 'french-learning-workflow',
  inputSchema: z.object({}),
  outputSchema: frenchLessonSchema,
})
  .then(fetchFrenchWord)
  .then(createFrenchSentence);

frenchLearningWorkflow.commit();

export { frenchLearningWorkflow };
