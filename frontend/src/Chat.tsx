import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000');

interface Message {
  id: number;
  content: string;
  sender: { id: number; name: string };
  receiver: { id: number; name: string };
  createdAt: string;
}

const Chat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');

  useEffect(() => {
    socket.on('newMessage', (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.off('newMessage');
    };
  }, []);

  const sendMessage = () => {
    socket.emit('sendMessage', {
      senderId: 1,      // ⚠️ à remplacer par l’utilisateur connecté
      receiverId: 2,    // ⚠️ idem
      content: input,
    });
    setInput('');
  };

  return (
    <div>
      <h2>Chat</h2>
      <div>
        {messages.map((m) => (
          <div key={m.id}>
            <strong>{m.sender?.name ?? m.sender?.id}:</strong> {m.content}
          </div>
        ))}
      </div>
      <input value={input} onChange={(e) => setInput(e.target.value)} />
      <button onClick={sendMessage}>Envoyer</button>
    </div>
  );
};

export default Chat;
