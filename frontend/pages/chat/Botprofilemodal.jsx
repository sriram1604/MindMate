import { useState } from "react";

export default function BotProfileModal({ bot, onUpdate, onClose }) {
  const [botName, setBotName] = useState(bot.bot_name);
  const [language, setLanguage] = useState(bot.language);
  const [avatarUrl, setAvatarUrl] = useState(bot.avatar_url);
  const [persona, setPersona] = useState(bot.settings?.persona || "friendly");
  const [styleHint, setStyleHint] = useState(bot.settings?.styleHint || "friend");

  const handleSave = () => {
    onUpdate({
      bot_name: botName,
      language,
      avatar_url: avatarUrl,
      settings: { persona, styleHint },
    });
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 bg-opacity-50 z-50">
      <div className="bg-base border-3 border-primary p-6 rounded-2xl shadow w-96">
        <h2 className="text-xl font-bold mb-4">Edit Bot Profile</h2>
        <input
          className="w-full border p-2 rounded-2xl mb-2"
          value={botName}
          onChange={(e) => setBotName(e.target.value)}
        />
        <select
          className="w-full border p-2 rounded-2xl mb-2"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        >
          <option value="en">English</option>
          <option value="hi">Hindi</option>
          <option value="ta">Tamil</option>
          <option value="ml">Malayalam</option>
        </select>
        <select
          className="w-full border p-2 rounded-2xl mb-2"
          value={persona}
          onChange={(e) => setPersona(e.target.value)}
        >
          <option value="friendly">Friend</option>
          <option value="lover">Lover</option>
          <option value="counselor">Counselor</option>
        </select>
        <input
          className="w-full border p-2 rounded-2xl mb-2"
          value={styleHint}
          onChange={(e) => setStyleHint(e.target.value)}
          placeholder="Style Hint"
        />
        <select
          className="w-full border p-2 rounded-2xl mb-2"
          value={avatarUrl}
          onChange={(e) => setAvatarUrl(e.target.value)}
        >
          <option value="/avatars/avatar1.png">Avatar 1</option>
          <option value="/avatars/avatar2.png">Avatar 2</option>
          <option value="/avatars/avatar3.png">Avatar 3</option>
        </select>
        <button
          className="w-full bg-primary text-white py-2 rounded-2xl mb-2"
          onClick={handleSave}
        >
          Save
        </button>
        <button
          className="w-full bg-secondary py-2 rounded-2xl"
          onClick={onClose}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
