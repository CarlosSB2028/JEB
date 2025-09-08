import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import axios from 'axios';

const MessagingPage: React.FC = () => {
  const { user } = useAuth();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [message, setMessage] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [userConversations, setUserConversations] = useState<any>(null);

  const [conversations, setConversations] = useState<Array<{ id: string, name: string, lastMessage: string, unread: number }>>([]);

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
          }));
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
    // Fetch messages for the selected conversation
    fetch(`http://localhost:3000/messages/conversation/${user.id}/${selectedConversation}`)
      .then(res => res.json())
      .then(data => {
        // Map backend messages to local format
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

    const newMessage = {
      id: `m${Date.now()}`,
      sender: String(user?.id),
      senderName: user?.name || 'Me',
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

    axios.post('http://localhost:3000/messages', {
      senderId: user?.id,
      receiverId: parseInt(selectedConversation),
      content: message
    }).catch(err => {
      console.error('Error sending message:', err);
    });
    console.log('Message sent from:', user?.name, 'to conversation ID:', selectedConversation, 'Content:', message);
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
