"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import { useTools } from "@/lib/useTools";
import { useFavs } from "@/lib/favs";
import { ToolCard } from "./ToolCard";
import { Button } from "@/components/ui/button";

// 我的收藏(宝藏清单):云端同步的收藏工具列表,跨设备可见
export function FavsClient() {
  const tools = useTools();
  const favs = new Set(useFavs());
  const starredTools = tools.filter((t) => favs.has(t.id));

  if (starredTools.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 text-center">
        <Star className="size-10 text-muted-foreground/40" />
        <p className="text-muted-foreground">
          宝藏清单还是空的。在每日发现或工具卡片上点星标,就能存到这里。
        </p>
        <Button render={<Link href="/discover/" />} variant="default" size="sm">
          去每日发现挖宝
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">共收藏 {starredTools.length} 件宝藏</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {starredTools.map((t) => (
          <ToolCard key={t.id} tool={t} />
        ))}
      </div>
    </div>
  );
}
