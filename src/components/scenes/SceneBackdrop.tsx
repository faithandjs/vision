"use client";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, type ComponentType } from "react";
import { useTheme } from "@/context/ThemeProvider";
import { getScene, type SceneId } from "@/lib/palettes";
import type { SceneProps } from "./parts";

// Each scene's artwork is its own chunk, fetched only when that theme is on.
const ART: Record<SceneId, ComponentType<SceneProps>> = {
  flowers: dynamic(() => import("./Flowers"), { ssr: false }),
  desert: dynamic(() => import("./Desert"), { ssr: false }),
  jungle: dynamic(() => import("./Jungle"), { ssr: false }),
  party: dynamic(() => import("./Party"), { ssr: false }),
  club: dynamic(() => import("./Club"), { ssr: false }),
  gym: dynamic(() => import("./Gym"), { ssr: false }),
  ocean: dynamic(() => import("./Ocean"), { ssr: false }),
  arcade: dynamic(() => import("./Arcade"), { ssr: false }),
};

const BURST_SHAPE: Partial<Record<SceneId, string>> = { flowers: "80% 10%", jungle: "100% 0", gym: "1px", arcade: "0", desert: "30%" };

/** Tosses a handful of theme-colored bits out of a checkbox that was just ticked. */
function burst(box: HTMLInputElement, colors: readonly string[], radius: string) {
  const at = box.getBoundingClientRect();
  let x0 = at.left + at.width / 2;
  let y0 = at.top + at.height / 2;
  // An open dialog covers everything outside it, so draw inside it when there is one.
  const dialog = box.closest("dialog");
  if (dialog) {
    const frame = dialog.getBoundingClientRect();
    x0 += dialog.scrollLeft - frame.left;
    y0 += dialog.scrollTop - frame.top;
  }
  for (let i = 0; i < 18; i++) {
    const bit = document.createElement("span");
    const size = 6 + Math.random() * 7;
    bit.ariaHidden = "true";
    bit.style.cssText = `position:${dialog ? "absolute" : "fixed"};z-index:100;pointer-events:none;left:${x0 - size / 2}px;top:${y0 - size / 2}px;width:${size}px;height:${size}px;border-radius:${radius};background:${colors[i % colors.length]}`;
    (dialog ?? document.body).append(bit);
    const angle = (i / 18) * Math.PI * 2 + Math.random() * 0.4;
    const reach = 36 + Math.random() * 56;
    const x = Math.cos(angle) * reach;
    const y = Math.sin(angle) * reach;
    const flight = bit.animate(
      [
        { transform: "scale(0.4)", opacity: 1 },
        { transform: `translate(${x}px, ${y - 18}px) rotate(200deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${x * 1.2}px, ${y + 46}px) rotate(420deg) scale(0.6)`, opacity: 0 },
      ],
      { duration: 800 + Math.random() * 400, easing: "cubic-bezier(0.15, 0.7, 0.4, 1)" },
    );
    flight.onfinish = flight.oncancel = () => bit.remove();
  }
}

/** The active scene's artwork, fixed behind every page. Plain color themes render nothing. */
export default function SceneBackdrop() {
  const { palette, resolved } = useTheme();
  const pathname = usePathname();
  const scene = getScene(palette);

  useEffect(() => {
    if (!scene) return;
    const onChange = (e: Event) => {
      const el = e.target;
      if (!(el instanceof HTMLInputElement) || el.type !== "checkbox" || !el.checked) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      burst(el, scene.burst, BURST_SHAPE[scene.id] ?? "50%");
    };
    document.addEventListener("change", onChange);
    return () => document.removeEventListener("change", onChange);
  }, [scene]);

  if (!scene) return null;
  const Art = ART[scene.id];
  // Forms put labels straight on the page background, so fade the art back there.
  const writing = /^\/edit\/|\/(edit|new|signin|signup)$/.test(pathname);
  return (
    <div
      key={scene.id}
      aria-hidden
      className={"scene-art pointer-events-none fixed inset-0 -z-10 overflow-hidden" + (writing ? " scene-art-quiet" : "")}
    >
      <Art dark={resolved === "dark"} />
    </div>
  );
}
