"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTools } from "@/lib/useTools";
import { searchTools } from "@/lib/search";
import { FilterBar } from "./FilterBar";
import { SearchBar } from "./SearchBar";
import { ToolCard } from "./ToolCard";

// 浏览页:板块/分类/标签三级筛选 + 模糊搜索(支持 ?part= ?cat= ?q= 深链)
export function BrowseClient() {
  const tools = useTools();
  const params = useSearchParams();
  const [part, setPart] = useState<string | null>(params.get("part"));
  const [category, setCategory] = useState<string | null>(params.get("cat"));
  const [tags, setTags] = useState<string[]>([]);
  const [query, setQuery] = useState(params.get("q") ?? "");

  // 已挂载时 URL 变化(如带着筛选点头部「全部工具」)也要同步状态,
  // 否则页面停在旧筛选上,和地址栏对不上
  useEffect(() => {
    setPart(params.get("part"));
    setCategory(params.get("cat"));
    setQuery(params.get("q") ?? "");
  }, [params]);

  const results = useMemo(() => {
    let list = query ? searchTools(tools, query) : tools;
    if (part) list = list.filter((t) => t.part === part);
    if (category) list = list.filter((t) => t.category === category);
    if (tags.length > 0) list = list.filter((t) => tags.every((tag) => t.tags.includes(tag)));
    return list;
  }, [tools, query, part, category, tags]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold">全部工具 & API & SDK</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          共 {tools.length} 条,当前显示 {results.length} 条
        </p>
      </div>
      <SearchBar value={query} onChange={setQuery} />
      <FilterBar
        part={part}
        category={category}
        tags={tags}
        onPart={setPart}
        onCategory={setCategory}
        onTags={setTags}
      />
      {results.length === 0 ? (
        <p className="py-16 text-center text-muted-foreground">
          没有匹配的条目,换个关键词或放宽筛选试试?
        </p>
      ) : (
        // 结果网格不做滚动渐显:筛选是高频操作,动画残留的 opacity:0 会让卡片凭空消失
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((t) => (
            <ToolCard key={t.id} tool={t} />
          ))}
        </div>
      )}
    </div>
  );
}
