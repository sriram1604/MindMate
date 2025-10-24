import { useState, useEffect } from "react";
import BotMessage from "./Botmessage.jsx";

export default function BotMessageList({ messages, delayBetween = 800, botImg }) {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    setVisibleCount(0); 
    if (!messages || messages.length === 0) return;

    const interval = setInterval(() => {
      setVisibleCount((prev) => {
        if (prev < messages.length) return prev + 1;
        clearInterval(interval);
        return prev;
      });
    }, delayBetween);

    return () => clearInterval(interval);
  }, [messages, delayBetween]);

  return (
    <div className="flex flex-col items-start gap-2">
      {messages.slice(0, visibleCount).map((msg, idx) => (
        <BotMessage key={idx} text={msg.text || msg} botImg={botImg} />
      ))}
    </div>
  );
}
