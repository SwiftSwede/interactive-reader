"use client";

import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Home, LayoutGrid } from "lucide-react";
import {
  browsingTabBarVisible,
  browsingTabForPath,
  type BrowsingTab,
} from "@/lib/browsing-tab";
import { useBeginBrowsingLeave } from "@/components/shell/BrowsingPageFade";

const TABS: {
  id: BrowsingTab;
  href: string;
  label: string;
  icon: typeof Home;
}[] = [
  { id: "inicio", href: "/dashboard", label: "Inicio", icon: Home },
  { id: "lecciones", href: "/lessons", label: "Lecciones", icon: BookOpen },
  {
    id: "herramientas",
    href: "/tools",
    label: "Herramientas",
    icon: LayoutGrid,
  },
];

function plainClick(event: MouseEvent<HTMLAnchorElement>) {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

export default function StudentTabBar() {
  const pathname = usePathname();
  const beginLeave = useBeginBrowsingLeave();
  const visible = browsingTabBarVisible(pathname);
  const pathTab = browsingTabForPath(pathname);
  const [pending, setPending] = useState<BrowsingTab | null>(null);
  const shown = pending ?? pathTab;
  const index = TABS.findIndex((tab) => tab.id === shown);
  const listRef = useRef<HTMLUListElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);

  useLayoutEffect(() => {
    if (pathTab && pending === pathTab) setPending(null);
  }, [pathTab, pending]);

  useLayoutEffect(() => {
    if (!visible) {
      placed.current = false;
      return;
    }
    const list = listRef.current;
    const mark = markRef.current;
    if (!list || !mark) return;

    const moveTo = (tabIndex: number, animate: boolean) => {
      const item = list.querySelectorAll("li")[tabIndex];
      if (!item || tabIndex < 0) {
        mark.style.opacity = "0";
        return;
      }
      const x = item.offsetLeft + item.offsetWidth / 2 - mark.offsetWidth / 2;
      const next = `translateX(${x}px)`;
      if (mark.style.transform === next && mark.style.opacity !== "0") return;
      mark.style.opacity = "1";
      if (!animate) mark.style.transition = "none";
      mark.style.transform = next;
      if (!animate) {
        mark.getBoundingClientRect();
        mark.style.transition = "";
      }
    };

    moveTo(index, placed.current);
    placed.current = true;

    const observer = new ResizeObserver(() => {
      moveTo(index, false);
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [index, visible]);

  if (!visible) return null;

  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-paper-line bg-paper-header backdrop-blur-sm lg:inset-x-auto lg:left-1/2 lg:w-full lg:max-w-[480px] lg:-translate-x-1/2 lg:rounded-[24px] lg:border lg:bottom-4"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul
        ref={listRef}
        className="student-tabs relative mx-auto flex h-14 max-w-2xl items-stretch"
        data-ready="true"
      >
        <span ref={markRef} className="student-tab-mark" aria-hidden="true" />
        {TABS.map((tab) => {
          const active = shown === tab.id;
          const Icon = tab.icon;
          return (
            <li key={tab.id} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                onClick={(event) => {
                  if (!plainClick(event) || tab.id === shown) return;
                  setPending(tab.id);
                  beginLeave();
                }}
                className={`action-press relative flex h-full min-h-11 flex-col items-center justify-center gap-0.5 text-label-md ${
                  active ? "text-accent" : "text-text-muted hover:text-text-secondary"
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span>{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
