
const sceneObjects = [
  { id: "scene_001", category: "car" },
  { id: "scene_002", category: "pedestrian" },
  { id: "scene_003", category: "car" },
];
export async function getSceneObjects(sceneId: string) {
  console.log("正在查询场景：", sceneId);
  return sceneObjects.filter(obj => obj.id === sceneId);
}
