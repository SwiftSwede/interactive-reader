import type { YoutubeLeaderState } from "@/lib/youtube-sync";

export type YoutubeSyncChannel = {
  send: (args: {
    type: "broadcast";
    event: string;
    payload: YoutubeLeaderState;
  }) => Promise<string> | void;
};

export type YoutubeSyncBinding = {
  channel: YoutubeSyncChannel;
  release: () => void;
};

type Listener = (state: YoutubeLeaderState) => void;

type HubEntry = {
  channel: YoutubeSyncChannel;
  listeners: Set<Listener>;
  refs: number;
  remove: () => Promise<unknown> | void;
};

const hubs = new Map<string, HubEntry>();
const closing = new Map<string, Promise<unknown>>();

function emitTo(listeners: Set<Listener>, state: YoutubeLeaderState) {
  for (const listener of [...listeners]) listener(state);
}

function join(
  sessionId: string,
  listener: Listener,
  open: (emit: Listener) => {
    channel: YoutubeSyncChannel;
    remove: () => Promise<unknown> | void;
  }
): YoutubeSyncBinding {
  let entry = hubs.get(sessionId);
  if (!entry) {
    const listeners = new Set<Listener>();
    const opened = open((state) => emitTo(listeners, state));
    entry = {
      channel: opened.channel,
      listeners,
      refs: 0,
      remove: opened.remove,
    };
    hubs.set(sessionId, entry);
  }
  const current = entry;
  current.listeners.add(listener);
  current.refs += 1;
  let released = false;
  return {
    channel: current.channel,
    release() {
      if (released) return;
      released = true;
      const active = hubs.get(sessionId);
      if (!active || active !== current) return;
      active.listeners.delete(listener);
      active.refs -= 1;
      if (active.refs > 0) return;
      hubs.delete(sessionId);
      const pending = Promise.resolve(active.remove()).finally(() => {
        if (closing.get(sessionId) === pending) closing.delete(sessionId);
      });
      closing.set(sessionId, pending);
    },
  };
}

/**
 * One Realtime channel per session. A second player (step crossfade) reuses
 * it. Calling `.on("postgres_changes")` on a channel that is already joined
 * throws and takes down the lesson page.
 */
export function acquireYoutubeSync(
  sessionId: string,
  listener: Listener,
  open: (emit: Listener) => {
    channel: YoutubeSyncChannel;
    remove: () => Promise<unknown> | void;
  }
): Promise<YoutubeSyncBinding> {
  const gate = closing.get(sessionId);
  if (!gate) return Promise.resolve(join(sessionId, listener, open));
  return gate.then(() => join(sessionId, listener, open));
}

export function resetYoutubeSyncHub(): void {
  hubs.clear();
  closing.clear();
}
