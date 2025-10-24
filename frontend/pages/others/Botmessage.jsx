export default function BotMessage({ text, botImg = "/bot.png" }) {
  const handleSpeak = () => {
    if ("speechSynthesis" in window && text) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="flex flex-col items-start gap-2 my-4">
      <img
        src={botImg}
        alt="Bot"
        className="h-[30vh] w-auto cursor-pointer"
        onClick={handleSpeak}
      />
      <div className="bg-transparent p-4 rounded-2xl max-w-md break-words">
        {text}
      </div>
    </div>
  );
}
