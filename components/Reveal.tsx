"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// 滚动触发的渐显容器:子元素加 data-reveal 属性即可参与动画(克制:只做透明度+位移)。
// 只适合内容固定的静态区块;列表会增删的场景不要用,残留的 opacity:0 会让新内容不可见。
export function Reveal({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // 只选自己容器内的元素;全局选择会误伤页面上其他 Reveal 实例的子项
      const items = gsap.utils.toArray<HTMLElement>("[data-reveal]", ref.current);
      if (!items.length) return;
      // 先隐藏再注册触发器,避免注册后、隐藏前的间隙里闪现
      gsap.set(items, { opacity: 0 });
      ScrollTrigger.batch(items, {
        start: "top 88%",
        once: true,
        onEnter: (batch) =>
          gsap.fromTo(
            batch,
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, ease: "power2.out" }
          ),
      });
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
