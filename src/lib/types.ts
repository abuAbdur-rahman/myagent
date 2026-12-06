import { z } from "zod";

const providerKindSchema = z.enum([
  "openrouter",
  "agentrouter",
  "deepseek",
  "ollama-cloud",
  "ollama",
  "custom",
]);
export type ProviderKind = z.infer<typeof providerKindSchema>;
export const PROVIDER_KINDS: ProviderKind[] = [...providerKindSchema.options];

const connectionSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(64),
  base_url: z
    .string()
    .url()
    .refine((url) => /^https?:\/\//i.test(url), "Only http(s) URLs are allowed"),
  kind: providerKindSchema,
  default_model: z.string().nullable(),
  key_tested_at: z.number().nullable().optional(),
  created_at: z.number(),
});
export type Connection = z.infer<typeof connectionSchema>;

export const connectionInputSchema = connectionSchema.omit({
  id: true,
  created_at: true,
  key_tested_at: true,
});
export type ConnectionInput = z.infer<typeof connectionInputSchema>;

const roleSchema = z.enum(["system", "user", "assistant"]);
export type Role = z.infer<typeof roleSchema>;

export const toolLogEntrySchema = z.object({
  id: z.string(),
  name: z.string(),
  summary: z.string(),
  status: z.enum(["running", "ok", "err"]),
  preview: z.string().nullable(),
  domains: z.array(z.string()).optional(),
  files: z.array(z.string()).optional(),
});
export type ToolLogEntry = z.infer<typeof toolLogEntrySchema>;

export const declaredArtifactSchema = z.object({
  title: z.string(),
  lang: z.string(),
  code: z.string(),
});
export type DeclaredArtifact = z.infer<typeof declaredArtifactSchema>;

export const todoStatusSchema = z.enum(["pending", "in_progress", "completed", "cancelled"]);
export type TodoStatus = z.infer<typeof todoStatusSchema>;

export const todoSchema = z.object({
  id: z.string(),
  chat_id: z.string(),
  text: z.string(),
  status: todoStatusSchema,
  position: z.number(),
  created_at: z.number(),
  updated_at: z.number(),
});
export type Todo = z.infer<typeof todoSchema>;

const IMAGE_DATA_URL = /^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/;

const imageAttachmentSchema = z.object({
  kind: z.literal("image").default("image"),
  dataUrl: z.string().max(8_000_000).regex(IMAGE_DATA_URL),
});

const docAttachmentSchema = z.object({
  kind: z.literal("doc"),
  name: z.string().min(1).max(200),
  mime: z.string().max(200),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  size: z.number().int().nonnegative().optional(),
  chars: z.number().int().nonnegative().optional(),
});

export type MessageImageAttachment = z.infer<typeof imageAttachmentSchema>;
export type MessageDocAttachment = z.infer<typeof docAttachmentSchema>;
export type MessageAttachment = z.infer<typeof messageAttachmentSchema>;
export type MessageAttachmentInput = z.input<typeof messageAttachmentSchema>;
export const messageAttachmentSchema = z.union([imageAttachmentSchema, docAttachmentSchema]);

const messageSchema = z.object({
  id: z.string(),
  conversation_id: z.string(),
  role: roleSchema,
  content: z.string(),
  reasoning: z.string().nullish(),
  thinking_ms: z.number().nullish(),
  prompt_tokens: z.number().nullish(),
  completion_tokens: z.number().nullish(),
  total_tokens: z.number().nullish(),
  finish_reason: z.string().nullish(),
  tool_log: z.string().nullish(),
  artifacts: z.string().nullish(),
  attachments: z.string().nullish(),
  error: z.string().nullish(),
  model: z.string().nullish(),
  rating: z.number().nullish(),
  duration_ms: z.number().nullish(),
  completed_at: z.number().nullish(),
  parent_id: z.string().nullish(),
  created_at: z.number(),
});
export type Message = z.infer<typeof messageSchema>;

const conversationSchema = z.object({
  id: z.string(),
  title: z.string(),
  connection_id: z.string().nullable(),
  project_id: z.string().nullable(),
  pinned: z.number(),
  compacted: z.number(),
  model: z.string().nullable(),
  summary: z.string().nullable(),
  summary_through: z.number().nullable(),
  system_prompt: z.string().nullable().optional(),
  current_leaf_id: z.string().nullish(),
  temporary: z.number().nullish(),
  created_at: z.number(),
  updated_at: z.number(),
});
export type Conversation = z.infer<typeof conversationSchema>;

const projectSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(80),
  description: z.string().max(2000),
  instructions: z.string().max(8000),
  created_at: z.number(),
  updated_at: z.number(),
});
export type Project = z.infer<typeof projectSchema>;

export const projectInputSchema = projectSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
});
export type ProjectInput = z.infer<typeof projectInputSchema>;

const memoryScopeSchema = z.enum(["global", "project"]);
export type MemoryScope = z.infer<typeof memoryScopeSchema>;

const memoryKindSchema = z.enum(["fact", "preference", "summary", "note"]);
export type MemoryKind = z.infer<typeof memoryKindSchema>;

const memorySchema = z.object({
  id: z.string(),
  scope: memoryScopeSchema,
  project_id: z.string().nullable(),
  kind: memoryKindSchema,
  content: z.string().min(1).max(2000),
  source_conversation_id: z.string().nullable().optional(),
  untrusted: z.boolean().optional(),
  created_at: z.number(),
  updated_at: z.number(),
});
export type Memory = z.infer<typeof memorySchema>;

export const pendingMemorySchema = z.object({
  id: z.string(),
  scope: memoryScopeSchema,
  project_id: z.string().nullable(),
  kind: memoryKindSchema,
  content: z.string().min(1).max(2000),
  conversation_id: z.string().nullable(),
  created_at: z.number(),
  trust: z.enum(["trusted", "untrusted"]).default("trusted"),
});
export type PendingMemory = z.infer<typeof pendingMemorySchema>;
export const memoryInputSchema = memorySchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
});
export type MemoryInput = z.infer<typeof memoryInputSchema>;

export const MEMORY_KINDS: MemoryKind[] = [...memoryKindSchema.options];

const exportedConversationSchema = conversationSchema.extend({
  messages: z.array(messageSchema).default([]),
});

export const exportBundleSchema = z.object({
  version: z.number().optional(),
  exportedAt: z.string().optional(),
  scope: z.enum(["all", "chats", "memory"]).optional(),
  conversations: z.array(exportedConversationSchema).default([]),
  projects: z.array(projectSchema).default([]),
  memories: z.array(memorySchema).default([]),
  memoryFiles: z
    .array(
      z.object({
        scope: z.enum(["global", "project"]),
        project_id: z.string().nullable(),
        markdown: z.string(),
      }),
    )
    .optional(),
  globalMemories: z.array(memorySchema).optional(),
  projectMemories: z
    .array(z.object({ project: projectSchema, memories: z.array(memorySchema) }))
    .optional(),
});
export type ExportBundle = z.infer<typeof exportBundleSchema>;
export type ExportScope = "all" | "chats" | "memory";

export const tagSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Tag cannot be empty")
  .max(32, "Tag too long")
  .regex(/^[a-z0-9-]+$/, "Letters, numbers and dashes only");
export type Tag = z.infer<typeof tagSchema>;

export const fileCommandSchema = z.object({
  name: z
    .string()
    .regex(/^[a-z0-9-]+$/, "Letters, numbers and dashes only"),
  description: z.string().min(1).max(500),
  body: z.string().min(1).max(256 * 1024),
});
export type FileCommand = z.infer<typeof fileCommandSchema>;

export const auditLogSchema = z.object({
  id: z.string(),
  ts: z.number(),
  conversation_id: z.string().nullable(),
  tool: z.string(),
  decision: z.string(),
  detail: z.string().nullable(),
  duration_ms: z.number().int().nullable().optional(),
  exit_code: z.number().int().nullable().optional(),
  source: z.string().nullable().optional(),
});
export type AuditLog = z.infer<typeof auditLogSchema>;

const usageSchema = z.object({
  prompt: z.number(),
  completion: z.number(),
  total: z.number(),
});

const exportMessageSchema = z.object({
  id: z.string(),
  parentId: z.string().nullable(),
  childrenIds: z.array(z.string()),
  role: roleSchema,
  content: z.string(),
  reasoning: z.string().nullable(),
  thinkingMs: z.number().nullable(),
  usage: usageSchema.nullable(),
  finishReason: z.string().nullable(),
  toolLog: z.array(toolLogEntrySchema),
  artifacts: z.array(declaredArtifactSchema),
  error: z.string().nullable().optional(),
  model: z.string().nullable().optional(),
  rating: z.number().nullable().optional(),
  durationMs: z.number().nullable().optional(),
  completedAt: z.number().nullable().optional(),
  createdAt: z.number(),
});

export const chatExportSchema = z
  .object({
    app: z.literal("myagent"),
    format: z.number().int().min(1).max(1),
    exportedAt: z.string(),
    chat: z.object({
      title: z.string(),
      model: z.string().nullable(),
      pinned: z.boolean(),
      projectId: z.string().nullable(),
      summary: z.string().nullable(),
    }),
    messages: z.array(exportMessageSchema).min(1).max(2000),
  })
  .strict();
export type ChatExport = z.infer<typeof chatExportSchema>;

export const memoryDraftSchema = z.object({
  content: z.string().min(1, "Memory cannot be empty").max(2000),
  kind: memoryKindSchema,
});
export type MemoryDraft = z.infer<typeof memoryDraftSchema>;

const screenVerdictSchema = z.object({
  label: z.string(),
  score: z.number(),
  suggest_deny: z.boolean(),
});
export type ScreenVerdict = z.infer<typeof screenVerdictSchema>;

const streamEventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("delta"), text: z.string() }),
  z.object({ type: z.literal("done") }),
  z.object({ type: z.literal("reasoning"), text: z.string() }),
  z.object({ type: z.literal("retract"), chars: z.number() }),
  z.object({
    type: z.literal("usage"),
    prompt_tokens: z.number(),
    completion_tokens: z.number(),
    total_tokens: z.number(),
  }),
  z.object({ type: z.literal("finish"), reason: z.string().nullable() }),
  z.object({ type: z.literal("retrying"), attempt: z.number(), max: z.number() }),
  z.object({ type: z.literal("step"), step: z.number(), max: z.number() }),
  z.object({
    type: z.literal("approval_asked"),
    id: z.string(),
    tool: z.string(),
    command: z.string(),
    cwd: z.string(),
    screen: screenVerdictSchema.nullish(),
    screen_failed: z.boolean(),
  }),
  z.object({
    type: z.literal("question_asked"),
    id: z.string(),
    question: z.string(),
    options: z.array(z.string()),
    allow_custom: z.boolean(),
  }),
  z.object({ type: z.literal("tool_start"), id: z.string(), name: z.string(), summary: z.string() }),
  z.object({ type: z.literal("tool_result"), id: z.string(), ok: z.boolean(), preview: z.string() }),
  z.object({
    type: z.literal("tool_sources"),
    id: z.string(),
    domains: z.array(z.string()),
    files: z.array(z.string()),
  }),
  z.object({ type: z.literal("artifact"), title: z.string(), lang: z.string(), code: z.string() }),
]);

type DirectStreamEvent = z.infer<typeof streamEventSchema>;

export type StreamEvent =
  | DirectStreamEvent
  | { type: "subagent"; parent: string; event: StreamEvent };

export const DEFAULT_BASE_URLS: Record<ProviderKind, string> = {
  openrouter: "https://openrouter.ai/api/v1",
  agentrouter: "https://agentrouter.org/v1",
  deepseek: "https://api.deepseek.com/v1",
  "ollama-cloud": "https://ollama.com/v1",
  ollama: "http://localhost:11434/v1",
  custom: "https://api.openai.com/v1",
};

export const PROVIDER_LABELS: Record<ProviderKind, string> = {
  openrouter: "OpenRouter",
  agentrouter: "Agent Router",
  deepseek: "DeepSeek",
  "ollama-cloud": "Ollama Cloud",
  ollama: "Ollama (local)",
  custom: "Custom",
};

export const KEYLESS_KINDS: ReadonlySet<ProviderKind> = new Set(["ollama"]);
