import { createAgent, tool } from "langchain";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { z } from "zod";

// 1. Define a tool using Zod for input validation
const getWeather = tool(
  async ({ city }) => {
    console.log(`[Tool Called] Checking weather for ${city}...`);
    return `It is 72°F and sunny in ${city}.`;
  },
  {
    name: "get_weather",
    description: "Get the current weather for a given city.",
    schema: z.object({
      city: z.string().describe("The city name, e.g., Raleigh, NC"),
    }),
  }
);

// 2. Initialize the Google Gemini chat model
const model = new ChatGoogleGenerativeAI({
  model: "gemini-3.5-flash-lite",
  temperature: 0,
});

// 3. Create the agent
const agent = createAgent({
  model,
  tools: [getWeather],
  systemPrompt: "You are a helpful assistant. Use tools when needed.",
});

// 4. Run the agent
async function main() {
  try {
    const result = await agent.invoke({
      //messages: [{ role: "user", content: "What's the weather like in Raleigh?" }],
      messages: [{ role: "user", content: "What's the capital of France?" }],
    });

    const lastMessage = result.messages[result.messages.length - 1];
    console.log("\nAgent Response:", lastMessage.text);
  } catch (error) {
    console.error("Agent Error:", error);
  }
}

main();
