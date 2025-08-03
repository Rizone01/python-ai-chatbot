import React, { useState, useEffect, useRef } from 'react';
import { streamPythonBotResponse } from './services/geminiService';
import { ChatMessage, MessageRole } from './types';
import ChatMessageComponent from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import PythonBotIcon from './components/icons/PythonBotIcon';

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Start with a welcome message from the bot
    setMessages([
      {
        id: 'initial-welcome',
        role: MessageRole.BOT,
        content: "Hello! I'm PyBot, your personal Python programming assistant. How can I help you today?",
      },
    ]);
  }, []);

  useEffect(() => {
    // Scroll to the bottom of the chat container when new messages are added
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (userInput: string) => {
    if (!userInput.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      content: userInput,
    };

    const botMessageId = (Date.now() + 1).toString();
    const newBotMessage: ChatMessage = {
      id: botMessageId,
      role: MessageRole.BOT,
      content: '',
    };

    setMessages((prevMessages) => [...prevMessages, userMessage, newBotMessage]);
    setIsLoading(true);

    try {
      const stream = await streamPythonBotResponse(userInput);
      let responseText = '';
      for await (const chunk of stream) {
        responseText += chunk.text;
        setMessages((prevMessages) =>
          prevMessages.map((msg) =>
            msg.id === botMessageId ? { ...msg, content: responseText } : msg
          )
        );
      }
    } catch (error) {
      console.error(error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
       setMessages((prevMessages) =>
          prevMessages.map((msg) =>
            msg.id === botMessageId ? { ...msg, content: `Error: ${errorMessage}` } : msg
          )
        );
    } finally {
      setIsLoading(false);
    }
  };
  
  const TypingIndicator = () => (
    <div className="py-6 px-4 bg-gpt-light-dark border-y border-gpt-gray/50">
        <div className="max-w-4xl mx-auto flex items-start gap-4">
            <div className="mt-1">
                <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                    <PythonBotIcon className="w-5 h-5 text-white" />
                </div>
            </div>
            <div className="flex-1 min-w-0 flex items-center h-full pt-2">
                <div className="flex gap-1.5">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0s' }}></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.15s' }}></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.3s' }}></span>
                </div>
            </div>
        </div>
    </div>
  );

  return (
    <div className="flex flex-col h-screen bg-gpt-dark text-gpt-text">
       <header className="w-full p-4 bg-gpt-light-dark shadow-md z-10">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <PythonBotIcon className="w-8 h-8 text-green-400"/>
          <h1 className="text-xl font-bold text-white">Python AI Chatbot</h1>
        </div>
      </header>

      <main ref={chatContainerRef} className="flex-1 overflow-y-auto">
        {messages.map((msg, index) => {
          // If it's the last message, a bot message, has no content yet, and we are loading,
          // render the typing indicator instead of an empty message bubble.
          if (isLoading && index === messages.length - 1 && msg.role === MessageRole.BOT && msg.content === '') {
            return <TypingIndicator key={msg.id} />;
          }
          return <ChatMessageComponent key={msg.id} message={msg} />;
        })}
      </main>

      <footer className="w-full">
        <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
      </footer>
    </div>
  );
};

export default App;