import React, { useState, useRef, useEffect } from 'react';
import '../styles/ChatBot.css';

function ChatBot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { id: 1, text: 'Hello! How can I help you today?', sender: 'bot' }
    ]);
    const [inputMessage, setInputMessage] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const messagesEndRef = useRef(null);
    const abortControllerRef = useRef(null);

    const quickReplies = [
        'Book an appointment',
        'View my appointments',
        'Contact support',
        'FAQs'
    ];

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleStreamingResponse = async (userMessage) => {
        setIsStreaming(true);
        abortControllerRef.current = new AbortController();

        // Add a placeholder message for the bot's streaming response
        const botMessageId = messages.length + 2;
        setMessages(prev => [...prev, { id: botMessageId, text: '', sender: 'bot' }]);

        try {
            const response = await fetch('http://127.0.0.1:8001/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'user_id': 'user_123', // You can make this dynamic
                    'session_id': `session_${Date.now()}`,
                },
                body: JSON.stringify({
                    messages: [
                        {
                            role: 'user',
                            type: 'text',
                            content: userMessage
                        }
                    ],
                    stream: true
                }),
                signal: abortControllerRef.current.signal
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let accumulatedText = '';

            while (true) {
                const { done, value } = await reader.read();

                if (done) break;

                const chunk = decoder.decode(value);
                const lines = chunk.split('\n');

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const data = line.slice(6);

                        if (data === '[DONE]') {
                            break;
                        }

                        try {
                            const parsed = JSON.parse(data);
                            const content = parsed.choices[0]?.delta?.content;

                            if (content) {
                                accumulatedText += content;

                                // Update the bot message with accumulated text
                                setMessages(prev =>
                                    prev.map(msg =>
                                        msg.id === botMessageId
                                            ? { ...msg, text: accumulatedText }
                                            : msg
                                    )
                                );
                            }
                        } catch (e) {
                            console.error('Error parsing chunk:', e);
                        }
                    }
                }
            }
        } catch (error) {
            if (error.name === 'AbortError') {
                console.log('Stream aborted');
            } else {
                console.error('Error streaming response:', error);
                setMessages(prev =>
                    prev.map(msg =>
                        msg.id === botMessageId
                            ? { ...msg, text: 'Sorry, there was an error processing your request.' }
                            : msg
                    )
                );
            }
        } finally {
            setIsStreaming(false);
            abortControllerRef.current = null;
        }
    };

    const handleSendMessage = () => {
        if (inputMessage.trim() === '' || isStreaming) return;

        const newMessage = {
            id: messages.length + 1,
            text: inputMessage,
            sender: 'user'
        };

        setMessages(prev => [...prev, newMessage]);

        // Use AI agent for response
        handleStreamingResponse(inputMessage);

        setInputMessage('');
    };

    const handleQuickReply = (reply) => {
        if (isStreaming) return;

        const newMessage = {
            id: messages.length + 1,
            text: reply,
            sender: 'user'
        };
        setMessages(prev => [...prev, newMessage]);

        // Use AI agent for quick replies too
        handleStreamingResponse(reply);
    };

    return (
        <div className={`chatbot-container ${isOpen ? 'open' : ''}`}>
            <button
                className="chatbot-toggle"
                onClick={() => setIsOpen(!isOpen)}
            >
                {isOpen ? '✕' : '💬'}
            </button>

            {isOpen && (
                <div className="chatbot-window">
                    <div className="chatbot-header">
                        <h3>MediCare AI Assistant</h3>
                        <span className="status-indicator">● {isStreaming ? 'Thinking...' : 'Online'}</span>
                    </div>

                    <div className="chatbot-messages">
                        {messages.map(msg => (
                            <div key={msg.id} className={`message ${msg.sender}`}>
                                <div className="message-bubble">
                                    {msg.text}
                                    {msg.sender === 'bot' && msg.text === '' && isStreaming && (
                                        <span className="typing-indicator">●●●</span>
                                    )}
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="quick-replies">
                        {quickReplies.map((reply, index) => (
                            <button
                                key={index}
                                className="quick-reply-btn"
                                onClick={() => handleQuickReply(reply)}
                                disabled={isStreaming}
                            >
                                {reply}
                            </button>
                        ))}
                    </div>

                    <div className="chatbot-input">
                        <input
                            type="text"
                            placeholder={isStreaming ? "AI is responding..." : "Type your message..."}
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                            disabled={isStreaming}
                        />
                        <button
                            onClick={handleSendMessage}
                            disabled={isStreaming}
                        >
                            {isStreaming ? '...' : 'Send'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ChatBot;
