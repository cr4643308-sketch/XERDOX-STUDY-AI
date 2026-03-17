import { motion } from 'motion/react';
import React from 'react';
import { useTheme } from '../context/ThemeContext';
import ReactMarkdown from 'react-markdown';

interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ role, content }) => {
  const isUser = role === 'user';
  const { config } = useTheme();

  return (
    <motion.div 
      initial={{ opacity: 0, x: isUser ? 20 : -20, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-6 group`}
    >
      <div className={`relative max-w-[85%] p-5 rounded-2xl overflow-hidden border-2 transition-all duration-300
        ${isUser 
          ? `bg-purple-950/80 border-purple-500 text-purple-50 shadow-[0_0_20px_rgba(168,85,247,0.3)]` 
          : `bg-slate-900/80 border-blue-400 text-blue-50 shadow-[0_0_20px_rgba(99,102,241,0.3)]`
        }`}>
        
        {/* Dynamic Background Overlays */}
        <div className="absolute inset-0 pointer-events-none">
          {isUser ? (
            <div className="stars-animation opacity-20"></div>
          ) : (
            <div className="clouds-animation opacity-10"></div>
          )}
        </div>

        {/* Content */}
        <div className="relative z-10 markdown-body">
          <div className="font-minecraft text-[10px] md:text-xs leading-relaxed tracking-wider">
            <ReactMarkdown>
              {content}
            </ReactMarkdown>
          </div>
        </div>

        {/* Decorative Corner */}
        <div className={`absolute top-0 ${isUser ? 'right-0' : 'left-0'} w-4 h-4 opacity-50
          ${isUser ? 'bg-purple-400' : 'bg-blue-400'} 
          clip-path-triangle`} 
        />
      </div>
    </motion.div>
  );
};

// Add clip-path to index.css or use inline style
// .clip-path-triangle { clip-path: polygon(100% 0, 0 0, 100% 100%); }
