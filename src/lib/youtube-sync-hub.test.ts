import assert from "node:assert/strict";
import { describe, test, beforeEach } from "node:test";
import type { YoutubeLeaderState } from "./youtube-sync";
import {
  acquireYoutubeSync,
  resetYoutubeSyncHub,
  type YoutubeSyncChannel,
} from "./youtube-sync-hub";

type FakeChannel = YoutubeSyncChannel & {
  on: (type: string) => FakeChannel;
  subscribe: () => FakeChannel;
};

function openerFactory() {
  let opens = 0;
  let removes = 0;
  const pendingRemoves: Array<() => void> = [];

  function open(emit: (state: YoutubeLeaderState) => void) {
    opens += 1;
    let subscribed = false;
    const channel: FakeChannel = {
      on(type: string) {
        if (type === "postgres_changes" && subscribed) {
          throw new Error(
            `cannot add \`${type}\` callbacks after \`subscribe()\`.`
          );
        }
        return channel;
      },
      subscribe() {
        subscribed = true;
        return channel;
      },
      send() {
        return Promise.resolve("ok");
      },
    };
    channel.on("broadcast").on("postgres_changes").subscribe();
    return {
      channel,
      emit,
      remove: () => {
        removes += 1;
        return new Promise<void>((resolve) => {
          pendingRemoves.push(resolve);
        });
      },
    };
  }

  return {
    open,
    get opens() {
      return opens;
    },
    get removes() {
      return removes;
    },
    finishRemove() {
      const resolve = pendingRemoves.shift();
      if (!resolve) throw new Error("no pending remove");
      resolve();
    },
  };
}

describe("acquireYoutubeSync", () => {
  beforeEach(() => {
    resetYoutubeSyncHub();
  });

  test("a second player reuses the joined channel", async () => {
    const factory = openerFactory();
    const first = await acquireYoutubeSync("session-1", () => {}, factory.open);
    const second = await acquireYoutubeSync("session-1", () => {}, factory.open);

    assert.equal(factory.opens, 1);
    assert.equal(first.channel, second.channel);

    first.release();
    assert.equal(factory.removes, 0);
    second.release();
    assert.equal(factory.removes, 1);
  });

  test("a broadcast reaches every mounted player", async () => {
    const factory = openerFactory();
    const emits: Array<(state: YoutubeLeaderState) => void> = [];
    const open = (listener: (state: YoutubeLeaderState) => void) => {
      const opened = factory.open(listener);
      emits.push(opened.emit);
      return opened;
    };
    const states: YoutubeLeaderState[] = [];
    await acquireYoutubeSync("session-1", (state) => states.push(state), open);
    await acquireYoutubeSync("session-1", (state) => states.push(state), open);
    emits[0]?.({ playing: true, seconds: 4, rate: 1 });
    assert.equal(states.length, 2);
    assert.equal(states[0]?.seconds, 4);
    assert.equal(states[1]?.seconds, 4);
  });

  test("a new player waits until the previous channel has closed", async () => {
    const factory = openerFactory();
    const first = await acquireYoutubeSync("session-1", () => {}, factory.open);
    first.release();
    let settled = false;
    const pending = acquireYoutubeSync("session-1", () => {}, factory.open).then(
      (binding) => {
        settled = true;
        return binding;
      }
    );
    await Promise.resolve();
    assert.equal(settled, false);
    assert.equal(factory.opens, 1);
    factory.finishRemove();
    await pending;
    assert.equal(settled, true);
    assert.equal(factory.opens, 2);
  });

  test("releasing twice does not drop the other player", async () => {
    const factory = openerFactory();
    const first = await acquireYoutubeSync("session-1", () => {}, factory.open);
    await acquireYoutubeSync("session-1", () => {}, factory.open);
    first.release();
    first.release();
    assert.equal(factory.removes, 0);
  });
});
