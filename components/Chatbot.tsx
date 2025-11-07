
import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '../types';
import { streamChatResponse } from '../services/geminiService';
import { SendIcon, UserIcon, BotIcon } from './Icon';

export const Chatbot: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  const handleSend = async () => {
    if (input.trim() === '' || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    let fullResponse = '';
    const modelMessage: ChatMessage = { role: 'model', text: '' };
    setMessages(prev => [...prev, modelMessage]);

    try {
        const stream = streamChatResponse(messages, input);
        for await (const chunk of stream) {
            fullResponse += chunk;
            setMessages(prev => {
                const newMessages = [...prev];
                const lastMessage = newMessages[newMessages.length - 1];
                if (lastMessage && lastMessage.role === 'model') {
                    lastMessage.text = fullResponse;
                }
                return newMessages;
            });
        }
    } catch (error) {
        console.error('Chat error:', error);
        setMessages(prev => {
             const newMessages = [...prev];
             const lastMessage = newMessages[newMessages.length - 1];
             if (lastMessage && lastMessage.role === 'model') {
                lastMessage.text = 'Lo siento, encontré un error. Por favor, inténtalo de nuevo.';
             }
             return newMessages;
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)] max-w-3xl mx-auto bg-base-200 rounded-lg shadow-xl overflow-hidden mt-6">
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
            {msg.role === 'model' && (
                <div className="w-8 h-8 rounded-full bg-brand-primary flex items-center justify-center flex-shrink-0">
                    <BotIcon className="w-5 h-5 text-white" />
                </div>
            )}
            <div className={`max-w-md md:max-w-lg p-3 rounded-lg ${msg.role === 'user' ? 'bg-brand-primary text-white rounded-br-none' : 'bg-base-300 text-content-100 rounded-bl-none'}`}>
              <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
            </div>
             {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-base-300 flex items-center justify-center flex-shrink-0">
                    <UserIcon className="w-5 h-5 text-content-200" />
                </div>
            )}
          </div>
        ))}
         {isLoading && messages[messages.length-1]?.role === 'model' && (
              <div className="flex items-start gap-3">
                   <div className="w-8 h-8 rounded-full bg-brand-primary flex items-center justify-center flex-shrink-0">
                        <BotIcon className="w-5 h-5 text-white" />
                    </div>
                  <div className="max-w-lg p-3 rounded-lg bg-base-300 text-content-100">
                    <div className="flex items-center space-x-1">
                      <span className="w-2 h-2 bg-content-200 rounded-full animate-pulse-fast"></span>
                      <span className="w-2 h-2 bg-content-200 rounded-full animate-pulse-fast animation-delay-200"></span>
                      <span className="w-2 h-2 bg-content-200 rounded-full animate-pulse-fast animation-delay-400"></span>
                    </div>
                  </div>
              </div>
          )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-base-300">
        <div className="flex items-center bg-base-300 rounded-lg">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Haz una pregunta culinaria..."
            className="w-full bg-transparent p-3 focus:outline-none text-content-100"
            disabled={isLoading}
          />
          <button onClick={handleSend} disabled={isLoading || input.trim() === ''} className="p-3 text-content-200 disabled:text-base-300 hover:text-brand-primary transition-colors">
            <SendIcon className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};
