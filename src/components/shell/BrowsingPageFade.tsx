"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const BeginLeaveContext = createContext<() => void>(() => {});

export function useBeginBrowsingLeave() {
  return useContext(BeginLeaveContext);
}

export default function BrowsingPageFade({
  page,
  tabBar,
}: {
  page: React.ReactNode;
  tabBar: React.ReactNode;
}) {
  const pathname = usePathname();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    setLeaving(false);
  }, [pathname]);

  useEffect(() => {
    if (!leaving) return;
    const timeout = window.setTimeout(() => setLeaving(false), 8000);
    return () => window.clearTimeout(timeout);
  }, [leaving]);

  return (
    <BeginLeaveContext.Provider value={() => setLeaving(true)}>
      <div
        className="browsing-page"
        data-leaving={leaving ? "true" : "false"}
        aria-busy={leaving}
      >
        {page}
      </div>
      {tabBar}
    </BeginLeaveContext.Provider>
  );
}
