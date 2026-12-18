import { createAgent, tool } from "langchain";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { z } from "zod";
import { SqlDatabase } from "@langchain/classic/sql_db";
import { DataSource } from "typeorm";
import "./setup.ts";


const datasource = new DataSource({
    type: "better-sqlite3",
    database: "./Chinook.db", // Replace with the link to your database
});
const db = await SqlDatabase.fromDataSourceParams({
    appDataSource: datasource,
});

console.log("✅ Database connected! Tables found:", db.allTables.map((t) => t.tableName));

const executeSQL = tool(({ query }, runtime) => {
    return runtime.context.db.run(query)
}, {
    name: "execute_sql",
    description: "Execute a SQLite command and return results.",
    schema: z.object({ query: z.string() })
});

const systemPrompt = `You are a careful SQLite analyst.

Rules:
- Think step-by-step.
- When you need data, call the tool \`execute_sql\` with ONE SELECT query.
- Read-only only; no INSERT/UPDATE/DELETE/ALTER/DROP/CREATE/REPLACE/TRUNCATE.
- Limit to 5 rows of output unless the user explicitly asks otherwise.
- If the tool returns 'Error:', revise the SQL and try again.
- Prefer explicit column lists; avoid SELECT *.`;

const contextSchema = z.object({
    //db: z.instanceof(SqlDatabase),
    db: z.custom<SqlDatabase>((val) => val instanceof SqlDatabase),
});

// 2. Initialize the Google Gemini chat model
const model = new ChatGoogleGenerativeAI({
  model: "gemini-3.5-flash-lite",
  temperature: 0,
});

// 3. Create the agent
const agent = createAgent({
  model,
  tools: [executeSQL],
  systemPrompt: "You are a helpful assistant. Use tools when needed.",
  contextSchema,
});

//await agent.drawMermaidPng();
// const drawableGraph = await agent.graph.getGraphAsync();
// console.log(drawableGraph.drawMermaid());



// 4. Run the agent
// async function main() {
//   try {
//     console.log("Starting agent...");
//     const stream = await agent.stream({
//     messages: "Which table has the largest number of entries?"
// }, {
//     streamMode: "values",
//     context: {
//         db,
//     }
// })

//     for await (const step of stream) {
//     const lastMessage = step?.messages?.at(-1)
//    if (lastMessage) {
//         displayMessage(lastMessage);
//       }
// }
//   } catch (error) {
//     console.error("Agent Error:", error);
//   }

// }

async function askAgent(question: string) {
  try {
    console.log(`\nAsking: "${question}"`);
    const stream = await agent.stream(
      {
        messages: question,
      },
      {
        streamMode: "values",
        context: {
          db,
        },
      }
    );

    for await (const step of stream) {
      const lastMessage = step?.messages?.at(-1);
      if (lastMessage) {
        displayMessage(lastMessage);
      }
    }
  } catch (error) {
    console.error(`Agent Error for "${question}":`, error);
  }
}

//  const questions = [
//     "Which table has the largest number of entries?",
//     "Which genre on average has the longest tracks?",
//     "What are all the tables?"
//   ];
async function main() {
  console.log("Starting agent...");

  const questions = [
    "What are all the tables?"
  ];

  for (const question of questions) {
    await askAgent(question);
  }
}

main();

// function displayMessage(message: any) {
//   if (!message) return;

//   const role = message._getType?.() ?? message.role ?? "unknown";
//   console.log(`\n=== ${role.toUpperCase()} ===`);

//   if (typeof message.content === "string" && message.content.length > 0) {
//     console.log(message.content);
//   } else if (Array.isArray(message.content)) {
//     for (const block of message.content) {
//       if (block.type === "text") console.log(block.text);
//     }
//   }

//   if (message.tool_calls?.length) {
//     console.log("Tool Calls:", JSON.stringify(message.tool_calls, null, 2));
//   }
// }