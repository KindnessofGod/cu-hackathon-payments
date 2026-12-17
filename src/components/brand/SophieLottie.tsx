"use client";
/* Sophie, animated (Lottie). Free animation from LottieFiles (Lottie Simple License).
   Pauses for people who prefer reduced motion. Decorative. */
import { useEffect, useRef } from "react";

export function SophieLottie({ src = "/sophie/hello.json" }: { src?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let anim: { destroy: () => void; goToAndStop: (f: number, isFrame?: boolean) => void } | undefined;
    let dead = false;
    import("lottie-web/build/player/lottie_light").then(({ default: lottie }) => {
      if (dead || !box.current) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      anim = lottie.loadAnimation({ container: box.current, renderer: "svg", loop: !reduce, autoplay: !reduce, path: src });
      if (reduce) anim.goToAndStop(40, true);
    });
    return () => { dead = true; anim?.destroy(); };
  }, [src]);
  return <div ref={box} className="hx-sophie" aria-hidden="true" />;
}
