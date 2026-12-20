import { code } from "@streamdown/code";
import { Streamdown } from "streamdown/core";

import "streamdown/styles.css";
import "@/components/chat/chat-markdown.css";

export function ChatMarkdown({ children, isAnimating = false }) {
  return (
    <div className="chat-markdown">
      <Streamdown
        plugins={{ code }}
        isAnimating={isAnimating}
        animated={isAnimating}
      >
        {children || ""}
      </Streamdown>
    </div>
  );
}
