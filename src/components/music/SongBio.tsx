"use client";

import InteractiveStory from "@/components/InteractiveStory";
import type { WordData, ExpressionData } from "@/components/WordTooltip";

export default function SongBio({
  bio,
  words,
  storyId,
  sessionId,
  classCapture = false,
}: {
  bio: string;
  words: WordData[];
  storyId?: string;
  sessionId?: string;
  classCapture?: boolean;
}) {
  return (
    <div>
      <InteractiveStory
        bodyText={bio}
        words={words}
        expressions={[] as ExpressionData[]}
        audioUrl=""
        timestamps={[]}
        hideAudio
        showSentenceNumbers={false}
        storyId={storyId}
        sessionId={sessionId}
        classCapture={classCapture}
        kind="song"
      />
    </div>
  );
}
