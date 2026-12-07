import { useEffect, useState, type FormEvent } from "react";
import type { ConversationResponse, Message } from "../../common/type";

type DetailsProps = { conversation: ConversationResponse };

const shortId = (id: string) => `${id.slice(0, 8)}…${id.slice(-4)}`;
const formatDate = (value: string) =>
  new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export default function Details({ conversation }: DetailsProps) {
  const url = "http://localhost:5047";
  const isGroup = conversation.conversationType.toLowerCase() === "group";
  const userId = "11111111-1111-1111-1111-111111111111";
  const otherUserId =
    conversation.directConversationUser1Id === userId
      ? conversation.directConversationUser2Id
      : conversation.directConversationUser1Id;
  const conversationTitle = isGroup
    ? conversation.name
    : `User ${shortId(otherUserId)}`;

  const [messages, setMessages] = useState<Message[]>([]);
  const [isFetching, setIsFetching] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [isSending, setIsSending] = useState(false);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = messageText.trim();
    if (!content || isSending) return;

    setIsSending(true);
    try {
      const response = await fetch(
        `${url}/api/conversation/${conversation.id}/message`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            senderId: userId,
            clientMessageId: crypto.randomUUID(),
            content,
          }),
        },
      );
      if (!response.ok) throw new Error("Could not send message.");
      const sentMessage: Message = await response.json();
      setMessages((currentMessages) => [...currentMessages, sentMessage]);
      setMessageText("");
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  }

  useEffect(() => {
    async function getMessages() {
      setIsFetching(false);
      try {
        const req = isGroup
          ? `${url}/api/conversation/groupmessage/${conversation.name}/${userId}`
          : `${url}/api/conversation/message/${conversation.directConversationUser1Id}/${conversation.directConversationUser2Id}`;
        const response = await fetch(req);
        const messages = await response.json();
        setMessages(messages.reverse());

        console.log(messages);
      } catch (err) {
        console.log(err);
      } finally {
        setIsFetching(false);
      }
    }
    getMessages();
    // isGroup, user1Id, user2Id are derived from the same conversation object
    // and change together with conversation.name
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversation.name]);

  return (
    <section className="conversation-panel">
      <header className="conversation-header">
        <span className={`avatar large ${isGroup ? "group" : ""}`}>
          {isGroup ? "G" : "D"}
        </span>
        <div>
          <h2>{conversationTitle}</h2>
          <p>{conversation.conversationType} conversation</p>
          <p>Created on {formatDate(conversation.createdAt)}</p>
          <strong title={conversation.createdBy}>
            {shortId(conversation.createdBy)}
          </strong>
        </div>
        <button className="more-button" aria-label="Conversation options">
          •••
        </button>
      </header>
      <div className="conversation-content">
        <div className="messages-card">
          <div className="messages-heading">
            <h4>Messages</h4>
            <span>{messages.length}</span>
          </div>
          {isFetching && <p className="messages-loading">Loading...</p>}
          <div className="message-list">
            {messages.map((message) => (
              <div
                className={`message-row ${message.senderId === userId ? "own" : ""}`}
                key={message.id}
              >
                {message.senderId !== userId && (
                  <span className="member-avatar">
                    {message.senderId.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <div className="message-bubble">
                  <small>
                    {message.senderId === userId
                      ? "You"
                      : `User ${shortId(message.senderId)}`}{" "}
                    ·{" "}
                    {new Date(message.createdAt).toLocaleTimeString([], {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </small>
                  <p>{message.content}</p>
                </div>
                {message.senderId === userId && (
                  <span className="member-avatar">{userId.slice(0, 2)}</span>
                )}
              </div>
            ))}
          </div>
          <form className="message-composer" onSubmit={sendMessage}>
            <input
              value={messageText}
              onChange={(event) => setMessageText(event.target.value)}
              placeholder="Write a message..."
              aria-label="Message"
            />
            <button type="submit" disabled={isSending || !messageText.trim()}>
              {isSending ? "Sending…" : "Send"}
            </button>
          </form>
        </div>
        <div className="members-card">
          <div className="members-heading">
            <h4>Members</h4>
            <span>{conversation.conversationMemberResponses.length}</span>
          </div>
          {conversation.conversationMemberResponses.map((member) => (
            <div className="member-row" key={member.userId}>
              <span className="member-avatar">{member.userId.slice(0, 2)}</span>
              <span>
                <strong>
                  {member.userId === userId
                    ? "You"
                    : `User ${shortId(member.userId)}`}
                </strong>
                <small>Joined {formatDate(member.joinedAt)}</small>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
