import Fuse from "fuse.js";
import type { Tool } from "./types";

// 纯前端模糊搜索:覆盖名称、中文标签、简介、用途与标签。
// 数据源可能在运行时被 Supabase 的最新数据热替换,所以 Fuse 索引按数组实例缓存。
let cachedList: Tool[] | null = null;
let cachedFuse: Fuse<Tool> | null = null;

function fuseFor(list: Tool[]): Fuse<Tool> {
  if (cachedList !== list || !cachedFuse) {
    cachedFuse = new Fuse(list, {
      keys: [
        { name: "name", weight: 3 },
        { name: "cn", weight: 2 },
        { name: "id", weight: 2 },
        { name: "what", weight: 1.5 },
        { name: "why", weight: 1 },
        { name: "use_case", weight: 1 },
        { name: "tags", weight: 1 },
      ],
      threshold: 0.35,
      ignoreLocation: true,
    });
    cachedList = list;
  }
  return cachedFuse;
}

export function searchTools(list: Tool[], query: string): Tool[] {
  const q = query.trim();
  if (!q) return list;
  return fuseFor(list).search(q).map((r) => r.item);
}
