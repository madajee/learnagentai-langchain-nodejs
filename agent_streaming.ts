import { createAgent, tool } from "langchain";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import "./setup.ts";
import { HumanMessage } from "langchain";

const model = new ChatGoogleGenerativeAI({
  model: "gemini-3.5-flash-lite",
  temperature: 0,
});

const agent = await createAgent({
    model: model,
    systemPrompt: "You are a full-stack comedian",
});

async function main() {
  console.log("Starting agent with No Streaming...");
  const humanMessage = new HumanMessage("Tell me a joke");
  const result = await agent.invoke({ messages: [humanMessage] });
  console.log(result.messages.at(-1).content);

  console.log("Starting agent with Streaming with StreamMode of values...");
  const streamvalues = await agent.stream({
    messages: [humanMessage],
}, {
    streamMode: "values",
})

for await (const step of streamvalues) {
    console.log(step.messages.at(-1).content)
}

console.log("Starting agent with Streaming with StreamMode of messages...");

const streammessages = await agent.stream({
    messages: [new HumanMessage("Tell me a joke")],
}, {
    streamMode: "messages",
})

for await (const [message, metadata] of streammessages) {
    console.log(`[${metadata.langgraph_node}]: ${message.content}`)
}

}

main();