import { createAgent, tool, dynamicSystemPromptMiddleware, type Runtime } from "langchain";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { z } from "zod";
import { SqlDatabase } from "@langchain/classic/sql_db";
import { DataSource } from "typeorm";
import { format } from "node:util";
import "./setup.ts";

const datasource = new DataSource({
    type: "better-sqlite3",
    database: "./Chinook.db", // Replace with the link to your database
});

const db = await SqlDatabase.fromDataSourceParams({
    appDataSource: datasource,
});

console.log("✅ Database connected! Tables found:", db.allTables.map((t) => t.tableName));

const executeSQL = tool(({ query }) => {
    return db.run(query)
}, {
    name: "execute_sql",
    description: "Execute a SQLite command and return results.",
    schema: z.object({ query: z.string() })
})

const RuntimeContext = z.object({
    isEmployee: z.boolean()
});
type RuntimeContext = z.infer<typeof RuntimeContext>;

const SYSTEM = `You are a careful SQLite analyst.

Rules:
- Think step-by-step.
- When you need data, call the tool \`execute_sql\` with ONE SELECT query.
- Read-only only; no INSERT/UPDATE/DELETE/ALTER/DROP/CREATE/REPLACE/TRUNCATE.
- Limit to 5 rows unless the user explicitly asks otherwise.
%s
- If the tool returns 'Error:', revise the SQL and try again.
- Prefer explicit column lists; avoid SELECT *.`

const dynamicSystemPrompt = dynamicSystemPromptMiddleware((_state, runtime: Runtime<RuntimeContext>) => {
    return !runtime.context.isEmployee
        ? format(SYSTEM, "- STRICT ACCESS RULE: Only query these tables: Album, Artist, Genre, Playlist, PlaylistTrack, Track. You are FORBIDDEN from querying Customer, Invoice, InvoiceLine, or Employee. If the user asks for data requiring restricted tables (like purchases or customers), DO NOT call execute_sql—refuse and ask them to request employee access.")
        : format(SYSTEM, "")
})

const model = new ChatGoogleGenerativeAI({
  model: "gemini-3.5-flash-lite",
  temperature: 0,
});

// 3. Create the agent
const agent = createAgent({
  model,
  tools: [executeSQL],
  contextSchema: RuntimeContext,
  middleware: [dynamicSystemPrompt]
});

const stream = await agent.stream({
    messages: "What is the most costly purchase by Frank Harris?",
}, {
    streamMode: "values",
    context: { isEmployee: false }
})

for await (const step of stream) {
    displayMessage(step.messages.at(-1))
}

const stream1 = await agent.stream({
    messages: "What is the most costly purchase by Frank Harris?",
}, {
    streamMode: "values",
    context: { isEmployee: true }
})

for await (const step of stream1) {
    displayMessage(step.messages.at(-1))
}
