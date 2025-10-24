import { useState } from "react";

export default function BotPopup({ onCreate, onClose }) {
  const [botName, setBotName] = useState("");
  const [language, setLanguage] = useState("en");
  const [avatarUrl, setAvatarUrl] = useState("/avatars/avatar1.png");
  const [persona, setPersona] = useState("friendly");
  const [styleHint, setStyleHint] = useState("friend");

  const handleSubmit = () => {
    onCreate({
      botName,
      language,
      avatarUrl,
      settings: { persona, styleHint },
      phqScore: 8,
    });
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white p-6 rounded shadow w-96">
        <h2 className="text-xl font-bold mb-4">Create Your Bot</h2>
        <input
          className="w-full border p-2 rounded mb-2"
          placeholder="Bot Name"
          value={botName}
          onChange={(e) => setBotName(e.target.value)}
        />
        <select
          className="w-full border p-2 rounded mb-2"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        >
          <option value="en">English</option>
          <option value="hi">Hindi</option>
          <option value="ta">Tamil</option>
          <option value="ml">Malayalam</option>
        </select>
        <select
          className="w-full border p-2 rounded mb-2"
          value={persona}
          onChange={(e) => setPersona(e.target.value)}
        >
          <option value="friendly">Friend</option>
          <option value="lover">Lover</option>
          <option value="counselor">Counselor</option>
        </select>
        <button
          className="w-full bg-blue-500 text-white py-2 rounded mb-2"
          onClick={handleSubmit}
        >
          Create Bot
        </button>
        <button
          className="w-full bg-gray-300 py-2 rounded"
          onClick={onClose}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
