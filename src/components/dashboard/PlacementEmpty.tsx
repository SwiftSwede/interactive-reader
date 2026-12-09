import { BookOpen, Clock } from "lucide-react";
import {
  GROUP_NOT_FOUND,
  WAITING_FOR_PLACEMENT,
} from "@/lib/classroom-access";

export default function PlacementEmpty({
  mode,
  fallback,
}: {
  mode: "waiting" | "no-group" | "none";
  fallback: string;
}) {
  const waiting = mode === "waiting";
  const Icon = waiting ? Clock : BookOpen;
  const body = waiting
    ? WAITING_FOR_PLACEMENT.body
    : mode === "no-group"
      ? GROUP_NOT_FOUND.body
      : fallback;

  return (
    <div className="mt-16 flex flex-col items-center px-4 text-center">
      <Icon className="h-12 w-12 text-text-muted" aria-hidden="true" />
      <p className="mt-4 max-w-sm text-body-main text-text-secondary">{body}</p>
    </div>
  );
}
