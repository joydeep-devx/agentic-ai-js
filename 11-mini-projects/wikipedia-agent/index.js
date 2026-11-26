import "dotenv/config";
import { ChatGoogle } from "@langchain/google";
import { createAgent } from "langchain";
import { WikipediaQueryRun } from "@langchain/community/tools/wikipedia_query_run";
import { HumanMessage } from "@langchain/core/messages";

// create the model
const model = new ChatGoogle({
  model: "gemini-3.5-flash-lite",
});

// wikipedia tool instance
const wikipedia = new WikipediaQueryRun({
  topKResults: 2,
  maxDocContentLength: 1000,
});

// create the agent
const agent = createAgent({
  model,
  tools: [wikipedia],
  systemPrompt:
    "You are a helpful assistant. Use Wikipedia when you need to look up factual information.",
});

// create messages array
const humanMsg = new HumanMessage("Who is Alan Turing");
const messages = [humanMsg];

// invoke the agent
const result = await agent.invoke({ messages });
console.log(result.messages.at(-1)?.content);

