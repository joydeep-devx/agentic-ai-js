import "dotenv/config";
import { ChatGoogle } from "@langchain/google";
import { z } from "zod";
import { HumanMessage, ToolMessage } from "@langchain/core/messages";
import { tool } from "@langchain/core/tools";

// Create the model
const model = new ChatGoogle({
  model: "gemini-3.5-flash-lite",
});

// Create the tools
const add = tool(({ a, b }) => a + b, {
  name: "additionn_tool",
  description: "Add two numbers",
  schema: z.object({
    a: z.number().describe("First Number"),
    b: z.number().describe("Second Number"),
  }),
});

const multiply = tool(({ a, b }) => a * b, {
  name: "muliplication_tool",
  description: "Multiply two numbers",
  schema: z.object({
    a: z.number().describe("First Number"),
    b: z.number().describe("Second Number"),
  }),
});

// Bind the tools with the model
const tools = [add, multiply];
const modelWithTools = model.bindTools(tools);

// create the messages array
const humanMsg = new HumanMessage("Muliply 17 with 445");
const messages = [humanMsg];

// Invoke the model
const aiResponse = await modelWithTools.invoke(messages);
messages.push(aiResponse);

// Call the appropriate tools
for (let toolCall of aiResponse.tool_calls ?? []) {
  const selectedTool = tools.find((t) => t.name === toolCall.name);
  // Execute the tool
  const result = await selectedTool.invoke(toolCall.args);
  messages.push(
    new ToolMessage({
      content: String(result),
      tool_call_id: toolCall.id,
    }),
  );
}

// again send the messages to the model
const finalResult = await modelWithTools.invoke(messages);
messages.push(finalResult);
console.log(finalResult.content);

