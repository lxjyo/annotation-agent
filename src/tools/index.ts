export * from "./todo.ts";
import { z } from "zod";

// 先定义 Schema
export const SceneSchema = z.object({
  sceneId: z.string().min(1),
});

export const tools = [
  {
    type: "function",
    function: {
      name: "addTodo",
      description: "添加一个新的待办事项",
      parameters: {
        type: "object",
        properties: {
          title: {
            type: "string",
            description: "待办事项的标题",
          },
          dueDate: {
            type: "string",
            description: "待办事项的截止日期",
          },
        },
        required: ["title"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "getTodos",
      description: "获取待办事项列表",
      parameters: {
        type: "object",
        properties: {
          status: {
            type: "string",
            description: "待办事项的状态，pending 或 completed 或 all",
          },
          keyword: {
            type: "string",
            description: "搜索关键字",
          },
          limit: {
            type: "number",
            description: "返回的待办事项数量限制",
            minimum: 1,
            maximum: 100
          },
        },
        required: ["status"],
      },
    }
  },
  {
    type: "function",
    function: {
      name: "markTodo",
      description: "标记待办事项为已完成",
      parameters: {
        type: "object",
        properties: {
          title: {
            type: "string",
            description: "待办事项的标题",
          },
        },
        required: ["title"],
      },
    }
  }
];