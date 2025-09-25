import React, { useState } from "react";
import ChatWindow from "./components/ChatWindow";
import MessageInput from "./components/MessageInput";

function App() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // Toggle theme
  const toggleTheme = () => setDarkMode(!darkMode);

  // Export chat history
  const handleExport = () => {
    const text = messages.map(m => `${m.role}: ${m.content}`).join("\n");
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "chat-history.txt";
    a.click();
  };

  // Clean API response
  const cleanMessage = (chunk) => {
    return chunk
      .replace(/\\n/g, " ")
      .replace(/\\+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  };

  // Send message to weather agent
  const sendMessage = async (text) => {
    if (!text.trim()) return;

    const userMessage = { role: "user", content: text };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const payload = {
        messages: [...messages, userMessage],
        runId: "weatherAgent",
        maxRetries: 2,
        maxSteps: 5,
        temperature: 0.5,
        topP: 1,
        runtimeContext: {},
        threadId: 2, // Updated as per new cURL keys
        resourceId: "weatherAgent",
      };

      const response = await fetch(
        "https://millions-screeching-vultur.mastra.cloud/api/agents/weatherAgent/stream",

        {
          method: "POST",
          headers: {
            "Accept": "*/*",
            "Accept-Language": "en-GB,en-US;q=0.9,en;q=0.8,fr;q=0.7",
            "Connection": "keep-alive",
            "Content-Type": "application/json",
            "x-mastra-dev-playground": "true",
          },
          body: JSON.stringify(payload),
        }
      );

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let agentMessage = { role: "agent", content: "" };
      setMessages((prev) => [...prev, agentMessage]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        let chunk = decoder.decode(value, { stream: true });
        if (chunk) {
          chunk = cleanMessage(chunk);
          agentMessage.content += chunk + " ";
          setMessages((prev) => [...prev.slice(0, -1), { ...agentMessage }]);
        }
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "agent", content: "Error: " + error.message },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`${darkMode ? "dark bg-gray-900 text-white" : "bg-white text-black"} h-screen`}>
      <div className="flex flex-col h-full max-w-md w-full md:max-w-2xl lg:max-w-3xl mx-auto border rounded shadow-lg">

        {/* Header */}
        <div className="flex justify-between items-center p-2 bg-gray-100 dark:bg-gray-800 border-b">
          <button
            onClick={handleExport}
            className="px-3 py-1 bg-green-500 text-white rounded"
          >
            Export
          </button>
          <button
            onClick={toggleTheme}
            className="px-3 py-1 bg-blue-500 text-white rounded"
          >
            {darkMode ? "Light" : "Dark"}
          </button>
        </div>

        {/* Chat + Input */}
        <ChatWindow messages={messages} loading={loading} />
        <MessageInput onSend={sendMessage} disabled={loading} />
      </div>
    </div>
  );
}

export default App;
