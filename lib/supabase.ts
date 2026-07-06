import type { Tool } from "./types";

// Supabase 只读后端配置。publishable key 本身设计为可公开(等同旧 anon key),
// 数据安全靠数据库侧的 RLS 只读策略保证,前端只能 select 不能写。
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://jrdjrordbwyopocmcada.supabase.co";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_KEY ?? "sb_publishable_pB7a0AWhq1eI5Y3aZViEVQ_BUtUZxsn";

// Tool 的全部字段(表里额外有 ord/created_at 两个内部列,不下发给前端)
const TOOL_COLUMNS =
  "id,part,category,name,cn,what,why,pricing,setup,china_fit,gotchas,alternatives,use_case,tags,official_url";

// 从 Supabase 拉全量工具数据;失败返回 null,调用方降级到构建时打包的 JSON 快照
export async function fetchToolsFromSupabase(): Promise<Tool[] | null> {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/opc_tools?select=${TOOL_COLUMNS}&order=ord.asc.nullslast,id.asc`,
      { headers: { apikey: SUPABASE_KEY } }
    );
    if (!res.ok) return null;
    const rows: unknown = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) return null;
    return rows as Tool[];
  } catch {
    return null;
  }
}
