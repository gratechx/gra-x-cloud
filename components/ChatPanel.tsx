
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { ChatMessage, Tab } from '../types';
import { Icon } from './Icon';
import { Spinner } from './Spinner';

interface ChatPanelProps {
  apiKey: string | undefined;
  model: 'gemini-2.5-flash' | 'gemini-2.5-flash-lite';
  title: Tab;
  systemInstruction?: string;
}

const ChatPanel: React.FC<ChatPanelProps> = ({ apiKey, model, title, systemInstruction }) => {
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);
  
  const initChat = useCallback(() => {
    if (!apiKey) {
      setError("API Key is not configured.");
      return;
    }
    try {
      const ai = new GoogleGenAI({ apiKey });
      const chatInstance = ai.chats.create({
        model: model,
        history: [],
        config: {
          systemInstruction: systemInstruction || `You are a helpful assistant running in a web browser.`,
        }
      });
      setChat(chatInstance);
      setMessages([]);
      setError(null);
    } catch (e: any) {
      setError(`Failed to initialize chat: ${e.message}`);
    }
  }, [apiKey, model, systemInstruction]);

  useEffect(() => {
    initChat();
  }, [initChat]);

  const sendMessage = async () => {
    if (!input.trim() || !chat || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', parts: [{ text: input }] };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      const result = await chat.sendMessageStream({ message: input });
      let modelResponse = '';
      
      const modelMessage: ChatMessage = { role: 'model', parts: [{ text: '' }] };
      setMessages(prev => [...prev, modelMessage]);

      for await (const chunk of result) {
        modelResponse += chunk.text;
        setMessages(prev => {
          const newMessages = [...prev];
          const lastMessage = newMessages[newMessages.length - 1];
          if (lastMessage && lastMessage.role === 'model') {
            lastMessage.parts[0].text = modelResponse;
          }
          return newMessages;
        });
      }
    } catch (e: any) {
      const errorMessage = `Error: ${e.message}`;
      setError(errorMessage);
      setMessages(prev => [...prev, { role: 'model', parts: [{ text: errorMessage }] }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gemini-grey dark:bg-gemini-dark-grey/50 rounded-lg">
      <div className="flex-grow p-4 md:p-6 overflow-y-auto">
        <div className="flex flex-col space-y-4">
          {messages.map((msg, index) => (
            <div key={index} className={`flex items-start space-x-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
              {msg.role === 'model' && <div className="w-8 h-8 rounded-full bg-gemini-blue flex items-center justify-center text-white flex-shrink-0"><Icon name="robot" className="w-5 h-5" /></div>}
              <div
                className={`p-3 rounded-2xl max-w-lg whitespace-pre-wrap
                  ${msg.role === 'user'
                    ? 'bg-gemini-blue text-white rounded-br-none'
                    : 'bg-white dark:bg-gemini-dark-grey rounded-bl-none text-gray-800 dark:text-gemini-light-text'
                  }`}
              >
                {msg.parts[0].text}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-full bg-gemini-blue flex items-center justify-center text-white flex-shrink-0"><Icon name="robot" className="w-5 h-5" /></div>
              <div className="p-3 rounded-2xl bg-white dark:bg-gemini-dark-grey rounded-bl-none flex items-center">
                <Spinner size="sm" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>
      {error && <div className="px-4 pb-2 text-red-500 text-sm">{error}</div>}
      <div className="p-4 md:p-6 border-t border-gray-200 dark:border-white/10">
        <div className="flex items-center space-x-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder={`Message ${title}...`}
            className="flex-grow p-2.5 bg-white dark:bg-gemini-dark-grey rounded-lg border border-gray-300 dark:border-white/20 focus:ring-2 focus:ring-gemini-blue focus:outline-none resize-none"
            rows={1}
            disabled={isLoading}
          />
          <button
            onClick={sendMessage}
            disabled={isLoading || !input.trim()}
            className="p-2.5 rounded-full bg-gemini-blue text-white disabled:bg-gray-400 dark:disabled:bg-gray-600 hover:bg-gemini-dark-blue transition-colors"
          >
            {isLoading ? <Spinner size="sm" /> : <Icon name="send" className="w-6 h-6" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatPanel;
