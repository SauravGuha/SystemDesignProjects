import { useEffect, useState } from "react";
import type { ConversationResponse } from "../../common/type";
import Details from "../../features/chat/Details";

function App() {
  //assume the user is 11111111-1111-1111-1111-111111111111
  const userId = "11111111-1111-1111-1111-111111111111";

  //list all conversations to which this user is connected
  const url = "http://localhost:5047";

  const [conversations, setConversations] = useState<ConversationResponse[]>(
    [],
  );
  const [isFetching, setIsFetching] = useState(false);
  const [currentConversation, setCurrentConversation] =
    useState<ConversationResponse | null>(null);

  function conversationDate(value: string) {
    const month = [
      "JAN",
      "FEB",
      "MAR",
      "APR",
      "MAY",
      "JUNE",
      "JULY",
      "AUGUST",
      "SEP",
      "OCT",
      "NOV",
      "DEC",
    ];
    const cDateTime = new Date(value);
    return `${cDateTime.getDate()} ${month[cDateTime.getMonth() - 1]} ${cDateTime.getFullYear()}`;
  }

  useEffect(() => {
    async function fetchConversation() {
      setIsFetching(true);
      try {
        const response = await fetch(`${url}/api/conversation/${userId}`);
        const data = await response.json();
        setConversations(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsFetching(false);
      }
    }
    fetchConversation();
  }, []);

  function handleConversationClick(id: string) {
    setCurrentConversation(conversations.find((e) => e.id == id)!);
  }

  if (isFetching) return <>Loading...</>;
  else
    return (
      <main className="app-shell">
        <section className="chat-app">
          <aside className="conversation-sidebar">
            <div className="sidebar-header">
              <div>
                <p className="eyebrow">Messages</p>
                <h1>Conversations</h1>
              </div>
              <button className="icon-button" aria-label="Refresh">
                ↻
              </button>
            </div>
            <label className="search-box">
              <span>⌕</span>
              <input placeholder="Search conversations" />
            </label>
            <p className="conversation-count">
              {conversations.length} conversations
            </p>
            <div className="conversation-list">
              {conversations.map((e) => (
                <div key={e.id}>
                  <button
                    className={`conversation-item ${currentConversation?.id === e.id ? "selected" : ""}`}
                    onClick={() => {
                      handleConversationClick(e.id);
                    }}
                  >
                    <span className="avatar">{e.conversationType}</span>
                    <span className="conversation-summary">
                      <span>{e.name}</span>
                    </span>
                    <time>{conversationDate(e.createdAt)}</time>
                  </button>
                </div>
              ))}
            </div>
          </aside>

          {currentConversation ? (
            <Details conversation={currentConversation} />
          ) : (
            <>Select a chat</>
          )}
        </section>
      </main>
    );
}

export default App;
