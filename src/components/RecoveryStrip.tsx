type RecoveryTone = "error" | "pending" | "plain";

const TONE_CLASS: Record<RecoveryTone, string> = {
  error: "recovery-strip-error",
  pending: "recovery-strip-pending",
  plain: "recovery-strip-plain",
};

/**
 * One-line error or pending row. At most one pressable action.
 * Story audio uses the error tone with Reintentar.
 */
export default function RecoveryStrip({
  tone,
  message,
  actionLabel,
  onAction,
}: {
  tone: RecoveryTone;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const showAction = Boolean(actionLabel && onAction);

  return (
    <div
      className={`recovery-strip ${TONE_CLASS[tone]}`}
      role={tone === "error" ? "alert" : "status"}
    >
      <p className="recovery-strip-line">{message}</p>
      {showAction ? (
        <button
          type="button"
          className="recovery-strip-action pressable"
          onClick={onAction}
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
