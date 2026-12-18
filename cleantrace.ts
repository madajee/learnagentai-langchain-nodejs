import { Client } from "langsmith";
const client = new Client();

for await (const project of client.listProjects()) {
  console.log("Found project:", project.name, "| ID:", project.id);
  if (project.name.includes("my-agent")) {
    await client.deleteProject({ projectId: project.id });
    console.log("Deleted:", project.name);
  }
}