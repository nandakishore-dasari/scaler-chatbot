"use client";
import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";

const PERSONAS = [
  { id: "Anshuman", role: "Founding Engineer", desc: "Ex-Facebook | Problem Solving Expert" },
  { id: "Abhimanyu", role: "Visionary Leader", desc: "Co-founder | Strategy & Scale" },
  { id: "Kshitij", role: "Tech Evangelist", desc: "Lead Instructor | Modern Tech" },
];

export default function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [selectedPersona, setSelectedPersona] = useState(PERSONAS[0]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { role: "user", content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          persona: selectedPersona.id,
        }),
      });

      const data = await response.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.message }]);
    } catch (error) {
      setMessages((prev) => [...prev, { role: "assistant", content: "⚠️ Error: Could not connect to the mentor." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900 font-sans">
      {/* SIDEBAR */}
      <aside className="w-80 bg-[#0f172a] text-white flex flex-col p-6">
        <div className="mb-10">
          <h1 className="text-2xl font-bold tracking-tight text-blue-400">SCALER AI</h1>
          <p className="text-xs text-gray-400">Assignment 01 — Persona Bot</p>
        </div>

        <nav className="flex-1 space-y-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Select Personality</p>
          {PERSONAS.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedPersona(p)}
              className={`w-full text-left p-4 rounded-xl transition-all ${
                selectedPersona.id === p.id 
                ? "bg-blue-600 shadow-lg shadow-blue-900/20" 
                : "hover:bg-gray-800"
              }`}
            >
              <h3 className="font-bold text-sm">{p.id}</h3>
              <p className="text-xs opacity-70">{p.role}</p>
            </button>
          ))}
        </nav>

        <div className="pt-6 border-t border-gray-800 text-[10px] text-gray-500 uppercase">
          Powered by Gemini 3.1 Flash
        </div>
      </aside>

      {/* CHAT AREA */}
      <main className="flex-1 flex flex-col relative">
        {/* Header */}
        <header className="h-20 border-b bg-white flex items-center justify-between px-8">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
              {selectedPersona.id[0]}
            </div>
            <div>
              <h2 className="font-bold">{selectedPersona.id} Singh</h2>
              <p className="text-xs text-gray-500">{selectedPersona.desc}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            <span className="text-[10px] font-bold text-green-600 uppercase tracking-tighter">System Online</span>
          </div>
        </header>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6 scroll-smooth">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[70%] p-4 rounded-2xl ${
                m.role === "user" 
                ? "bg-blue-600 text-white shadow-md rounded-tr-none" 
                : "bg-white border text-gray-800 shadow-sm rounded-tl-none"
              }`}>
                {/* THIS IS THE FIX: ReactMarkdown renders the bold/lists */}
                <div className="markdown-content">
                  <ReactMarkdown>{m.content}</ReactMarkdown>
                </div>
              </div>
            </div>
          ))}
          {loading && <div className="text-xs text-gray-400 italic px-4">Mentor is typing...</div>}
        </div>

        {/* Input Bar */}
        <div className="p-8 bg-white border-t">
          <form onSubmit={sendMessage} className="relative max-w-4xl mx-auto">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask ${selectedPersona.id} anything...`}
              className="w-full p-4 pr-16 bg-gray-100 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all outline-none"
            />
            <button 
              type="submit"
              className="absolute right-2 top-2 bottom-2 px-6 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
            >
              Send
            </button>
          </form>
          <p className="text-center text-[10px] text-gray-400 mt-4 uppercase tracking-widest">
            Experimental AI Bot • Scaler Academy Submission
          </p>
        </div>
      </main>

      <style jsx global>{`
        .markdown-content p { margin-bottom: 0.5rem; }
        .markdown-content strong { font-weight: 700; color: inherit; }
        .markdown-content ul { list-style-type: disc; padding-left: 1.5rem; margin-bottom: 0.5rem; }
        .markdown-content ol { list-style-type: decimal; padding-left: 1.5rem; margin-bottom: 0.5rem; }
      `}</style>
    </div>
  );
}