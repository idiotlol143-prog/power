
import React, { useRef, useEffect, useState } from "react";
import { useChat } from "./ChatContext";
import { useAuth } from "../../AuthContext";

const ChatWindow = () => {
  const { messages, sendMessage, updateMessage, deleteMessage, loading, error, setError, selectedUser } = useChat();
  const { user: loggedInUser } = useAuth();
  const [input, setInput] = useState("");
  const [editMessageId, setEditMessageId] = useState(null);
  const messagesEndRef = useRef(null);

  const [popupMessageId, setPopupMessageId] = useState(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Close popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popupMessageId && !event.target.closest('.message-popup')) {
        setPopupMessageId(null);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [popupMessageId]);

  if (!selectedUser) {
    return (
      <div className="flex-1 flex items-center justify-center bg-black text-gray-400">
        <span>Select a user to start messaging</span>
      </div>
    );
  }

  const handleSend = (e) => {
    e.preventDefault();
    if (input.trim() === "") return;
    if (!loggedInUser) return;

    if (editMessageId) {
      // Editing existing message
      updateMessage(editMessageId, { content: input, sender: loggedInUser.username || loggedInUser.name })
        .then(() => {
          setEditMessageId(null);
          setInput("");
        })
        .catch((err) => {
          console.error(err);
          setError(err);
        });
    } else {
      // Sending new message
      sendMessage({ 
        sender: loggedInUser.username || loggedInUser.name, 
        content: input,
        timestamp: new Date().toISOString()
      });
      setInput("");
    }
  };

  // Show both sent and received messages between logged-in user and selected user
  const currentUsername = loggedInUser?.username || loggedInUser?.name;
  const selectedUsername = selectedUser?.username || selectedUser?.name;
  const chatMessages = messages
    .filter(
      (msg) =>
        (msg.sender === currentUsername && msg.recipient === selectedUsername) ||
        (msg.sender === selectedUsername && msg.recipient === currentUsername) ||
        // fallback for systems without recipient field: show all between these two users
        (msg.sender === currentUsername || msg.sender === selectedUsername)
    )
    .sort((a, b) => {
      // If both have numeric ids, sort by id ascending (oldest to newest)
      if (typeof a.id === 'number' && typeof b.id === 'number') {
        return a.id - b.id;
      }
      // Otherwise, fallback to original order
      return 0;
    });

  const handleMessageClick = (msgId) => {
    setPopupMessageId(popupMessageId === msgId ? null : msgId);
  };

  const handleEditClick = (msg) => {
    setEditMessageId(msg.id);
    setInput(msg.content);
    setPopupMessageId(null);
  };

  const handleDeleteClick = (msgId) => {
    deleteMessage(msgId);
    setPopupMessageId(null);
  };

  return (
    <div className="flex flex-col h-full bg-black">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-800 bg-gray-900 flex items-center">
        <div className="w-10 h-10 rounded-full bg-gray-700 mr-3 overflow-hidden flex-shrink-0">
          <img
            src={selectedUser.profileImage || `https://ui-avatars.com/api/?name=${selectedUser.username || selectedUser.name}&background=random`}
            alt={selectedUser.username || selectedUser.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = `https://ui-avatars.com/api/?name=${selectedUser.username || selectedUser.name}&background=random`;
            }}
          />
        </div>
        <div className="text-lg font-bold text-green-400">{selectedUser.username || selectedUser.name}</div>
      </div>
      {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.sender === (loggedInUser?.username || loggedInUser?.name)
                ? "justify-end"
                : "justify-start"
            }`}
          >
            <div
              className="relative max-w-xl rounded-lg px-4 py-2 bg-gray-800 text-white message-popup cursor-pointer"
              onClick={() => {
                if (message.sender === (loggedInUser?.username || loggedInUser?.name)) {
                  setPopupMessageId(popupMessageId === message.id ? null : message.id);
                }
              }}
            >
              {popupMessageId === message.id && message.sender === (loggedInUser?.username || loggedInUser?.name) && (
                <div 
                  className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gray-900 rounded-lg shadow-lg border-2 border-blue-500 z-50 flex flex-col gap-2 p-4 min-w-[160px]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditMessageId(message.id);
                      setInput(message.content);
                      setPopupMessageId(null);
                    }}
                    className="flex items-center gap-3 px-4 py-3 text-white hover:bg-gray-700 rounded-lg transition-all duration-150 hover:scale-105 w-full"
                  >
                    <i className="fas fa-edit text-lg"></i>
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteMessage(message.id);
                      setPopupMessageId(null);
                    }}
                    className="flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-gray-700 rounded-lg transition-all duration-150 hover:scale-105 w-full"
                  >
                    <i className="fas fa-trash-alt text-lg"></i>
                    <span>Delete</span>
                  </button>
                </div>
              )}
              <div>
                <p>{message.content}</p>
                <div className="text-xs text-gray-400 mt-1">
                  {message.timestamp ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                </div>
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      
      {/* Input */}
      <form
        onSubmit={handleSend}
        className="flex items-center px-6 py-4 border-t border-gray-800 bg-gray-900"
      >
        <input
          type="text"
          className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="Type your message and press Enter..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </form>
    </div>
  );
};

export default ChatWindow;
