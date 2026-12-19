import { createAgent, tool } from "langchain";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage } from "langchain";
import { z } from "zod";
import "./setup.ts";

const model = new ChatGoogleGenerativeAI({
  model: "gemini-3.5-flash-lite",
  temperature: 0,
});

// const agent = await createAgent({
//     model: model,
//     systemPrompt: "You are a full-stack comedian",
// });

// async function main() {
//   console.log("Starting agent...");
//   const humanMessage = new HumanMessage("Hello, how are you?");
//   const result = await agent.invoke({ messages: [humanMessage] });
//   for (const message of result.messages) {
//     displayMessage(message)
//  } 
// }

const checkHaikuLines = tool(({ text }) => {
    const lines = text.split("\n").map(line => line.trim()).filter(Boolean);
    console.log(`checking haiku, it has ${lines.length} lines:\n ${text}`);
    if (lines.length !== 3) {
        return `Incorrect! This haiku has ${lines.length} lines. A haiku must have exactly 3 lines.`;
    }
    return "Correct, This haiku has 3 lines.";
}, {
    name: "check_haiku_lines",
    description: "Checks if the given haiku text has exactly 3 lines.",
    schema: z.object({
        text: z.string().describe("The haiku text to check"),
    }),
});

const agent = createAgent({
    model: model,
    tools: [checkHaikuLines],
    systemPrompt: "You are a sports poet who only writes Haiku. You always check your work."
})

const result = await agent.invoke({
    messages: "Please write me a poem"
})

async function main() {
  console.log("Starting agent...");
  const result = await agent.invoke({
    messages: "Please write me a poem"
 })
  for (const message of result.messages) {
    displayMessage(message)
 }
 console.log(result.messages.at(-1).usage_metadata);
 console.log(result.messages.at(-1).response_metadata);
}
main();