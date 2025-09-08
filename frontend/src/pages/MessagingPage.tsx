import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../AuthContext';

const MessagingPage: React.FC = () => {
  const { user } = useAuth();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [message, setMessage] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [conversations, setConversations] = useState([
    { id: '1', name: 'John Doe', lastMessage: 'Hello there!', unread: 2 },
    { id: '2', name: 'Jane Smith', lastMessage: 'When is the next meeting?', unread: 0 },
    { id: '3', name: 'Team Alpha', lastMessage: 'Project updates', unread: 5 },
  ]);

  const [messages, setMessages] = useState<{[key: string]: Array<{id: string, sender: string, text: string, timestamp: Date}>}>({
    '1': [
      { id: 'm1', sender: 'John Doe', text: 'Hello there!', timestamp: new Date('2025-09-07T10:30:00') },
      { id: 'm2', sender: user?.name || 'Me', text: 'Hi John! How are you?', timestamp: new Date('2025-09-07T10:32:00') },
      { id: 'm3', sender: 'John Doe', text: 'I\'m doing great! How about you?', timestamp: new Date('2025-09-07T10:35:00') }
    ],
    '2': [
      { id: 'm4', sender: 'Jane Smith', text: 'When is the next meeting?', timestamp: new Date('2025-09-06T15:20:00') },
      { id: 'm5', sender: user?.name || 'Me', text: 'It\'s scheduled for tomorrow at 2 PM.', timestamp: new Date('2025-09-06T15:25:00') }
    ],
    '3': [
      { id: 'm6', sender: 'Alex', text: 'Project updates', timestamp: new Date('2025-09-05T09:10:00') },
      { id: 'm7', sender: 'Sarah', text: 'I\'ve completed the UI design.', timestamp: new Date('2025-09-05T09:15:00') },
      { id: 'm8', sender: user?.name || 'Me', text: 'Great work! I\'ll review it today.', timestamp: new Date('2025-09-05T09:20:00') }
    ]
  });

  const handleSendMessage = () => {
    if (message.trim() === '' || !selectedConversation) return;

    const newMessage = {
      id: `m${Date.now()}`,
      sender: user?.name || 'Me',
      text: message,
      timestamp: new Date()
    };

    setMessages(prev => ({
      ...prev,
      [selectedConversation]: [...(prev[selectedConversation] || []), newMessage]
    }));

    setConversations(prev => prev.map(conv =>
      conv.id === selectedConversation
        ? { ...conv, lastMessage: message, unread: 0 }
        : conv
    ));

    setMessage('');
  };

  const startNewConversation = () => {
    alert('This feature will be implemented with the backend integration');
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    setTimeout(() => {
      scrollToBottom();
    }, 100);
  }, [messages, selectedConversation]);

  useEffect(() => {
    const inputElement = document.querySelector('.message-input') as HTMLInputElement;
    if (inputElement && selectedConversation) {
      inputElement.focus();
    }
  }, [selectedConversation]);

  return (
    <div className="messaging-page">
      <div className="conversations-panel">
        <div className="conversations-header">
          <h2>Conversations</h2>
          <button className="new-message-btn" onClick={startNewConversation}>
            <i className="fa-solid fa-plus"></i> New Message
          </button>
        </div>
        <div className="conversations-list">
          {conversations.map(conv => (
            <div
              key={conv.id}
              className={`conversation-item ${selectedConversation === conv.id ? 'active' : ''}`}
              onClick={() => setSelectedConversation(conv.id)}
            >
              <div className="conversation-avatar">
                <i className="fa-solid fa-user"></i>
              </div>
              <div className="conversation-details">
                <div className="conversation-name">{conv.name}</div>
                <div className="conversation-preview">{conv.lastMessage}</div>
              </div>
              {conv.unread > 0 && (
                <div className="unread-badge">{conv.unread}</div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="chat-panel">
        {!selectedConversation ? (
          <div className="no-conversation-selected">
            <i className="fa-solid fa-comments fa-3x"></i>
            <p>Select a conversation or start a new one</p>
          </div>
        ) : (
          <>
            <div className="chat-header">
              <h3>{conversations.find(c => c.id === selectedConversation)?.name}</h3>
            </div>
            <div className="messages-container">
              {messages[selectedConversation]?.map(msg => (
                <div
                  key={msg.id}
                  className={`message ${msg.sender === (user?.name || 'Me') ? 'own-message' : 'other-message'}`}
                >
                  <div className="message-content">
                    {msg.sender !== (user?.name || 'Me') && (
                      <div className="message-sender">{msg.sender}</div>
                    )}
                    <div className="message-text">{msg.text}</div>
                    <div className="message-time">
                      {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <div className="message-input-container">
              <input
                type="text"
                className="message-input"
                placeholder="Type a message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
              />
              <button className="send-button" onClick={handleSendMessage}>
                <i className="fa-solid fa-paper-plane"></i>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MessagingPage;
