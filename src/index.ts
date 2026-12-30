import OpenAI from "openai";
import "dotenv/config";

import { z } from "zod";
import {
  tools,
  executeAddTodo,
  executeGetTodos,
  executeMarkTodo,
} from "./tools/index.ts";

const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: "https://api.deepseek.com",
});
const model = process.env.LLM_MODEL ?? "deepseek-flash";

async function ask(instructions: string, input: string) {
  // 调用 LLM
  const response = await client.responses.create({
    model,
    instructions,
    input,
  });
  // 3. 获取模型输出
  console.log("模型回答：");
  console.log(response.output_text);

  // 4. 查看 Token 使用情况
  console.log("\nToken 使用情况：");
  console.log({
    inputTokens: response.usage?.input_tokens,
    outputTokens: response.usage?.output_tokens,
    totalTokens: response.usage?.total_tokens,
  });
  return response.output_text;
}

type MessageRole = "system" | "user" | "assistant" | "tool";

interface Message {
  role: MessageRole;
  tool_call_id?: string;
  tool_calls?: Object[];
  content: string | null;
}

async function chat(messages: Message[]) {
  // 调用 LLM
  const response = await client.chat.completions.create({
    model,
    messages,
  });
  return response.choices[0].message.content ?? "";
}

async function chatWithTools(messages: Message[]) {
  let result = "";
  let round = 0;
  const maxRounds = 5;
  while (round < maxRounds) {
    round++;
    // 调用 LLM
    const response = await client.chat.completions.create({
      model,
      messages,
      tools,
    });
    const toolCalls = response.choices[0]?.message?.tool_calls ?? [];
    if (toolCalls.length === 0) {
      result = response.choices[0]?.message.content ?? "";
      break;
    }
    console.log("工具调用：", toolCalls);
    messages.push({
      role: "assistant",
      content: null,
      tool_calls: toolCalls,
    });
    for (const toolCall of toolCalls) {
      const { name, arguments: args } = toolCall.function;
      let toolResult;
      try {
        if (name === "addTodo") {
          toolResult = await executeAddTodo(args);
        } else if (name === "getTodos") {
          toolResult = await executeGetTodos(args);
        } else if (name === "markTodo") {
          toolResult = await executeMarkTodo(args);
        } else {
          throw new Error(`未知工具：${name}`);
        }
      } catch (error) {
        console.error(`执行工具 ${name} 时出错：`, error);
        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify({
            error: `执行工具 ${name} 时出错：${error}`,
          }),
        });
      }
      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: JSON.stringify(toolResult),
      });
    }
  }
  if (round >= maxRounds) {
    console.warn("达到最大轮数，停止对话。");
  }

  return result;
}

// let messages: Message[] = [
//   {
//     role: "system",
//     content: "你是一名自动驾驶数据标注专家。",
//   },
// ];
let messages: Message[] = [
  {
    role: "system",
    content: "请用中文回答后续问题",
  },
];
function trimMessages(messages: Message[], maxMessages: number): Message[] {
  if (!Number.isInteger(maxMessages) || maxMessages < 1) {
    throw new Error("maxMessages 必须是大于等于 1 的整数");
  }

  // 保留第一条 System Message
  const systemMessages = messages[0]?.role === "system" ? [messages[0]] : [];

  // 剩余消息
  const history = systemMessages.length > 0 ? messages.slice(1) : messages;

  // 计算还能保留多少条普通消息
  const remainingCount = maxMessages - systemMessages.length;

  // 特殊处理：只允许保留 System Message
  const recentMessages =
    remainingCount > 0 ? history.slice(-remainingCount) : [];

  return [...systemMessages, ...recentMessages];
}

async function sendMessage(content: string) {
  messages.push({
    role: "user",
    content,
  });

  // const answer = await chat(messages);
  const answer = await chatWithTools(messages);

  messages.push({
    role: "assistant",
    content: answer,
  });
  messages = trimMessages(messages, 10);

  return answer;
}

const AnnotationIntentSchema = z.object({
  intent: z.enum(["annotate", "query"]),
  sceneId: z.string().min(1),
  targetCategory: z.array(z.string()),
  action: z.enum(["createBoundingBox", "none"]),
});

interface AnnotationIntent {
  intent: "annotate" | "query";
  sceneId: string;
  targetCategory: string[];
  action: "createBoundingBox" | "none";
}

async function main() {
  // 1. 构造模型输入
  const instructions = `
    你是一名自动驾驶数据标注助手。

    请分析用户的标注需求，并且必须按照 JSON 格式输出。

    输出字段：
    - intent：操作意图，只能是 annotate 或 query
    - sceneId：场景 ID，字符串
    - targetCategory：需要标注的物体类别，字符串数组
    - action：执行动作，只能是 createBoundingBox 或 none

    不要输出 JSON 以外的内容。
    不要编造用户没有提供的 sceneId。
   `;
  const question1 = `
    帮我标注 scene_001 中的所有车辆。
  `;
  const response = await ask(instructions, question1);
  const result = AnnotationIntentSchema.safeParse(JSON.parse(response));

  if (!result.success) {
    console.error("模型输出不符合要求", result.error);
    throw new Error("Invalid model output");
  }
}

// main().catch(console.error);

// console.log(
//   await sendMessage("我正在开发一个自动驾驶标注工具。")
// );

// console.log(
//   await sendMessage("这个工具使用什么技术栈？")
// );

console.log(
  await sendMessage(
    "新增一个1月20号截止的减脂待办事项；1月8号截止的游泳待办事项； 12月31号截止的学英语待办事项",
  ),
);
console.log(
  await sendMessage("标记学英语待办事项为已完成；再查一下TOP1的待办"),
);
