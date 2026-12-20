import { BotMessageSquare, Sparkles } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

/**
 * Tombol floating AI Chatbot.
 * Dibuat sebagai <button> agar bisa difokus/diakses via keyboard, dan diposisikan
 * lewat kelas .chat-bubble di index.css:
 *  - mobile: bottom: calc(88px + safe-area) sehingga selalu di atas bottom-nav (z 50)
 *  - z-index 60 > 50, jadi tidak pernah terhalang oleh nav atau QR floating
 */
const ChatBubble = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <button
      type="button"
      className="chat-bubble"
      aria-label="Buka chat AI PointLab"
      onClick={() => navigate('/chat', { state: { from: location.pathname } })}
    >
      <span className="chat-bubble__icon" aria-hidden="true">
        <BotMessageSquare size={24} strokeWidth={1.8} />
        <Sparkles size={11} strokeWidth={2.4} />
      </span>
      <span className="chat-bubble__dot" aria-hidden="true" />
    </button>
  );
};

export default ChatBubble;