import { z } from "zod";
import { createAgent, toolStrategy } from "langchain";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import "./setup.ts";

const ContactInfo = z.object({
    name: z.string(),
    email: z.string(),
    phone: z.string()
});

const model = new ChatGoogleGenerativeAI({
  model: "gemini-3.5-flash-lite",
  temperature: 0,
});

const agent = createAgent({
    model: model,
    tools: [],
    responseFormat: toolStrategy(ContactInfo)
});

const recordedConversation = `We talked with John Doe. He works over at Example. His number is, let's see, 
five, five, five, one two three, four, five, six seven. Did you get that?
And, his email was john at example.com. He wanted to order 50 boxes of Captain Crunch.`

const result = await agent.invoke({
    "messages": [recordedConversation]
})

console.log(result.structuredResponse);
result.messages.forEach(displayMessage)