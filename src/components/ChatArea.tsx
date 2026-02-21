import { useState, useRef, useEffect } from 'react';
import { User, Message, ChatRoom } from '../types';
import { MessageBubble } from './MessageBubble';
import { VoiceRecorder } from './VoiceRecorder';

interface ChatAreaProps {
  currentUser: User;
  users: User[];
  room: ChatRoom | null;
  messages: Message[];
  typingUsers: string[];
  onlineUsers: Set<string>;
  onSendMessage: (content: { text?: string; image?: string; voice?: string }) => void;
  onTyping: (isTyping: boolean) => void;
}

export function ChatArea({
  currentUser,
  users,
  room,
  messages,
  typingUsers,
  onlineUsers,
  onSendMessage,
  onTyping
}: ChatAreaProps) {
  const [text, setText] = useState('');
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleTextChange = (value: string) => {
    setText(value);
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    if (value) {
      onTyping(true);
      typingTimeoutRef.current = setTimeout(() => {
        onTyping(false);
      }, 2000);
    } else {
      onTyping(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    
    onSendMessage({ text: text.trim() });
    setText('');
    onTyping(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      alert('Only JPG, PNG and WebP images are allowed');
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be less than 5MB');
      return;
    }

    // Simulate upload with progress
    setUploadProgress(0);
    const reader = new FileReader();
    
    reader.onprogress = (event) => {
      if (event.lengthComputable) {
        setUploadProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    
    reader.onload = () => {
      setUploadProgress(null);
      onSendMessage({ image: reader.result as string });
    };
    
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleVoiceSend = (voiceData: string) => {
    onSendMessage({ voice: voiceData });
    setShowVoiceRecorder(false);
  };

  const getUserById = (id: string) => users.find(u => u.id === id);

  const typingUserNames = typingUsers
    .map(id => getUserById(id)?.displayName || 'Someone')
    .join(', ');

  if (!room) {
    return (
      <main className="flex-1 flex items-center justify-center relative z-10">
        <div className="text-center text-gray-500">
          <svg className="w-16 h-16 mx-auto mb-4 opacity-30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <p className="text-lg">Select a conversation</p>
          <p className="text-sm mt-1">or search for users to start chatting</p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 flex flex-col relative z-10 min-w-0">
      {/* Header */}
      <header className="glass-panel-light px-6 py-4 flex items-center gap-4 shrink-0">
        {room.type === 'dm' && room.dmUserId && (
          <>
            {(() => {
              const user = getUserById(room.dmUserId);
              return (
                <>
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center overflow-hidden">
                      {user?.avatarUrl ? (
                        <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="font-semibold">{room.name[0].toUpperCase()}</span>
                      )}
                    </div>
                    {onlineUsers.has(room.dmUserId) && (
                      <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-500 border-2 border-black" />
                    )}
                  </div>
                  <div>
                    <h1 className="font-semibold text-white">{room.name}</h1>
                    <p className="text-xs text-gray-400">
                      {onlineUsers.has(room.dmUserId) ? 'Online' : 'Offline'}
                      {user && ` • @${user.username}`}
                    </p>
                  </div>
                </>
              );
            })()}
          </>
        )}
        {room.type === 'channel' && (
          <div>
            <h1 className="font-semibold text-white">{room.name}</h1>
            <p className="text-xs text-gray-400">{room.serverName}</p>
          </div>
        )}
      </header>

      {/* Messages */}
      <div 
        className="flex-1 overflow-y-auto p-4 space-y-4"
        role="log"
        aria-live="polite"
        aria-label="Chat messages"
      >
        {messages.length === 0 && (
          <div className="text-center text-gray-500 py-8">
            <p>No messages yet</p>
            <p className="text-sm mt-1">Start the conversation!</p>
          </div>
        )}
        {messages.map(message => (
          <MessageBubble
            key={message.id}
            message={message}
            sender={getUserById(message.senderId)}
            isOwn={message.senderId === currentUser.id}
          />
        ))}
        
        {/* Typing indicator */}
        {typingUsers.length > 0 && (
          <div className="flex items-center gap-2 text-gray-400 text-sm animate-fade-in">
            <div className="flex gap-1">
              <span className="w-2 h-2 bg-gray-400 rounded-full typing-dot" />
              <span className="w-2 h-2 bg-gray-400 rounded-full typing-dot" />
              <span className="w-2 h-2 bg-gray-400 rounded-full typing-dot" />
            </div>
            <span>{typingUserNames} is typing...</span>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Upload progress */}
      {uploadProgress !== null && (
        <div className="px-4 pb-2">
          <div className="glass-panel-light rounded-lg p-3 flex items-center gap-3">
            <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-white transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <span className="text-sm text-gray-400">{uploadProgress}%</span>
          </div>
        </div>
      )}

      {/* Voice recorder */}
      {showVoiceRecorder && (
        <VoiceRecorder
          onSend={handleVoiceSend}
          onCancel={() => setShowVoiceRecorder(false)}
        />
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 glass-panel-light shrink-0">
        <div className="flex items-end gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleImageUpload}
          />
          
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors shrink-0"
            title="Upload image"
          >
            <svg className="w-5 h-5 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </button>
          
          <button
            type="button"
            onClick={() => setShowVoiceRecorder(!showVoiceRecorder)}
            className={`p-3 rounded-lg transition-colors shrink-0 ${
              showVoiceRecorder ? 'bg-white text-black' : 'bg-white/5 hover:bg-white/10'
            }`}
            title="Record voice message"
          >
            <svg className={`w-5 h-5 ${showVoiceRecorder ? '' : 'text-gray-400'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="23" />
              <line x1="8" y1="23" x2="16" y2="23" />
            </svg>
          </button>
          
          <input
            type="text"
            value={text}
            onChange={(e) => handleTextChange(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-4 py-3 bg-black/30 border border-white/10 rounded-lg text-white focus:border-white/30 transition-colors"
          />
          
          <button
            type="submit"
            disabled={!text.trim()}
            className="p-3 rounded-lg bg-white text-black hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </form>
    </main>
  );
}
