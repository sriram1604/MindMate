import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { baseurl } from "../../constants/Url.jsx";
import Loadingscreen from "../../src/comps/Loadingscreen.jsx";
import { Link, useNavigate } from "react-router-dom";
import Header from "../others/Header.jsx";
import BotMessageList from "../others/BotMessageList.jsx";
import { motion } from "framer-motion";
import LandingPage from "../others/Landing.jsx";

export default function HomePage() {
  const today = new Date().toDateString();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [domainLabel, setDomainLabel] = useState("");
  const [currentQ, setCurrentQ] = useState(0);
  const [savedScore, setSavedScore] = useState(0);
  const [currentScore, setCurrentScore] = useState(0);
  const [showQuestions, setShowQuestions] = useState(localStorage.getItem("lastQuestionDate") !== today);
  const [flowStep, setFlowStep] = useState("symptom-entry");
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [selectedSymptomsMap, setSelectedSymptomsMap] = useState({});
  const [otherChecked, setOtherChecked] = useState(false);
  const [otherText, setOtherText] = useState("");
  const [personality, setPersonality] = useState("student-friendly");
  const [ackMessage, setAckMessage] = useState("");
  const [suicidalAnswer, setSuicidalAnswer] = useState(null);
  const [showFinalModal, setShowFinalModal] = useState(false);
  const [botMessages, setBotMessages] = useState([]);
  const [messageStep, setMessageStep] = useState(0);
  const [botInCenter, setBotInCenter] = useState(true);
  const [dropdownOpen,setDropdownOpen] = useState(false);

  const fixedOptions = [
    { key: "never", label: "Never", score: 0 },
    { key: "sometimes", label: "Sometimes", score: 1 },
    { key: "often", label: "Often", score: 2 },
    { key: "nearly_everyday", label: "Nearly every day", score: 3 },
  ];

  const category1 = ["Generally happy and content","Mild stress before exams but manageable","Good sleep and appetite","Positive social interactions","Can focus and concentrate well"];
  const category2 = ["Occasional low mood or sadness","Anxiety before social or academic tasks","Trouble concentrating sometimes","Sleep disturbance (light insomnia or oversleeping)","Feeling tired more often than usual","Mild loss of interest in activities"];
  const category3 = ["Persistent sadness or hopelessness","Severe anxiety / panic attacks","Feeling detached or withdrawing completely from friends/family","Poor or no sleep for many nights","Feeling worthless or guilty","Trouble functioning in academics/daily life","Thoughts of self-harm or suicide"];

  const { data: user, isLoading: userLoading, isError: userError } = useQuery({
    queryKey: ["authUser"],
    queryFn: async () => {
      const res = await fetch(`${baseurl}/api/auth/me`, { method: "GET", credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch user");
      return res.json();
    },
  });

  useEffect(() => {
    async function fetchLatestMarks() {
      try {
        const res = await fetch(`${baseurl}/api/user/getlatestmarks`, { method: "GET", credentials: "include" });
        if (!res.ok) throw new Error("Failed to fetch marks");
        const data = await res.json();
        setSavedScore(Number(data.latest?.marks ?? 0));
      } catch (err) { console.error(err); }
    }
    fetchLatestMarks();
  }, []);

  const toggleSymptom = (label) => {
    setSelectedSymptomsMap((prev) => {
      const next = { ...prev };
      if (next[label]) delete next[label];
      else next[label] = true;
      return next;
    });
  };

  const compileSelectedSymptoms = () => {
    const chosen = Object.keys(selectedSymptomsMap);
    const otherList = otherText.split(",").map((s) => s.trim()).filter((s) => s.length > 0);
    return [...chosen, ...(otherChecked ? otherList : [])];
  };

  const submitSymptoms = async () => {
    const symptomsArray = compileSelectedSymptoms();
    if (!symptomsArray.length) { alert("Please choose at least one symptom or enter in Others."); return; }
    setAckMessage(`Symptoms received: ${symptomsArray.slice(0, 6).join(", ")}${symptomsArray.length > 6 ? " ..." : ""}`);
    setIsLoadingQuestions(true);
    setFlowStep("loading-questions");

    try {
      const res = await fetch(`${baseurl}/api/user/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ symptoms: symptomsArray, personality }),
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      setDomainLabel(data.domain_label ?? "Uncategorized");
      const normalized = (data.questions ?? []).map((q) => ({ q_no: q.q_no, question_text: q.question_text }));
      setQuestions(normalized);
      setCurrentQ(0);
      setCurrentScore(0);
      setFlowStep("asking-questions");
      setMessageStep(1);
    } catch (err) {
      console.error("Error fetching/generating questions:", err);
      alert("Failed to generate questions — please try again.");
      setFlowStep("symptom-entry");
    } finally {
      setIsLoadingQuestions(false);
    }
  };

  const handleAnswer = async (optionKey) => {
    const optionObj = fixedOptions.find((o) => o.key === optionKey);
    const score = optionObj ? Number(optionObj.score) : 0;
    if (currentQ + 1 < questions.length) { 
      setCurrentScore((prev) => prev + score); 
      setCurrentQ((prev) => prev + 1); 
      setMessageStep(1); 
      return; 
    }
    const totalForThisTest = currentScore + score;
    try {
      const res = await fetch(`${baseurl}/api/user/save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ marks: totalForThisTest }),
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      setSavedScore(Number(data.result?.marks ?? totalForThisTest));
    } catch (err) { console.error("Error saving score:", err); }
    setFlowStep("suicidal-check");
    setMessageStep(2);
  };

  const handleSuicidalAnswer = (ans) => { setSuicidalAnswer(ans); setShowFinalModal(true); localStorage.setItem("lastQuestionDate", today); };
  const closeFinalModal = () => { setShowFinalModal(false); setShowQuestions(false); setFlowStep("symptom-entry"); queryClient.invalidateQueries({ queryKey: ["latestMarks"] }); };

  const handleLogout = async () => {
    try {
      const res = await fetch(`${baseurl}/api/auth/logout`, { method: "GET", credentials: "include" });
      if (!res.ok) throw new Error("Logout failed");
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
      navigate("/login");
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    if (!showQuestions || !user) return;
    if (flowStep === "symptom-entry" && messageStep === 0) {
      setBotMessages([{ text: `Welcome ${user.username} to MindMate!` }]);
      setMessageStep(1);
    } else if (flowStep === "asking-questions" && messageStep === 1 && questions.length > 0) {
      setBotMessages([{ text: `Question ${currentQ + 1}: ${questions[currentQ].question_text}` }]);
      setMessageStep(0);
    } else if (flowStep === "suicidal-check" && messageStep === 2) {
      if (suicidalAnswer === "no") setBotMessages([{ text: "Great! You completed the test." }]);
      else if (suicidalAnswer === "yes") setBotMessages([{ text: "Don't worry, help is on the way." }]);
      setMessageStep(0);
    }
  }, [flowStep, currentQ, messageStep, showQuestions, questions, suicidalAnswer, user]);

  useEffect(() => {
    if (!showQuestions) return;
    const timer = setTimeout(() => setBotInCenter(false), 2000);
    return () => clearTimeout(timer);
  }, [showQuestions]);

  if (userLoading) return <Loadingscreen />;
  if (userError) return (<div className="min-h-screen flex items-center justify-center"><p className="text-red-500">Error fetching user data. Please log in again.</p></div>);

  return (
    <div className="min-h-screen bg-base-100 text-base-content p-6">
      {user && <Header user={user} dropdownOpen={dropdownOpen} setDropdownOpen={setDropdownOpen} navigate={navigate} handleLogout={handleLogout} />}
      <div className="text-center mb-6"><h2 className="text-2xl font-bold">Welcome to MindMate, {user.username}!</h2></div>

      {showQuestions && (
        <>
          <motion.div
  className="fixed z-50 w-48 sm:w-56 md:w-64" 
  initial={{ top: "50%", left: "50%", translateX: "-50%", translateY: "-50%", opacity: 0 }}
  animate={
    botInCenter
      ? { top: "50%", left: "50%", translateX: "-50%", translateY: "-50%", opacity: 1 }
      : { bottom: "8rem", left: "2rem", translateX: "0%", translateY: "0%", opacity: 1 }
  }
  transition={{ duration: 1.2, ease: "easeInOut" }}
>
  <BotMessageList messages={botMessages} botImg="/bot.png" delayBetween={800} />
</motion.div>

          {flowStep === "symptom-entry"&& !botInCenter && (
            <div className="max-w-3xl mx-auto mt-12">
              <div className="card bg-base-200 shadow rounded-2xl p-6">
                <h3 className="text-xl font-semibold mb-4">Select symptoms you relate to</h3>

                <div className="mb-4">
                  <h4 className="font-semibold">Category 1 — Good / Stable</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                    {category1.map((s) => (
                      <label key={s} className="flex items-center gap-2">
                        <input type="checkbox" checked={!!selectedSymptomsMap[s]} onChange={() => toggleSymptom(s)} className="checkbox" />
                        <span>{s}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <h4 className="font-semibold">Category 2 — Mild / Moderate concerns</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                    {category2.map((s) => (
                      <label key={s} className="flex items-center gap-2">
                        <input type="checkbox" checked={!!selectedSymptomsMap[s]} onChange={() => toggleSymptom(s)} className="checkbox" />
                        <span>{s}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <h4 className="font-semibold">Category 3 — Severe concerns</h4>
                  <div className="grid grid-cols-1 gap-2 mt-2">
                    {category3.map((s) => (
                      <label key={s} className="flex items-center gap-2">
                        <input type="checkbox" checked={!!selectedSymptomsMap[s]} onChange={() => toggleSymptom(s)} className="checkbox" />
                        <span>{s}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={otherChecked} onChange={() => setOtherChecked((v) => !v)} className="checkbox" />
                    <span className="font-semibold">Other symptoms (click to enter)</span>
                  </label>
                  {otherChecked && (
                    <textarea value={otherText} onChange={(e) => setOtherText(e.target.value)} placeholder="Separate multiple symptoms with commas" className="textarea textarea-bordered w-full mt-2" rows={3} />
                  )}
                </div>

                <div className="mb-4">
                  <label className="block mb-2 font-semibold">Tone / Personality</label>
                  <select className="select select-bordered w-full max-w-xs" value={personality} onChange={(e) => setPersonality(e.target.value)}>
                    <option value="student-friendly">Student-friendly</option>
                    <option value="empathetic">Empathetic</option>
                    <option value="direct">Direct / Clinical</option>
                    <option value="concise">Concise</option>
                  </select>
                </div>

                <div className="flex gap-3">
                  <button className="btn btn-primary" onClick={submitSymptoms}>Submit symptoms & generate questions</button>
                  <button className="btn btn-ghost" onClick={() => { setSelectedSymptomsMap({}); setOtherText(""); setOtherChecked(false); }}>Clear</button>
                </div>

                {ackMessage && <p className="mt-4 text-sm text-success">Acknowledgement: {ackMessage}</p>}
              </div>
            </div>
          )}

          {flowStep === "loading-questions" && (
            <div className="flex items-center justify-center"><Loadingscreen /><p className="mt-4">Generating screening questions — one moment...</p></div>
          )}

          {flowStep === "asking-questions" && questions.length > 0 && (
            <div className="flex flex-col items-center justify-center">
              <div className="card bg-base-200 shadow-2xl rounded-2xl w-full max-w-md p-6">
                <h2 className="text-xl font-semibold mb-4">Question {currentQ + 1} of {questions.length}</h2>
                <p className="mb-6">{questions[currentQ].question_text}</p>
                <div className="flex flex-col gap-3">
                  {fixedOptions.map((opt) => (
                    <button key={opt.key} className="btn btn-primary w-full" onClick={() => handleAnswer(opt.key)}>{opt.label}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {flowStep === "suicidal-check" && (
            <div className="flex flex-col items-center justify-center">
              <div className="card bg-base-200 shadow-2xl rounded-2xl w-full max-w-md p-6">
                <h2 className="text-xl font-semibold mb-4">Final check</h2>
                <p className="mb-6">In the past 2 weeks, have you thought about hurting yourself?</p>
                <div className="flex gap-3">
                  <button className="btn btn-error" onClick={() => handleSuicidalAnswer("yes")}>Yes</button>
                  <button className="btn btn-primary" onClick={() => handleSuicidalAnswer("no")}>No</button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
      {showFinalModal && (
  <div className="fixed inset-0 bg-base-100 bg-opacity-95 flex flex-col items-center justify-center z-50 p-6">
    <button className="absolute top-6 right-6 text-2xl font-bold" onClick={closeFinalModal}>×</button>
    <div className="card bg-base-200 shadow-2xl rounded-2xl p-6 w-full max-w-md text-center">
      {suicidalAnswer === "yes" ? (
        <>
          <h2 className="text-3xl font-bold mb-4 text-red-600">We're here for you</h2>
          <p className="mb-6">Thank you for answering. Someone will help you shortly. If you are in immediate danger, please call emergency services.</p>
        </>
      ) : (
        <>
          <h2 className="text-3xl font-bold mb-4 text-primary">Thank you</h2>
          <p className="mb-6">Thank you for answering the questions.</p>
        </>
      )}

      <div className="flex flex-col gap-3 mb-4">
        <button className="btn btn-primary w-full" onClick={() => { navigate("/appointment"); closeFinalModal(); }}>Connect to Counsellor Now</button>
        <a className="w-full" href="tel:112"><button className="btn btn-error w-full">Call Emergency</button></a>
        <button className="btn btn-outline w-full" onClick={() => { navigate("/chat"); closeFinalModal(); }}>Message a Human</button>
      </div>

      <button className="btn btn-ghost" onClick={closeFinalModal}>Close</button>
      <BotMessageList messages={[`Thank you`]} botImg="/bot.png" delayBetween={800} />
    </div>
  </div>
)}

      {!showQuestions && !showFinalModal && (
        // <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        //   <Link to="/exercise"><div className="bg-purple-200 p-6 rounded-lg shadow hover:scale-105 transition transform cursor-pointer"><h3 className="text-lg font-semibold text-black">Exercise</h3></div></Link>
        //   <Link to="/meditation"><div className="bg-pink-200 p-6 rounded-lg shadow hover:scale-105 transition transform cursor-pointer"><h3 className="text-lg font-semibold text-black">Meditation</h3></div></Link>
        //   <Link to="/games"><div className="bg-green-200 p-6 rounded-lg shadow hover:scale-105 transition transform cursor-pointer"><h3 className="text-lg font-semibold text-black">Games</h3></div></Link>
        //   <Link to="/appointment"><div className="bg-yellow-200 p-6 rounded-lg shadow hover:scale-105 transition transform cursor-pointer"><h3 className="text-lg font-semibold text-black">Appointment Booking</h3></div></Link>
        //   <Link to="/chat"><div className="bg-indigo-200 p-6 rounded-lg shadow hover:scale-105 transition transform cursor-pointer"><h3 className="text-lg font-semibold text-black">Anonymous chat system</h3></div></Link>
        // </div>
        <LandingPage user={user} score={savedScore}/>
      )}
    </div>
  );
}
