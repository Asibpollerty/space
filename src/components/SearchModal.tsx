import { useState, useEffect, useRef } from 'react';
import { User } from '../types';

interface SearchModalProps {
  users: User[];
  onlineUsers: Set<string>;
  onClose: () => void;
  onSelectUser: (userId: string) => void;
}

export function SearchModal({ users, onlineUsers, onClose, onSelectUser }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<User[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const q = query.toLowerCase();
    const filtered = users.filter(u =>
      u.username.toLowerCase().includes(q) ||
      u.displayName.toLowerCase().includes(q)
    );
    setResults(filtered.slice(0, 10));
  }, [query, users]);

  const handleSelect = (userId: string) => {
    onSelectUser(userId);
  };

  return (
    <div 
      className="fixed inset-0 bg-black/70 flex items-start justify-center z-50 pt-20 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div 
        className="glass-panel rounded-2xl w-full max-w-lg overflow-hidden animate-fade-in"
        role="dialog"
        aria-labelledby="search-title"
      >
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <svg className="w-5 h-5 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by @username or name..."
              className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none"
              id="search-title"
            />
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              <svg className="w-5 h-5 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        <div className="max-h-80 overflow-y-auto">
          {query && results.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              <p>No users found</p>
            </div>
          )}

          {results.map(user => (
            <button
              key={user.id}
              onClick={() => handleSelect(user.id)}
              className="w-full flex items-center gap-3 p-4 hover:bg-white/10 transition-colors"
            >
              <div className="relative shrink-0">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center overflow-hidden">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="font-semibold">{user.displayName[0].toUpperCase()}</span>
                  )}
                </div>
                {onlineUsers.has(user.id) && (
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-500 border-2 border-black" />
                )}
              </div>
              <div className="flex-1 text-left min-w-0">
                <p className="font-semibold text-white truncate">{user.displayName}</p>
                <p className="text-sm text-gray-400 truncate">@{user.username}</p>
              </div>
              <svg className="w-5 h-5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </button>
          ))}

          {!query && (
            <div className="p-8 text-center text-gray-500">
              <p>Start typing to search users</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
