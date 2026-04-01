import React, { useState, useEffect, useRef } from 'react';

const Chatbox = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Hello! Welcome to Serenity Resorts. How can I help you today?", isBot: true }
  ]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  const toggleChatbox = () => {
    setIsOpen(!isOpen);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMsg = { text: inputValue, isBot: false };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');

    try {
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message: userMsg.text })
      });
      const data = await response.json();
      
      setMessages((prev) => [...prev, { text: data.response, isBot: true }]);
    } catch (error) {
      console.error("Error communicating with chat API:", error);
      setMessages((prev) => [...prev, { text: "Sorry, I'm having trouble connecting to my service right now.", isBot: true }]);
    }
  };

  return (
    <div className={`chatbox-container ${isOpen ? 'open' : ''}`}>
      {isOpen && (
        <div className="chatbox-window">
          <div className="chatbox-header">
            <h4>Serenity Assistant</h4>
            <button className="chatbox-close" onClick={toggleChatbox}>&times;</button>
          </div>
          
          <div className="chatbox-messages">
            {messages.map((msg, index) => (
              <div key={index} className={`message ${msg.isBot ? 'bot' : 'user'}`}>
                <div className="message-bubble">{msg.text}</div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <form className="chatbox-input" onSubmit={handleSendMessage}>
            <input 
              type="text" 
              placeholder="Type your message..." 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            <button type="submit">Send</button>
          </form>
        </div>
      )}
      
      {!isOpen && (
        <button className="chatbox-toggle" onClick={toggleChatbox}>
          <span className="chat-icon">💬</span>
        </button>
      )}
    </div>
  );
};

export default Chatbox;
