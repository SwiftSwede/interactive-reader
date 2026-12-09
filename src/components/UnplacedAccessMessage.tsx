import StoryAccessMessage from "@/components/StoryAccessMessage";
import { WAITING_FOR_PLACEMENT } from "@/lib/classroom-access";

export default function UnplacedAccessMessage() {
  return (
    <StoryAccessMessage
      title={WAITING_FOR_PLACEMENT.title}
      body={WAITING_FOR_PLACEMENT.body}
    />
  );
}
