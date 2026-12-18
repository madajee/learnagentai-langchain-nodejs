deno eval --env-file=.env '
import { Client } from "langsmith";
const client = new Client();
await client.deleteProject({ projectName: "lc-essentials" });
console.log("Deleted lc-essentials traces!");
'

deno run --allow-env --allow-net --allow-read --allow-sys=homedir --env-file=.env cleantrace.ts


GOOGLE_API_KEY=

# Enable LangSmith Tracing
LANGSMITH_TRACING=true
LANGSMITH_API_KEY=""
LANGSMITH_AGENT_ID=test-agent-1
LANGSMITH_AGENT_ENVIRONMENT=local