import OpenAI from "openai";
import "dotenv/config";

const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: "https://api.deepseek.com",
});
const model = process.env.LLM_MODEL ?? "deepseek-flash";

async function main() {
  // 1. 构造模型输入
  const instructions = `
    你是一名自动驾驶数据标注专家。
    你需要准确理解用户的标注需求。
    输出时需要满足以下要求:
    1. 必须区分出用户提供的信息和实际场景中的物体。
    2. 如果用户没有提供场景数据，不能凭空编造场景中的物体数量。
    3. 需要说明实际标注前还缺少哪些信息。
  `;

  const userInput = `
    我需要标注当前场景中的行人、自行车和汽车。
  `;

  // 2. 调用 LLM
  const response = await client.responses.create({
    model,
    instructions,
    input: userInput,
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
}

main().catch(console.error);