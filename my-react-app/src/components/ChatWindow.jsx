import React, { useEffect, useRef } from "react";

export default function ChatWindow({ messages, loading }) {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => scrollToBottom(), [messages]);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-gray-50 dark:bg-gray-900">
      {messages.map((msg, i) => (
        <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
          <div className={`p-3 rounded-lg max-w-xs break-words ${msg.role === "user" ? "bg-blue-500 text-white" : "bg-gray-200 text-black dark:bg-gray-700 dark:text-white"}`}>
            <p>{msg.content}</p>
            <span className="text-xs text-gray-500 dark:text-gray-400">{msg.timestamp}</span>
          </div>
        </div>
      ))}
      {loading && (
        <div className="text-gray-500 dark:text-gray-400 italic">Loading...</div>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}
