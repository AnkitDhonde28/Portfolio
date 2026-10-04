import { useEffect, useRef, useState } from "react";

import {
  FiMessageCircle,
  FiSend,
  FiX,
  FiTrash2,
} from "react-icons/fi";

const suggestions = [
  "What DevOps skills does Ankit have?",
  "Explain Kubernetes in simple words",
  "What projects has Ankit worked on?",
  "Tell me about Ankit's experience",
];

export default function AIAssistant({
  themeColor = "#22d3ee",
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! 👋 I'm Ask Ankit AI. Ask me anything — DevOps, cloud, programming, general questions, or about Ankit's portfolio.",
    },
  ]);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  /* =====================================================
     AUTO SCROLL
  ===================================================== */

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  /* =====================================================
     FOCUS INPUT
  ===================================================== */

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [open]);

  /* =====================================================
     SEND MESSAGE
  ===================================================== */

  const sendMessage = async (messageText = input) => {
    const text = messageText.trim();

    if (!text || loading) {
      return;
    }

    const userMessage = {
      role: "user",
      content: text,
    };

    const updatedMessages = [
      ...messages,
      userMessage,
    ];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
        }),
      });

      const contentType =
        response.headers.get("content-type") || "";

      let data;

      /*
       * Only parse JSON when the server actually
       * returned JSON.
       */
      if (contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const textResponse = await response.text();

        throw new Error(
          textResponse ||
            `Server returned ${response.status}`
        );
      }

      if (!response.ok) {
        throw new Error(
          data?.error ||
            `AI request failed (${response.status})`
        );
      }

      if (!data?.reply) {
        throw new Error(
          "AI returned an empty response."
        );
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.reply,
        },
      ]);
    } catch (error) {
      console.error(
        "AI Assistant error:",
        error
      );

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            error?.message ||
            "Sorry, I couldn't connect to the AI right now. Please try again.",
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
     ENTER KEY
  ===================================================== */

  const handleKeyDown = (event) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {
      event.preventDefault();
      sendMessage();
    }
  };

  /* =====================================================
     CLEAR CHAT
  ===================================================== */

  const clearChat = () => {
    setMessages([
      {
        role: "assistant",
        content:
          "Chat cleared. 👋 What would you like to know?",
      },
    ]);

    setInput("");

    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  };

  return (
    <>
      {/* =================================================
          FLOATING AI BUTTON
      ================================================= */}

      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open Ask Ankit AI"
          className="
            fixed
            bottom-24
            right-6
            z-[80]
            flex
            h-14
            w-14
            items-center
            justify-center
            rounded-full
            border
            border-slate-700
            bg-slate-950
            text-white
            shadow-2xl
            transition-all
            duration-300
            hover:scale-110
          "
          style={{
            boxShadow: `0 0 30px ${themeColor}35`,
          }}
        >
          <FiMessageCircle
            size={25}
            style={{
              color: themeColor,
            }}
          />

          <span
            className="
              absolute
              -right-1
              -top-1
              h-3
              w-3
              rounded-full
            "
            style={{
              backgroundColor: themeColor,
              boxShadow: `0 0 10px ${themeColor}`,
            }}
          />
        </button>
      )}

      {/* =================================================
          CHAT WINDOW
      ================================================= */}

      {open && (
        <div
          className="
            fixed
            bottom-24
            right-6
            z-[80]
            flex
            h-[min(680px,calc(100vh-120px))]
            w-[min(420px,calc(100vw-32px))]
            flex-col
            overflow-hidden
            rounded-2xl
            border
            border-slate-800
            bg-slate-950
            shadow-2xl
          "
          style={{
            boxShadow: `0 0 60px ${themeColor}15`,
          }}
        >
          {/* =================================================
              HEADER
          ================================================= */}

          <div
            className="
              flex
              items-center
              justify-between
              border-b
              border-slate-800
              bg-slate-950/95
              px-4
              py-4
              backdrop-blur-xl
            "
          >
            <div className="flex items-center gap-3">
              <div
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  border
                "
                style={{
                  borderColor: `${themeColor}40`,
                  backgroundColor: `${themeColor}10`,
                }}
              >
                <FiMessageCircle
                  size={21}
                  style={{
                    color: themeColor,
                  }}
                />
              </div>

              <div>
                <h3 className="font-semibold text-white">
                  Ask Ankit AI
                </h3>

                <p className="text-xs text-slate-500">
                  AI assistant
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={clearChat}
                className="
                  rounded-lg
                  p-2
                  text-slate-500
                  transition
                  hover:bg-slate-900
                  hover:text-white
                "
                title="Clear chat"
              >
                <FiTrash2 size={16} />
              </button>

              <button
                onClick={() => setOpen(false)}
                className="
                  rounded-lg
                  p-2
                  text-slate-500
                  transition
                  hover:bg-slate-900
                  hover:text-white
                "
                title="Close"
              >
                <FiX size={18} />
              </button>
            </div>
          </div>

          {/* =================================================
              MESSAGES
          ================================================= */}

          <div
            className="
              flex-1
              overflow-y-auto
              px-4
              py-5
              scrollbar-thin
              scrollbar-track-slate-950
              scrollbar-thumb-slate-800
            "
          >
            {/* Suggestions */}

            {messages.length === 1 && (
              <div className="mb-5">
                <p
                  className="
                    mb-3
                    text-xs
                    uppercase
                    tracking-[0.2em]
                    text-slate-600
                  "
                >
                  Try asking
                </p>

                <div className="flex flex-wrap gap-2">
                  {suggestions.map(
                    (suggestion) => (
                      <button
                        key={suggestion}
                        onClick={() =>
                          sendMessage(
                            suggestion
                          )
                        }
                        disabled={loading}
                        className="
                          rounded-xl
                          border
                          border-slate-800
                          bg-slate-900/50
                          px-3
                          py-2
                          text-left
                          text-xs
                          text-slate-400
                          transition
                          hover:border-slate-700
                          hover:text-white
                          disabled:cursor-not-allowed
                        "
                      >
                        {suggestion}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}

            <div className="space-y-4">
              {messages.map(
                (message, index) => {
                  const isUser =
                    message.role === "user";

                  return (
                    <div
                      key={`${message.role}-${index}`}
                      className={`flex ${
                        isUser
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      <div
                        className={`
                          max-w-[88%]
                          rounded-2xl
                          px-4
                          py-3
                          text-sm
                          leading-6
                          ${
                            isUser
                              ? "rounded-br-md text-white"
                              : "rounded-bl-md border border-slate-800 bg-slate-900/70 text-slate-300"
                          }
                        `}
                        style={
                          isUser
                            ? {
                                backgroundColor: `${themeColor}18`,
                                border: `1px solid ${themeColor}30`,
                              }
                            : undefined
                        }
                      >
                        {message.content}
                      </div>
                    </div>
                  );
                }
              )}

              {/* Loading */}

              {loading && (
                <div className="flex justify-start">
                  <div
                    className="
                      rounded-2xl
                      rounded-bl-md
                      border
                      border-slate-800
                      bg-slate-900/70
                      px-4
                      py-3
                    "
                  >
                    <div className="flex items-center gap-1">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-500" />

                      <span
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-500"
                        style={{
                          animationDelay:
                            "120ms",
                        }}
                      />

                      <span
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-500"
                        style={{
                          animationDelay:
                            "240ms",
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* =================================================
              INPUT
          ================================================= */}

          <div
            className="
              border-t
              border-slate-800
              bg-slate-950
              p-3
            "
          >
            <div
              className="
                flex
                items-end
                gap-2
                rounded-xl
                border
                border-slate-800
                bg-slate-900/50
                p-2
                focus-within:border-slate-700
              "
            >
              <textarea
                ref={inputRef}
                value={input}
                onChange={(event) =>
                  setInput(event.target.value)
                }
                onKeyDown={handleKeyDown}
                placeholder="Ask anything..."
                rows={1}
                maxLength={3000}
                disabled={loading}
                className="
                  max-h-28
                  min-h-[40px]
                  flex-1
                  resize-none
                  bg-transparent
                  px-2
                  py-2
                  text-sm
                  text-white
                  outline-none
                  placeholder:text-slate-600
                  disabled:cursor-not-allowed
                "
              />

              <button
                onClick={() => sendMessage()}
                disabled={
                  !input.trim() || loading
                }
                className="
                  flex
                  h-10
                  w-10
                  shrink-0
                  items-center
                  justify-center
                  rounded-lg
                  transition
                  disabled:cursor-not-allowed
                  disabled:opacity-30
                "
                style={{
                  backgroundColor: themeColor,
                  color: "#020617",
                }}
              >
                <FiSend size={17} />
              </button>
            </div>

            <p className="mt-2 text-center text-[10px] text-slate-700">
              Ask anything • AI powered
            </p>
          </div>
        </div>
      )}
    </>
  );
}