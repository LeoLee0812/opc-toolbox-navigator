"use client";

import { useEffect, useSyncExternalStore } from "react";
import { SUPABASE_URL, SUPABASE_KEY } from "./supabase";

// 收藏云端同步:直连 Supabase PostgREST(opc_tool_favs 表,RLS 匿名读写),云端为准。
// localStorage 沿用旧版纯前端收藏的 "starred" 键做缓存/离线降级,
// 历史本地收藏首次访问自动迁移上云(打 starred_migrated 标记,只迁一次)。
const TABLE = "opc_tool_favs";
const CACHE_KEY = "starred";
const MIGRATED_KEY = "starred_migrated";

let favs = new Set<string>();
let snapshot: string[] = [];
let started = false;
const listeners = new Set<() => void>();
const EMPTY: string[] = [];

function emit() {
  snapshot = [...favs];
  listeners.forEach((l) => l());
}

function saveCache() {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify([...favs]));
  } catch {}
}

// 启动:先读本地缓存立即可用,再和云端对齐
function start() {
  if (started) return;
  started = true;
  try {
    favs = new Set<string>(JSON.parse(localStorage.getItem(CACHE_KEY) ?? "[]"));
    emit();
  } catch {}
  void sync();
}

async function sync() {
  try {
    // 旧收藏还没上过云:先整批推上去,成功后才拉云端,避免覆盖丢数据
    if (!localStorage.getItem(MIGRATED_KEY) && favs.size > 0) {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/${TABLE}`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          "Content-Type": "application/json",
          Prefer: "resolution=ignore-duplicates",
        },
        body: JSON.stringify([...favs].map((key) => ({ key }))),
      });
      if (!res.ok) return;
    }
    localStorage.setItem(MIGRATED_KEY, "1");

    const res = await fetch(`${SUPABASE_URL}/rest/v1/${TABLE}?select=key`, {
      headers: { apikey: SUPABASE_KEY },
    });
    if (!res.ok) return;
    const rows: { key: string }[] = await res.json();
    favs = new Set(rows.map((r) => r.key));
    saveCache();
    emit();
  } catch {}
}

// 乐观更新:本地先生效,云端写失败不回滚,下次同步自然校正
export function toggleFav(id: string) {
  const adding = !favs.has(id);
  if (adding) favs.add(id);
  else favs.delete(id);
  saveCache();
  emit();
  if (adding) {
    void fetch(`${SUPABASE_URL}/rest/v1/${TABLE}`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        "Content-Type": "application/json",
        Prefer: "resolution=ignore-duplicates",
      },
      body: JSON.stringify({ key: id }),
    }).catch(() => {});
  } else {
    void fetch(`${SUPABASE_URL}/rest/v1/${TABLE}?key=eq.${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { apikey: SUPABASE_KEY },
    }).catch(() => {});
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

// 订阅收藏 id 列表;任意组件调用,全站状态实时同步
export function useFavs(): string[] {
  useEffect(start, []);
  return useSyncExternalStore(subscribe, () => snapshot, () => EMPTY);
}
