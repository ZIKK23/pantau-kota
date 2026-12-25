"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Gerak scroll di luar peta cara kerja. Tanpa JS atau saat reduced motion, isi tampil utuh. */
export default function LandingMotion({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(rootRef);

    // Mobil di peta hanya jalan saat petanya terlihat
    gsap.utils.toArray<HTMLElement>(".city-stage", rootRef.current).forEach((stage) => {
      mm.add("all", () => {
        ScrollTrigger.create({ trigger: stage, start: "top bottom", end: "bottom top", toggleClass: "is-live" });
      });
    });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to(".hero-photo", {
        scale: 1.14, yPercent: 7, transformOrigin: "50% 100%", ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
      });

      // Dua baris foto bergeser berlawanan arah
      const wall = { trigger: ".photo-wall", start: "top bottom", end: "bottom top", scrub: 0.6 };
      const shift = () => Math.min(window.innerWidth * 0.75, 640);
      gsap.fromTo(".photo-row-0", { x: () => shift() * 0.35 }, { x: () => -shift(), ease: "none", scrollTrigger: { ...wall, invalidateOnRefresh: true } });
      gsap.fromTo(".photo-row-1", { x: () => -shift() * 0.35 }, { x: shift, ease: "none", scrollTrigger: { ...wall, invalidateOnRefresh: true } });

      // Dashboard tegak, ponsel naik, lalu laporan pindah dari ponsel ke dashboard
      const stage = rootRef.current!.querySelector<HTMLElement>(".sides-stage")!;
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: stage, start: "top 90%", end: "bottom 85%", scrub: 0.6, invalidateOnRefresh: true } })
        .from(".sides-admin", { rotateX: 32, scale: 0.86, transformOrigin: "50% 100%", duration: 0.55 }, 0)
        .from(".sides-phone", { yPercent: 45, rotate: -7, duration: 0.6 }, 0)
        .set(".sides-report", { autoAlpha: 1 }, 0.62)
        .from(".sides-report", { scale: 0, duration: 0.08 }, 0.62)
        .to(".sides-report", { x: () => stage.offsetWidth * 0.3, duration: 0.3 }, 0.7)
        .to(".sides-report", { y: () => -stage.offsetHeight * 0.38, duration: 0.3, ease: "power2.out" }, 0.7);

      gsap.timeline({ scrollTrigger: { trigger: "footer", start: "top 45%" } })
        .from(".footer-pin", { y: -90, autoAlpha: 0, duration: 0.6, ease: "expo.out", stagger: 0.09 })
        .from(".footer-ring", { scale: 0, transformOrigin: "50% 50%", duration: 0.7, ease: "expo.out", stagger: 0.09 }, 0.25);
    });

    return () => mm.revert();
  }, []);

  return <div ref={rootRef} className="relative w-full bg-surface font-sans selection:bg-primary/20">{children}</div>;
}
