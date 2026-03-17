import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Palette, Trash2, BookOpen, LogOut, User as UserIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from '@google/genai';
import { ChatMessage } from './ChatMessage';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { auth, db } from '../firebase';
import { collection, addDoc, query, where, orderBy, onSnapshot, serverTimestamp, getDocs, deleteDoc, doc, getDocFromServer } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestore';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  id?: string;
}

export const ChatInterface = () => {
  const { user, profile } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { theme, setTheme, config } = useTheme();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [currentThreadId, setCurrentThreadId] = useState<string | null>(null);

  const scrollToBottom = () => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth'
    });
  };

  // Validate connection to Firestore
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if(error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. ");
        }
      }
    }
    testConnection();
  }, []);

  // Load or create a thread
  useEffect(() => {
    if (!user) return;

    const initializeChat = async () => {
      try {
        const threadsRef = collection(db, 'threads');
        const q = query(threadsRef, where('user_id', '==', user.uid), orderBy('created_at', 'desc'));
        const querySnapshot = await getDocs(q);

        let threadId: string;
        if (querySnapshot.empty) {
          const newThread = await addDoc(threadsRef, {
            user_id: user.uid,
            title: 'MAIN STUDY SESSION',
            created_at: serverTimestamp()
          });
          threadId = newThread.id;
        } else {
          threadId = querySnapshot.docs[0].id;
        }
        setCurrentThreadId(threadId);

        // Listen for messages in this thread
        const messagesRef = collection(db, 'threads', threadId, 'messages');
        const mq = query(messagesRef, orderBy('created_at', 'asc'));
        const unsubscribe = onSnapshot(mq, (snapshot) => {
          const msgs = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as Message[];
          
          if (msgs.length === 0) {
            setMessages([{ role: 'assistant', content: `WELCOME BACK, ${profile?.username || 'USER'}. I AM YOUR STUDY ASSISTANT. HOW CAN I HELP YOU EXCEL TODAY?` }]);
          } else {
            setMessages(msgs);
          }
        }, (error) => {
          handleFirestoreError(error, OperationType.GET, `threads/${threadId}/messages`);
        });

        return () => unsubscribe();
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'threads');
      }
    };

    initializeChat();
  }, [user, profile]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading || !user || !currentThreadId) return;

    const userMessage = input.trim();
    setInput('');
    setIsLoading(true);

    const messagesRef = collection(db, 'threads', currentThreadId, 'messages');

    try {
      // Save user message to Firestore
      await addDoc(messagesRef, {
        thread_id: currentThreadId,
        user_id: user.uid,
        role: 'user',
        content: userMessage.toUpperCase(),
        created_at: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `threads/${currentThreadId}/messages`);
    }

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const model = ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: userMessage,
        config: {
          systemInstruction: `You are XERDOX AI, a helpful study assistant. 
          Your responses should be helpful, concise, and structured for learning. 
          Use all caps for emphasis as requested by the user's aesthetic. 
          Use emojis to make responses more engaging. 
          Highlight key terms with **DOUBLE ASTERISKS**. 
          Focus on academic excellence. 
          The user's name is ${profile?.username || 'USER'}.`,
        }
      });

      const response = await model;
      const aiText = response.text || "I APOLOGIZE, BUT I ENCOUNTERED AN ERROR PROCESSING YOUR REQUEST.";
      
      // Save assistant message to Firestore
      try {
        await addDoc(messagesRef, {
          thread_id: currentThreadId,
          user_id: user.uid,
          role: 'assistant',
          content: aiText.toUpperCase(),
          created_at: serverTimestamp()
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `threads/${currentThreadId}/messages`);
      }

    } catch (error) {
      console.error('Error calling Gemini:', error);
      const errorMessage = "I APOLOGIZE, BUT MY SERVERS ARE CURRENTLY EXPERIENCING HIGH TRAFFIC. PLEASE TRY AGAIN IN A MOMENT. 🛠️";
      
      try {
        await addDoc(messagesRef, {
          thread_id: currentThreadId,
          user_id: user.uid,
          role: 'assistant',
          content: errorMessage,
          created_at: serverTimestamp()
        });
      } catch (dbError) {
        handleFirestoreError(dbError, OperationType.CREATE, `threads/${currentThreadId}/messages`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = async () => {
    if (!currentThreadId) return;
    try {
      const messagesRef = collection(db, 'threads', currentThreadId, 'messages');
      const snapshot = await getDocs(messagesRef);
      const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `threads/${currentThreadId}/messages`);
    }
  };

  const handleLogout = () => {
    auth.signOut();
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto p-4 md:p-6 relative overflow-hidden">
      {/* "Made by Ravi" Floating Text - Fixed Placement */}
      <div className="made-by-ravi top-4">MADE BY RAVI</div>

      {/* Header */}
      <header className="flex items-center justify-between mb-8 z-10 bg-slate-900/40 backdrop-blur-md p-4 rounded-2xl border border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-lg border border-white/20">
            <Sparkles className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-minecraft text-lg md:text-xl tracking-tighter text-white drop-shadow-[0_0_10px_rgba(168,85,247,0.5)]">
              XERDOX AI
            </h1>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="font-minecraft text-[8px] text-white/40 uppercase">{profile?.username || 'USER'}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={clearChat}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-red-400 transition-colors"
            title="Clear Chat"
          >
            <Trash2 size={20} />
          </button>
          
          <div className="relative group">
            <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-purple-400 transition-colors">
              <Palette size={20} />
            </button>
            <div className="absolute right-0 top-full mt-2 hidden group-hover:flex flex-col gap-2 p-2 bg-slate-900 border border-white/10 rounded-xl shadow-2xl z-50">
              {(['purple', 'red', 'lime', 'blue', 'gold'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={`w-8 h-8 rounded-full border-2 ${theme === t ? 'border-white' : 'border-transparent'}`}
                  style={{ backgroundColor: t === 'purple' ? '#A855F7' : t === 'red' ? '#EF4444' : t === 'lime' ? '#84CC16' : t === 'blue' ? '#3B82F6' : '#F59E0B' }}
                />
              ))}
            </div>
          </div>

          <button 
            onClick={handleLogout}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-red-400 transition-colors"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto mb-6 pr-2 space-y-2 scroll-smooth"
      >
        <AnimatePresence mode="popLayout">
          {messages.map((msg, idx) => (
            <ChatMessage key={msg.id || idx} role={msg.role} content={msg.content} />
          ))}
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start mb-6"
            >
              <div className="bg-slate-900/50 border border-blue-500/30 p-4 rounded-xl">
                <div className="flex gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Input Area */}
      <div className="relative z-10">
        <div className="relative flex items-center gap-3 bg-slate-900/80 backdrop-blur-xl border-2 border-white/10 p-2 pl-4 rounded-2xl shadow-2xl focus-within:border-purple-500/50 transition-all">
          <BookOpen className="text-white/40" size={20} />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="TYPE YOUR STUDY QUERY..."
            className="flex-1 bg-transparent border-none outline-none text-white font-minecraft text-[10px] placeholder:text-white/20"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className={`send-orb w-12 h-12 rounded-full flex items-center justify-center text-white disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <Send size={20} />
          </button>
        </div>
        
        <div className="mt-4 flex justify-center gap-6 text-[8px] font-minecraft text-white/30 tracking-widest uppercase">
          <span>STUDY SESSION ACTIVE</span>
          <span className="w-1 h-1 bg-white/20 rounded-full self-center" />
          <span>XERDOX CORE v2.4</span>
        </div>
      </div>

      {/* Background Decorative Elements */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute top-1/4 -left-20 w-64 h-64 bg-purple-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 -right-20 w-64 h-64 bg-blue-600/10 rounded-full blur-[120px]" />
        <div className="stars-animation opacity-10"></div>
      </div>
    </div>
  );
};
