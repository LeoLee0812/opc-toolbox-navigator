"use client";

import { Star } from "lucide-react";
import { toggleFav, useFavs } from "@/lib/favs";
import { cn } from "@/lib/utils";

// 收藏星标按钮:卡片与详情页通用;放在 Link 内部时阻止跳转只切收藏
export function FavButton({ id, className }: { id: string; className?: string }) {
  const favs = useFavs();
  const on = favs.includes(id);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFav(id);
      }}
      aria-pressed={on}
      aria-label={on ? "取消收藏" : "收藏到宝藏清单"}
      title={on ? "取消收藏" : "收藏到宝藏清单"}
      className={cn(
        "rounded-md p-1 outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      <Star
        className={
          on
            ? "size-5 fill-amber-400 text-amber-500"
            : "size-5 text-muted-foreground transition-colors hover:text-foreground"
        }
      />
    </button>
  );
}
