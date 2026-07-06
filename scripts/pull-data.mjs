// 构建前同步:从 Supabase(数据源)拉全量工具数据,覆写 data/toolbox.json。
// 仓库里的 JSON 只是构建快照 + 后端不可用时的前端降级备份。
// 用法:node scripts/pull-data.mjs
import { writeFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://jrdjrordbwyopocmcada.supabase.co";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_KEY ?? "sb_publishable_pB7a0AWhq1eI5Y3aZViEVQ_BUtUZxsn";
const COLUMNS =
  "id,part,category,name,cn,what,why,pricing,setup,china_fit,gotchas,alternatives,use_case,tags,official_url";

const res = await fetch(
  `${URL}/rest/v1/opc_tools?select=${COLUMNS}&order=ord.asc.nullslast,id.asc`,
  { headers: { apikey: KEY } }
);
if (!res.ok) {
  console.error(`Supabase 请求失败:HTTP ${res.status},保留现有 toolbox.json 不动`);
  process.exit(1);
}
const rows = await res.json();
if (!Array.isArray(rows) || rows.length === 0) {
  console.error("Supabase 返回空数据,保留现有 toolbox.json 不动");
  process.exit(1);
}

const file = join(root, "data", "toolbox.json");
const before = JSON.parse(readFileSync(file, "utf8")).length;
writeFileSync(file, JSON.stringify(rows, null, 2) + "\n");
console.log(`已从 Supabase 同步 ${rows.length} 条(原快照 ${before} 条)→ data/toolbox.json`);
