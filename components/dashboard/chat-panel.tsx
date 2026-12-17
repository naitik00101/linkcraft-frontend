import type { Block } from "@/types/dashboard"
import { Avatar } from "@/components/ui/avatar"
import { ActionButton } from "@/components/dashboard/action-button"

/**
 * Static two-pane chat layout (people list + thread) for the dashboard "chat" block.
 */

type ChatBlock = Extract<Block, { type: "chat" }>

// Renders a preview conversation list on the left and the active message thread on the right.
export function ChatPanel({
  people,
  messages,
  peer,
}: Pick<ChatBlock, "people" | "messages" | "peer">) {
  return (
    <div className="dp">
      <div className="chat">
        <div className="cl">
          <b className="h">Messages</b>
          {people.map(([name, detail], i) => (
            <a key={name} className={i === 0 ? "on" : ""}>
              <Avatar name={name} />
              <div>
                <b style={{ fontWeight: 500 }}>{name}</b>
                <small>{detail}</small>
              </div>
            </a>
          ))}
        </div>
        <div className="ct">
          <div className="ch">
            <Avatar name={peer} />
            <div>
              <b style={{ fontWeight: 500 }}>{peer}</b>
              <small>Replies are kept in this thread</small>
            </div>
          </div>
          <div className="cb dm">
            <span className="sys">Today</span>
            {/* Each message is a [fromMe, text] pair; fromMe picks the bubble side. */}
            {messages.map(([fromMe, text], i) => (
              <div key={i} className={fromMe ? "me" : "th"}>
                {text}
              </div>
            ))}
          </div>
          <div className="ci">
            <span>Write a message</span>
            <ActionButton
              action={{ label: "Send", toast: "Message sent (preview)" }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
