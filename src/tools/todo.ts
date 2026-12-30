import { z } from "zod";

let id = 1;

type Todo = {
  id: string;
  title: string;
  dueDate: string | null;
  status: "pending" | "completed";
};
const todos: Array<Todo> = [];

const AddTodoSchema = z.object({
  title: z.string().min(1),
  dueDate: z.string().optional(),
});

const GetTodoSchema = z.object({
  status: z.enum(["pending", "completed", 'all']),
  keyword: z.string().optional(),
  limit: z.number().min(1).max(100).optional()
});

const MarkTodoSchema = z.object({
  title: z.string().min(1)
});

type GetTodoInput = z.infer<typeof GetTodoSchema>;

type AddTodoInput = z.infer<typeof AddTodoSchema>;

type MarkTodoInput = z.infer<typeof MarkTodoSchema>;


async function addTodo(input: AddTodoInput) {
  console.log("正在创建待办：", input);
  const newTodo: Todo = {
    id: `todo_${id++}`,
    title: input.title,
    dueDate: input.dueDate ?? null,
    status: "pending",
  };
  todos.push(newTodo);
  return newTodo;
}

async function getTodos(input: GetTodoInput) {
  console.log("正在获取待办：", input);
  let filteredTodos = todos;
  if (input.status !== "all") {
    filteredTodos = filteredTodos.filter(todo => todo.status === input.status);
  }
  if (input.keyword) {
    filteredTodos = filteredTodos.filter(todo => todo.title.includes(input.keyword!));
  }
  if (input.limit) {
    filteredTodos = filteredTodos.slice(0, input.limit);
  }
  return filteredTodos;
}

async function markTodo(input: MarkTodoInput) {
  console.log("正在标记待办：", input);
  const todo = todos.find(todo => todo.title === input.title);
  if (!todo) {
    throw new Error("Todo not found");
  }
  todo.status = "completed";
  return todo;
}

export async function executeAddTodo(args: string) {
  const parsedArgs = AddTodoSchema.safeParse(JSON.parse(args));
  if (!parsedArgs.success) {
    throw new Error("Invalid arguments");
  }
  // 验证成功
  return await addTodo(parsedArgs.data);
}

export async function executeGetTodos(args: string) {
  const parsedArgs = GetTodoSchema.safeParse(JSON.parse(args));
  if (!parsedArgs.success) {
    throw new Error("Invalid arguments");
  }
  // 验证成功
  return await getTodos(parsedArgs.data);
}

export async function executeMarkTodo(args: string) {
  const parsedArgs = MarkTodoSchema.safeParse(JSON.parse(args));
  if (!parsedArgs.success) {
    throw new Error("Invalid arguments");
  }
  // 验证成功
  return await markTodo(parsedArgs.data);
}