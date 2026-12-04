
"use client";

import { useState } from "react";

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage(e) {
    e.preventDefault();

    if (!input.trim() || loading) return;

    const userMessage = {
      role: "user",
      content: input.trim(),
    };

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to get response");
      }

      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: data.reply,
        },
      ]);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function newChat() {
    setMessages([]);
    setInput("");
    setError("");
  }

  function formatMessage(content) {
    return content.split("\n").map((line, index) => {
      if (line.startsWith("### ")) {
        return <h3 key={index} className="font-bold text-lg mt-3">{line.slice(4)}</h3>;
      }

      if (line.startsWith("## ")) {
        return <h2 key={index} className="font-bold text-xl mt-3">{line.slice(3)}</h2>;
      }

      if (line.startsWith("# ")) {
        return <h2 key={index} className="font-bold text-xl mt-3">{line.slice(2)}</h2>;
      }

      if (line.startsWith("- ") || line.startsWith("* ")) {
        return <p key={index} className="ml-4">• {line.slice(2)}</p>;
      }

      if (/^\d+\.\s/.test(line)) {
        return <p key={index} className="ml-4">{line}</p>;
      }

      return <p key={index} className="min-h-2">{line}</p>;
    });
  }

  return (
    <main className="min-h-screen bg-slate-100 flex flex-col items-center p-4">

      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-lg flex flex-col h-[90vh]">

        <header className="bg-blue-700 text-white p-5 rounded-t-2xl flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">AI Chatbot</h1>
            <p className="text-sm text-blue-100">
              Your smart AI assistant
            </p>
          </div>

          <button
            onClick={newChat}
            className="bg-white text-blue-700 px-4 py-2 rounded-lg font-semibold hover:bg-blue-100"
          >
            + New Chat
          </button>
        </header>

        <section className="flex-1 overflow-y-auto p-5 space-y-4">

          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="text-5xl mb-4">🤖</div>
              <h2 className="text-2xl font-bold text-gray-800">
                Welcome to AI Chatbot!
              </h2>
              <p className="text-gray-500 mt-2">
                Ask me anything. I'm here to help!
              </p>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${
                message.role === "user"
                  ? "justify-end"
                  : "justify-start"
              }`}
            >
              <div
                className={`max-w-[85%] rounded-xl p-4 break-words ${
                  message.role === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                <p className="font-semibold text-sm mb-2">
                  {message.role === "user" ? "You" : "AI Assistant"}
                </p>

                <div className="text-sm leading-6">
                  {formatMessage(message.content)}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 rounded-xl p-4 text-gray-600">
                AI is thinking...
              </div>
            </div>
          )}

          {error && (
            <p className="text-red-600 bg-red-50 p-3 rounded-lg text-sm">
              {error}
            </p>
          )}

        </section>

        <form
          onSubmit={sendMessage}
          className="border-t p-4 flex gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
          />

          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-800 disabled:opacity-50"
          >
            Send
          </button>
        </form>

      </div>
    </main>
  );
}
