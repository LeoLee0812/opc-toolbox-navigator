"use client";

import { useEffect, useState } from "react";
import { tools as bundled } from "./data";
import { fetchToolsFromSupabase } from "./supabase";
import type { Tool } from "./types";

// 模块级缓存:整个会话只请求一次 Supabase,各页面组件共享结果
let cache: Tool[] | null = null;
let pending: Promise<Tool[] | null> | null = null;

// 前后端分离的数据入口:先用构建时打包的快照秒出内容,
// 挂载后从 Supabase 拉最新数据热替换;后端挂了就静默停留在快照上。
export function useTools(): Tool[] {
  const [tools, setTools] = useState<Tool[]>(cache ?? bundled);

  useEffect(() => {
    if (cache) return;
    pending ??= fetchToolsFromSupabase();
    let alive = true;
    pending.then((live) => {
      if (!live) return;
      cache = live;
      if (alive) setTools(live);
    });
    return () => {
      alive = false;
    };
  }, []);

  return tools;
}
