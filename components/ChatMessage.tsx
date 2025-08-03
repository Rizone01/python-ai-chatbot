
import React from 'react';
import { ChatMessage as ChatMessageType, MessageRole } from '../types';
import PythonBotIcon from './icons/PythonBotIcon';
import CodeBlock from './CodeBlock';

interface ChatMessageProps {
  message: ChatMessageType;
}

const UserAvatar: React.FC = () => (
  <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
    U
  </div>
);

const BotAvatar: React.FC = () => (
  <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
    <PythonBotIcon className="w-5 h-5 text-white" />
  </div>
);

// Define a type for the parsed content parts
type ContentPart = {
  type: 'text' | 'code';
  content: string;
};

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === MessageRole.USER;

  const parseContent = (content: string): ContentPart[] => {
    const parts: ContentPart[] = [];
    const codeBlockRegex = /```python\n([\s\S]*?)\n```/g;
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ type: 'text', content: content.substring(lastIndex, match.index) });
      }
      parts.push({ type: 'code', content: match[1] });
      lastIndex = codeBlockRegex.lastIndex;
    }

    if (lastIndex < content.length) {
      parts.push({ type: 'text', content: content.substring(lastIndex) });
    }
    
    // If no parts were created, it means there were no code blocks.
    if (parts.length === 0 && content) {
       parts.push({ type: 'text', content: content });
    }

    return parts;
  };

  const contentParts = parseContent(message.content);

  return (
    <div className={`py-6 px-4 ${!isUser ? 'bg-gpt-light-dark border-y border-gpt-gray/50' : ''}`}>
      <div className="max-w-4xl mx-auto flex items-start gap-4">
        <div className="mt-1">
            {isUser ? <UserAvatar /> : <BotAvatar />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="prose prose-invert max-w-none text-gpt-text leading-relaxed">
            {contentParts.map((part, index) => {
              if (part.type === 'code') {
                return <CodeBlock key={index} code={part.content.trim()} />;
              }
              // Render text part, splitting by newlines to create paragraphs
              return part.content.split('\n').map((line, lineIndex) => (
                <p key={`${index}-${lineIndex}`} className="mb-2 last:mb-0">{line}</p>
              ));
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
