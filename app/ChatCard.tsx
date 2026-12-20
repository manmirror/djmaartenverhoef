export type ChatMessage = { from: "them" | "me"; text: string };

type Props = {
  label: string;
  messages: ChatMessage[];
  avatarThem?: string | null;
  avatarMe?: string | null;
  avatarMeInitial?: string;
};

// Een voorbeeld van hoe een gesprek met Maarten verloopt. Staat er gewoon,
// zonder eindeloze herhaling; de berichtjes komen bij het scrollen één keer
// rustig na elkaar in beeld (zie Effects.tsx en .mf-chat in home.css).
export default function ChatCard({
  label,
  messages,
  avatarThem,
  avatarMe,
  avatarMeInitial = "M",
}: Props) {
  return (
    <figure className="mf-chat" data-reveal>
      <figcaption className="mf-chat-label">{label}</figcaption>
      <ol className="mf-chat-list">
        {messages.map((message, i) => {
          const avatar = message.from === "them" ? avatarThem : avatarMe;
          return (
            <li
              className={`mf-chat-row is-${message.from}`}
              key={i}
              style={{ ["--i" as string]: i }}
            >
              <span className="mf-sr">{message.from === "me" ? "Maarten:" : "Klant:"}</span>
              {avatar ? (
                <span
                  className="mf-chat-avatar"
                  style={{ backgroundImage: `url(${avatar})` }}
                  aria-hidden="true"
                />
              ) : message.from === "me" ? (
                <span className="mf-chat-avatar is-me" aria-hidden="true">
                  {avatarMeInitial}
                </span>
              ) : null}
              <span className="mf-chat-bubble">{message.text}</span>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
