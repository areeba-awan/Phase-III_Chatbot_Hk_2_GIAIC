'use client';

import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import ChatModal from './ChatModal';

export default function ChatbotIcon() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Floating chatbot button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white p-4 rounded-full shadow-lg hover:from-violet-700 hover:to-fuchsia-700 transition-all duration-200 z-40 group"
        aria-label="Open chatbot"
      >
        <MessageCircle size={28} />
        <span className="absolute -top-10 right-0 bg-gray-900 text-white text-xs px-3 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          Chat with AI
        </span>
      </button>

      {/* Chat modal - now as a sidebar */}
      {isOpen && <ChatModal onClose={() => setIsOpen(false)} />}
    </>
  );
}
