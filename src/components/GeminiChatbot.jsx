import { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';

const GeminiChatbot = ({ user }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content: 'Hello! I\'m your CommunityOne AI assistant. I can help you with:\n\n• Blood donation information\n• Health & ASHA services\n• Food bank assistance\n• Emergency alerts\n• Lost & found items\n• Road infrastructure issues\n• Government schemes\n\nHow can I assist you today?'
        }
    ]);
    const [inputMessage, setInputMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const chatContainerRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!inputMessage.trim() || isLoading) return;

        const userMessage = inputMessage.trim();
        setInputMessage('');

        // Add user message to chat
        const newMessages = [...messages, { role: 'user', content: userMessage }];
        setMessages(newMessages);
        setIsLoading(true);

        try {
            // Send to backend API
            const response = await fetch('http://localhost:3001/api/chat/gemini', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: userMessage,
                    userId: user?.uid || 'guest',
                    conversationHistory: newMessages.slice(-10) // Send last 10 messages for context
                })
            });

            const data = await response.json();

            if (data.success) {
                setMessages([...newMessages, { role: 'assistant', content: data.response }]);
            } else {
                setMessages([...newMessages, {
                    role: 'assistant',
                    content: 'Sorry, I encountered an error. Please try again.'
                }]);
            }
        } catch (error) {
            console.error('Chat error:', error);
            setMessages([...newMessages, {
                role: 'assistant',
                content: 'Sorry, I\'m having trouble connecting. Please check your internet connection and try again.'
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const clearChat = () => {
        setMessages([
            {
                role: 'assistant',
                content: 'Chat cleared! How can I help you?'
            }
        ]);
    };

    const suggestedQuestions = [
        'How do I register as a blood donor?',
        'What health services are available?',
        'How can I report a road issue?',
        'Tell me about food bank services',
    ];

    const handleSuggestedQuestion = (question) => {
        setInputMessage(question);
    };

    return (
        <>
            {/* Floating Chat Button */}
            {!isOpen && (
                <button
                    className="chatbot-button"
                    onClick={() => setIsOpen(true)}
                    aria-label="Open chat"
                >
                    <span className="chatbot-icon">💬</span>
                    <span className="chatbot-pulse"></span>
                </button>
            )}

            {/* Chat Window */}
            {isOpen && (
                <div className="chatbot-window">
                    {/* Header */}
                    <div className="chatbot-header">
                        <div className="flex items-center gap-3">
                            <div className="chatbot-avatar">
                                <span>🤖</span>
                            </div>
                            <div>
                                <h3 className="chatbot-title">CommunityOne AI</h3>
                                <p className="chatbot-status">
                                    <span className="status-dot"></span>
                                    Online
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button
                                className="chatbot-header-btn"
                                onClick={clearChat}
                                title="Clear chat"
                            >
                                🗑️
                            </button>
                            <button
                                className="chatbot-header-btn"
                                onClick={() => setIsOpen(false)}
                                title="Close chat"
                            >
                                ✕
                            </button>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="chatbot-messages" ref={chatContainerRef}>
                        {messages.map((message, index) => (
                            <div
                                key={index}
                                className={`chatbot-message ${message.role === 'user' ? 'user-message' : 'assistant-message'}`}
                            >
                                {message.role === 'assistant' && (
                                    <div className="message-avatar">🤖</div>
                                )}
                                <div className="message-content">
                                    <p style={{ whiteSpace: 'pre-wrap' }}>{message.content}</p>
                                </div>
                                {message.role === 'user' && (
                                    <div className="message-avatar user-avatar">
                                        {user?.name?.charAt(0).toUpperCase() || '👤'}
                                    </div>
                                )}
                            </div>
                        ))}

                        {isLoading && (
                            <div className="chatbot-message assistant-message">
                                <div className="message-avatar">🤖</div>
                                <div className="message-content">
                                    <div className="typing-indicator">
                                        <span></span>
                                        <span></span>
                                        <span></span>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Suggested Questions */}
                    {messages.length <= 1 && (
                        <div className="chatbot-suggestions">
                            <p className="suggestions-title">Suggested questions:</p>
                            <div className="suggestions-grid">
                                {suggestedQuestions.map((question, index) => (
                                    <button
                                        key={index}
                                        className="suggestion-chip"
                                        onClick={() => handleSuggestedQuestion(question)}
                                    >
                                        {question}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Input */}
                    <form className="chatbot-input-container" onSubmit={sendMessage}>
                        <input
                            type="text"
                            className="chatbot-input"
                            placeholder="Type your message..."
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                            disabled={isLoading}
                        />
                        <button
                            type="submit"
                            className="chatbot-send-btn"
                            disabled={!inputMessage.trim() || isLoading}
                        >
                            <span>➤</span>
                        </button>
                    </form>
                </div>
            )}
        </>
    );
};

GeminiChatbot.propTypes = {
    user: PropTypes.shape({
        uid: PropTypes.string,
        name: PropTypes.string,
        email: PropTypes.string,
    }),
};

export default GeminiChatbot;
