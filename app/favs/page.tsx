import type { Metadata } from "next";
import { FavsClient } from "@/components/FavsClient";

export const metadata: Metadata = {
  title: "我的宝藏清单 · 出海工具箱 & API/SDK 灵感库",
  description: "收藏过的工具和 API 都在这里,云端同步,换设备也不丢。",
};

export default function FavsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold">我的宝藏清单</h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        点过星标的工具都存在这里,找灵感的时候随时回来翻。
      </p>
      <FavsClient />
    </div>
  );
}
