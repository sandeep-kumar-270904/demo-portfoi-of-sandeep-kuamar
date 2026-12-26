import { useEffect, useState } from "react";

export function useActiveSection(ids: readonly string[], titleMap?: Record<string, string>) {
  const [active, setActive] = useState<string>(ids[0] ?? "");

  useEffect(() => {
    const handler = () => {
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (atBottom) {
        for (let i = ids.length - 1; i >= 0; i--) {
          if (document.getElementById(ids[i])) {
            setActive(ids[i]);
            return;
          }
        }
      }

      const triggerY = Math.max(140, window.innerHeight * 0.35);
      let current = ids[0] ?? "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= triggerY) current = id;
      }
      setActive(current);
      if (titleMap && titleMap[current]) {
        const base = "Edhubilli Sandeep Kumar";
        document.title = `${titleMap[current]} · ${base}`;
      }
    };
    handler();
    window.addEventListener("scroll", handler, { passive: true });
    window.addEventListener("resize", handler, { passive: true });
    return () => {
      window.removeEventListener("scroll", handler);
      window.removeEventListener("resize", handler);
    };
  }, [ids, titleMap]);

  return active;
}
