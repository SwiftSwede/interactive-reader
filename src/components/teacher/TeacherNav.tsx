"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  ClipboardList,
  Home,
  Search,
  Users,
} from "lucide-react";
import { isTeacherNavActive } from "@/lib/teacher-nav";

type NavItem = {
  href: string | null;
  label: string;
  icon: typeof Home;
  exact?: boolean;
};

type IndicatorBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

const NAV: NavItem[] = [
  { href: "/teacher", label: "Este mes", icon: Home, exact: true },
  { href: "/teacher/groups", label: "Grupos", icon: Users },
  { href: "/teacher/students", label: "Estudiantes", icon: Search },
  { href: "/teacher/analytics", label: "Analíticas", icon: BarChart3 },
  { href: "/teacher/evaluacion", label: "Evaluación", icon: ClipboardList },
  { href: "/teacher/content", label: "Contenido", icon: BookOpen },
];

const LINK_CLASS =
  "relative z-[1] flex min-h-11 items-center gap-3 rounded-l-none rounded-r-card border-l-[3px] border-l-transparent px-3 text-label-md";

export default function TeacherNav({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const listRef = useRef<HTMLUListElement>(null);
  const [box, setBox] = useState<IndicatorBox | null>(null);
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const measure = () => {
      const active = list.querySelector<HTMLElement>('[aria-current="page"]');
      if (!active || active.offsetHeight === 0) {
        setBox(null);
        return;
      }
      setBox({
        x: active.offsetLeft,
        y: active.offsetTop,
        width: active.offsetWidth,
        height: active.offsetHeight,
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    const frame = requestAnimationFrame(() => setReady(true));
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return (
    <ul
      ref={listRef}
      className="teacher-nav relative flex flex-col gap-1 pr-2"
      data-ready={ready ? "true" : "false"}
    >
      {box ? (
        <span
          className="teacher-nav-indicator"
          style={{
            width: box.width,
            height: box.height,
            transform: `translate(${box.x}px, ${box.y}px)`,
          }}
          aria-hidden="true"
        />
      ) : null}
      {NAV.map((item) => {
        const Icon = item.icon;
        const disabled = item.href == null;
        const active =
          !disabled && item.href
            ? isTeacherNavActive(pathname, item.href)
            : false;
        const className = disabled
          ? `${LINK_CLASS} cursor-not-allowed text-text-muted`
          : active
            ? `${LINK_CLASS} text-text-primary`
            : `${LINK_CLASS} text-text-secondary hover:bg-surface-hover hover:text-text-primary`;

        const inner = (
          <>
            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="min-[600px]:max-lg:sr-only">{item.label}</span>
          </>
        );

        if (disabled) {
          return (
            <li key={item.label}>
              <span
                className={className}
                title="Próximamente"
                aria-disabled="true"
                aria-label="Contenido. Próximamente"
              >
                {inner}
              </span>
            </li>
          );
        }

        return (
          <li key={item.href}>
            <Link
              href={item.href!}
              className={className}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
            >
              {inner}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
