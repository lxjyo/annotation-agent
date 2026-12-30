export * from "./getSceneObjects.ts";
import { z } from "zod";

// 先定义 Schema
export const SceneSchema = z.object({
  sceneId: z.string().min(1),
});

export const tools = [
  {
    type: "function",
    function: {
      name: "getSceneObjects",
      description: "获取指定场景中的所有真实对象",
      parameters: {
        type: "object",
        properties: {
          sceneId: {
            type: "string",
            description: "场景 ID，例如 scene_001",
          },
        },
        required: ["sceneId"],
      },
    },
  },
];