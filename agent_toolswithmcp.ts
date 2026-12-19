import { createAgent, tool } from "langchain";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { MultiServerMCPClient } from "@langchain/mcp-adapters";
import "./setup.ts";

const mcpClient = new MultiServerMCPClient({
    mcpServers: {
        time: {
            transport: "stdio",
            command: "npx",
            args: ["-y", "@theo.foobar/mcp-time@0.4.0"],
        }
    },
});
const mcpTools = await mcpClient.getTools();
console.log(`Loaded ${mcpTools.length} MCP tools:`, mcpTools.map(t => t.name));

const model = new ChatGoogleGenerativeAI({
  model: "gemini-3.5-flash-lite",
  temperature: 0,
});

const agentWithMCP = createAgent({
    model: model,
    tools: mcpTools,
    systemPrompt: "You are a helpful assistant"
});

try {
    const result = await agentWithMCP.invoke({
        messages: "What's the current time in San Francisco right now?"
    })

    for (const message of result.messages) {
        displayMessage(message)
    }
} finally {
    await mcpClient.close();
}