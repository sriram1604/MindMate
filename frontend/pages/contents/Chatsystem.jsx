import { useState, useEffect, useRef } from "react";
import BotPopup from "../chat/BotPopup.jsx";
import BotProfileModal from "../chat/BotProfileModal.jsx";
import { FaTrash, FaPencilAlt } from "react-icons/fa";
import { IoMdCloseCircle } from "react-icons/io";
import { useNavigate } from "react-router-dom";

export default function ChatApp() {
  const navigate = useNavigate();
  const [bot, setBot] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [chats, setChats] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [message, setMessage] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const scrollRef = useRef(null);

  const [sidebarWidth, setSidebarWidth] = useState(250);
  const [isResizing, setIsResizing] = useState(false);

  // ✅ Always assign clean IDs (1..n)
  const normalizeChatIds = (chatsArray) =>
    chatsArray.map((c, i) => ({ ...c, id: i + 1 }));

  useEffect(() => {
    const fetchBot = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/bots", {
          credentials: "include",
        });
        const data = await res.json();
        if (!data || Object.keys(data).length === 0) setShowPopup(true);
        else setBot(data);
      } catch (err) {
        console.error(err);
        setShowPopup(true);
      }
    };
    fetchBot();
  }, []);

  useEffect(() => {
      const savedChats = localStorage.getItem("allChats");
      if (savedChats) {
        try {
          const parsed = JSON.parse(savedChats);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const normalized = normalizeChatIds(parsed);
            setChats(normalized);
            // ✅ Keep last selected chat, or default to first one
            setCurrentChatId(normalized.find(c => c.id === currentChatId)?.id || normalized[0].id);
            return;
          }
        } catch (e) {
          console.error("Failed to parse chats from localStorage", e);
        }
      }
      // Fallback → create very first chat if nothing in storage
      createFirstChat();
    }, []);


  const createFirstChat = () => {
    const firstChat = {
      id: 1,
      name: "Chat 1",
      date: new Date().toLocaleString(),
      messages: [],
    };
    setChats([firstChat]);
    setCurrentChatId(firstChat.id);
  };

  useEffect(() => {
    localStorage.setItem("allChats", JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    if (scrollRef.current)
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
  }, [currentChatId, chats]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isResizing) {
        const newWidth = e.clientX;
        if (newWidth >= 150 && newWidth <= 500) setSidebarWidth(newWidth);
      }
    };
    const handleMouseUp = () => setIsResizing(false);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing]);

  const currentChat = chats.find((c) => c.id === currentChatId);

  const handleNewChat = () => {
    const newChat = {
      id: chats.length + 1,
      name: `Chat ${chats.length + 1}`,
      date: new Date().toLocaleString(),
      messages: [],
    };
    const updated = normalizeChatIds([newChat, ...chats]);
    setChats(updated);
    setCurrentChatId(newChat.id);
  };

  const handleSend = async () => {
    if (!message.trim() || !currentChatId) return;
    const chatIndex = chats.findIndex((c) => c.id === currentChatId);
    if (chatIndex === -1) return;

    const newMsg = {
      role: "user",
      parts: [{ text: message }],
      time: new Date().toLocaleTimeString(),
    };
    const updatedChats = [...chats];
    updatedChats[chatIndex].messages.push(newMsg);
    setChats(updatedChats);
    setMessage("");

    try {
      const res = await fetch("http://localhost:5000/api/bots/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          message,
          history: updatedChats[chatIndex].messages,
        }),
      });
      const data = await res.json();
      const botMsg = {
        role: "bot",
        parts: [{ text: data.reply }],
        time: new Date().toLocaleTimeString(),
      };
      updatedChats[chatIndex].messages.push(botMsg);
      setChats([...updatedChats]);
    } catch (err) {
      console.error("Chat error:", err);
    }
  };

  const handleCreateBot = async (botData) => {
    const res = await fetch("http://localhost:5000/api/bots/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(botData),
    });
    const newBot = await res.json();
    setBot(newBot);
    setShowPopup(false);
    handleNewChat();
  };

  const handleUpdateBot = async (botData, createNewChat = false) => {
    const res = await fetch("http://localhost:5000/api/bots/update", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(botData),
    });
    const updatedBot = await res.json();
    setBot(updatedBot);
    setShowProfile(false);
    if (createNewChat) handleNewChat();
  };

  if (showPopup)
    return (
      <BotPopup
        onCreate={handleCreateBot}
        onClose={() => setShowPopup(false)}
      />
    );


  return (
    <div className="flex h-screen bg-base-100 relative">
      
     
      {showHistory && (
        <div
          className="bg-base-100 shadow-lg flex flex-col p-4 space-y-2 relative"
          style={{ width: sidebarWidth, minWidth: 150, maxWidth: 500 }}
        >
         
          <div
            className="absolute top-0 right-0 h-full w-1 cursor-ew-resize"
            onMouseDown={() => setIsResizing(true)}
          />
          <button
            onClick={() => navigate(-1)}
            className="relative px-4 py-3 bg-secondary text-white font-semibold rounded-lg shadow-lg 
                      overflow-hidden group transition-all duration-300"
          >
            
            <span className="absolute inset-0 bg-primary scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-400"></span>

            
            <span className="relative">&larr; Back</span>
          </button>
          
          <div className="flex justify-between items-center mb-2">
            <h2 className="font-bold text-lg">Chat History</h2>
            <button
              className="text-gray-600 hover:text-black"
              onClick={() => setShowHistory(false)}
            >
              <IoMdCloseCircle />
            </button>
          </div>
          
          <button
            className="relative px-4 py-3 bg-primary text-white font-semibold rounded-lg shadow-lg 
                      overflow-hidden group transition-all duration-300"
            onClick={handleNewChat}
          >
            <span className="absolute inset-0 bg-secondary scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-400"></span>

            
            <span className="relative"> + New Chat</span>
          </button>
          
          <div className="flex-1 overflow-y-auto space-y-2">
            {chats.map((chat) => (
              <div
                key={chat.id}
                className={`p-2 rounded cursor-pointer ${
                  chat.id === currentChatId ? "bg-blue-200" : "bg-gray-100"
                }`}
              >
                <div className="flex justify-between items-center">
                  <div
                    onClick={() => setCurrentChatId(chat.id)}
                    className="flex-1"
                  >
                    <div className="text-sm font-bold text-black">{chat.name}</div>
                    <div className="text-xs truncate text-black">
                      {chat.messages.at(-1)?.parts[0].text || "Start Chat..."}
                    </div>
                    <div className="text-xs text-black">{chat.date}</div>
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => {
                        const newName = prompt(
                          "Enter new chat name:",
                          chat.name
                        );
                        if (!newName) return;
                        setChats((prevChats) =>
                          prevChats.map((c) =>
                            c.id === chat.id ? { ...c, name: newName } : c
                          )
                        );
                      }}
                      className="text-blue-600 hover:text-blue-800 text-xs hover:cursor-pointer"
                    >
                      <FaPencilAlt />
                    </button>
                    <button
                      onClick={() => {
                        setChats((prevChats) => {
                          const filtered = prevChats.filter(
                            (c) => c.id !== chat.id
                          );
                          if (currentChatId === chat.id) {
                            if (filtered.length > 0)
                              setCurrentChatId(filtered[0].id);
                            else setCurrentChatId(null);
                          }
                          return filtered;
                        });
                      }}
                      className="text-red-600 hover:text-red-800 hover:cursor-pointer text-xs"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      
      <div className="flex flex-col flex-1">
        
        <div className="flex items-center justify-between bg-base p-2 shadow">
          <div className="flex items-center space-x-2">
            {!showHistory && (
              <button
                className="text-gray-600 hover:text-black text-xl"
                onClick={() => setShowHistory(true)}
              >
                →
              </button>
            )}
            <img
              src={bot?.avatar_url}
              className="w-10 h-10 rounded-full cursor-pointer"
              onClick={() => setShowProfile(true)}
            />
            <div>
              <h2 className="font-bold">{bot?.bot_name}</h2>
              <span className="text-sm text-gray-500">
                {bot?.language} - {bot?.settings?.persona}
              </span>
            </div>
          </div>
          <button
            className="ml-2 text-gray-600 hover:text-black"
            onClick={() => setShowProfile(true)}
          >
            ⚙️
          </button>
        </div>

        
        <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-base">
          {currentChat?.messages.map((chat, idx) => (
            <div
              key={idx}
              className={`p-2 rounded-lg max-w-xs ${
                chat.role === "user"
                  ? "bg-primary text-white ml-auto"
                  : "bg-gray-300 text-black"
              }`}
            >
              {chat.parts[0].text}{" "}
              <span className={`text-xs ml-1 ${
                chat.role === "user" ? "text-white" : "text-secondary"
              }`}>{chat.time}</span>
            </div>
          ))}
          <div ref={scrollRef}></div>
        </div>

        
        <div className="p-3 bg-base flex justify-center items-center mb-14 shadow-inner">
          <div className="flex items-center space-x-2 w-full max-w-3xl">
            <textarea
              className="flex-1 border rounded-full px-4 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-400 max-h-40 overflow-y-auto"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = e.target.scrollHeight + "px";
              }}
              placeholder="Type a message..."
              rows={1}
            />
            <button
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-full text-sm"
              onClick={handleSend}
            >
              Send
            </button>
          </div>
        </div>

        {showProfile && (
          <BotProfileModal
            bot={bot}
            onUpdate={handleUpdateBot}
            onClose={() => setShowProfile(false)}
          />
        )}
      </div>
    </div>
  );
}
