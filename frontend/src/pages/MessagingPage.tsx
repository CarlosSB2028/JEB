import React, { useState, useRef, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '../AuthContext';
import axios from 'axios';

let socket: Socket | null = null;

const SOCKET_URL = 'http://localhost:3000'; // Adjust if backend runs elsewhere

const MessagingPage: React.FC = () => {
  const { user } = useAuth();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [message, setMessage] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [userConversations, setUserConversations] = useState<any>(null);
  const [conversations, setConversations] = useState<Array<{ id: string, name: string, lastMessage: string, unread: number }>>([]);

  // Popup state
  const [showPopup, setShowPopup] = useState(false);
  const [searchName, setSearchName] = useState('');
  const [searchResults, setSearchResults] = useState<Array<{id: number, name: string, email: string}>>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');

  // --- SOCKET.IO REAL-TIME LOGIC ---
  useEffect(() => {
    if (!user?.id) return;
    if (!socket) {
      socket = io(SOCKET_URL);
      socket.on('connect', () => {
        console.log('[SOCKET] Connected to server:', socket?.id);
        socket?.emit('join', user.id);
        console.log('[SOCKET] Sent join event for user:', user.id);
      });
    } else {
      socket.emit('join', user.id);
      console.log('[SOCKET] Sent join event for user:', user.id);
    }

    // Listen for newMessage event
    socket.on('newMessage', (msg: any) => {
      console.log('[SOCKET] Received newMessage event:', msg);
      // Determine the other user's ID in the conversation
      const otherId = String(msg.sender.id === user.id ? msg.receiver.id : msg.sender.id);
      setMessages(prev => {
        const updated = {
          ...prev,
          [otherId]: [...(prev[otherId] || []), {
            id: String(msg.id),
            sender: String(msg.sender.id),
            senderName: msg.sender.name || 'Unknown',
            text: msg.content,
            timestamp: new Date(msg.createdAt || Date.now()),
          }],
        };
        return updated;
      });
    });

    return () => {
      socket?.off('newMessage');
      // Optionally disconnect socket on unmount
      // socket?.disconnect();
    };
  }, [user?.id]);

  // --- END SOCKET.IO LOGIC ---

  useEffect(() => {
    if (!user?.id) return;
    fetch(`http://localhost:3000/messages/convs/${user.id}`)
      .then(res => res.json())
      .then(data => {
        setUserConversations(data);
        const mappedConvs = (data || [])
          .filter((conv: any) => String(conv.id) !== String(user.id))
          .map((conv: any) => ({
            id: String(conv.id),
            name: conv.name || conv.participantName || 'Unknown',
            lastMessage: 'Loading...',
            unread: conv.unreadCount || 0,
          }))
          .reverse();
        setConversations(mappedConvs);

        (data || [])
          .filter((conv: any) => String(conv.id) !== String(user.id))
          .forEach((conv: any) => {
            fetch(`http://localhost:3000/messages/lastmsg/${user.id}/${conv.id}`)
              .then(res => res.json())
              .then(msgData => {
                setConversations(prev =>
                  prev.map(c =>
                    c.id === String(conv.id)
                      ? { ...c, lastMessage: msgData?.content || 'No messages yet' }
                      : c
                  )
                );
              })
              .catch(() => {
                setConversations(prev =>
                  prev.map(c =>
                    c.id === String(conv.id)
                      ? { ...c, lastMessage: 'No messages yet' }
                      : c
                  )
                );
              });
          });
      })
      .catch(err => {
        console.error('Error fetching conversation:', err);
      });
  }, [user?.id]);

  const [messages, setMessages] = useState<{[key: string]: Array<{id: string, sender: string, text: string, timestamp: Date}>}>({});

  useEffect(() => {
    if (!selectedConversation || !user?.id) return;
    fetch(`http://localhost:3000/messages/conversation/${user.id}/${selectedConversation}`)
      .then(res => res.json())
      .then(data => {
        const mappedMsgs = (data || []).map((msg: any) => ({
          id: String(msg.id),
          sender: msg.senderId !== undefined ? String(msg.senderId) : (msg.sender || 'Unknown'),
          senderName: msg.senderName || msg.sender || 'Unknown',
          text: msg.content || msg.text || '',
          timestamp: new Date(msg.timestamp || msg.createdAt || Date.now()),
        }));
        setMessages(prev => ({
          ...prev,
          [selectedConversation]: mappedMsgs,
        }));
      })
      .catch(err => {
        console.error('Error fetching messages:', err);
      });
  }, [selectedConversation, user?.id]);

  const handleSendMessage = () => {
    if (message.trim() === '' || !selectedConversation) return;

    // Send via socket.io for real-time
    if (socket && socket.connected) {
      socket.emit('sendMessage', {
        senderId: user?.id,
        receiverId: parseInt(selectedConversation),
        content: message,
      });
      console.log('[SOCKET] Sent sendMessage event:', {
        senderId: user?.id,
        receiverId: parseInt(selectedConversation),
        content: message,
      });
    }

    // Also persist via HTTP POST (optional, for DB sync)
    axios.post('http://localhost:3000/messages', {
      senderId: user?.id,
      receiverId: parseInt(selectedConversation),
      content: message
    }).catch(err => {
      console.error('Error sending message:', err);
    });

    setMessage('');
    // UI will update on newMessage event
  };

  // Popup logic
  const startNewConversation = () => {
    setShowPopup(true);
    setSearchName('');
    setSearchResults([]);
    setSearchError('');
  };

  // Real-time search effect
  useEffect(() => {
    if (!showPopup) return;
    if (searchName.trim().length === 0) {
      setSearchResults([]);
      setSearchError('');
      console.log('Search name is empty, clearing results.');
      return;
    }
    setSearchLoading(true);
    setSearchError('');
    const timeout = setTimeout(async () => {
      try {
        console.log('Searching users with name:', searchName);
        const res = await fetch(`http://localhost:3000/users/search/${searchName}`);
        const data = await res.json();
        console.log('Raw search response:', data);
        const users = Array.isArray(data) ? data : [];
        console.log('Search results:', users);
        setSearchResults(users);
        if (users.length === 0) setSearchError('No users found.');
      } catch (err) {
        setSearchError('Error searching users.');
        setSearchResults([]);
        console.error('Error fetching users for conversation:', err);
      }
      setSearchLoading(false);
    }, 300);

    return () => clearTimeout(timeout);
  }, [searchName, showPopup]);

  const handleSelectUser = (userObj: {id: number, name: string, email: string}) => {
    setShowPopup(false);
    setSelectedConversation(String(userObj.id));
    setConversations(prev => {
      if (prev.some(c => c.id === String(userObj.id))) return prev;
      return [
        { id: String(userObj.id), name: userObj.name, lastMessage: '', unread: 0 },
        ...prev
      ];
    });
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
        </div>
        <button className="new-message-btn" onClick={startNewConversation}>
          <i className="fa-solid fa-plus"></i> New Message
        </button>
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
                  className={`message ${msg.sender === String(user?.id) ? 'own-message' : 'other-message'}`}
                >
                  <div className="message-content">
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

      {showPopup && (
        <div className="popup-overlay">
          <div className="popup-content">
            <h3>Start New Conversation</h3>
            <input
              type="text"
              className="search-input"
              placeholder="Enter name..."
              value={searchName}
              onChange={e => setSearchName(e.target.value)}
              autoFocus
            />
            {searchLoading && <div className="search-status loading">Searching...</div>}
            {searchError && <div className="search-status error">{searchError}</div>}
            <ul>
              {searchResults.map(u => (
                <li key={u.id} onClick={() => handleSelectUser(u)}>
                  <strong>{u.name}</strong> <span>({u.email})</span>
                </li>
              ))}
            </ul>
            <button onClick={() => setShowPopup(false)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessagingPage;
