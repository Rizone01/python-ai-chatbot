
import React, { useState } from 'react';
import CopyIcon from './icons/CopyIcon';

interface CodeBlockProps {
  code: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ code }) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="bg-black rounded-md my-4">
      <div className="flex items-center justify-between px-4 py-2 bg-gray-800 text-gray-300 text-xs rounded-t-md">
        <span>python</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-gray-300 hover:text-white transition-colors"
        >
          {isCopied ? (
            'Copied!'
          ) : (
            <>
              <CopyIcon className="w-4 h-4" />
              Copy code
            </>
          )}
        </button>
      </div>
      <pre className="p-4 text-sm overflow-x-auto">
        <code className="language-python text-white">{code}</code>
      </pre>
    </div>
  );
};

export default CodeBlock;
