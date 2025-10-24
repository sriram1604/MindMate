import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { baseurl } from "../../constants/Url.jsx";
import { useNavigate } from "react-router-dom";
import ExerciseVideo from "../others/Videos.jsx";

const ExerciseCard = React.memo(({ title, id, emoji, isCompleted, onDone }) => {
  return (
    <motion.div
      className={`flex items-center justify-between bg-yellow-50 shadow-lg rounded-xl p-4 cursor-pointer`}
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center gap-3">
        <span className="text-3xl">{emoji}</span>
        <span className={`text-lg font-semibold ${isCompleted ? "line-through text-gray-400" : ""}`}>
          {title}
        </span>
      </div>
      <div
        className="w-8 h-8 flex items-center justify-center border-2 rounded-full"
        onClick={() => onDone(id, title)}
      >
        {isCompleted && (
          <motion.span
            className="text-green-500 text-xl"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
          >
            ✅
          </motion.span>
        )}
      </div>
    </motion.div>
  );
});

export default function ExerciseTodo() {
  const navigate = useNavigate();
  const [exercises, setExercises] = useState([]);
  const [streak, setStreak] = useState(0);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [review, setReview] = useState("");
  const [rating, setRating] = useState(0);
  const [showPopup, setShowPopup] = useState(false);
  const [completed, setCompleted] = useState([]);
  const [showCongrats, setShowCongrats] = useState(false);
  const [newStreak, setNewStreak] = useState(0);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("completedExercises") || "[]");
    setCompleted(saved);
  }, []);

  useEffect(() => {
    fetch(`${baseurl}/api/user/exercises`, { method: "GET", credentials: "include" })
      .then((res) => res.json())
      .then((data) => setExercises(data.exercises || []))
      .catch((err) => console.error("Error fetching exercises:", err));
  }, []);

  useEffect(() => {
    fetch(`${baseurl}/api/user/get-streak`, { method: "GET", credentials: "include" })
      .then((res) => res.json())
      .then((data) => setStreak(data.streak || 0))
      .catch((err) => console.error("Error fetching streak:", err));
  }, []);

  const handleDone = useCallback((id, title) => {
    if (completed.includes(id)) return;
    setSelectedExercise({ id, exercise_name: title });
    setShowPopup(true);
  }, [completed]);

  const handleSubmitReview = async () => {
  try {
    const res = await fetch(`${baseurl}/api/user/save-streaks`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });

    const data = await res.json();
    const updatedStreak = data.newStreak;

    setStreak(updatedStreak);
    setNewStreak(updatedStreak);

    const updatedCompleted = [...completed, selectedExercise.id];
    setCompleted(updatedCompleted);
    localStorage.setItem("completedExercises", JSON.stringify(updatedCompleted));

    setShowPopup(false);
    setReview("");
    setRating(0);

    // Show congrats popup
    setShowCongrats(true);
    setTimeout(() => setShowCongrats(false), 2500);
  } catch (error) {
    console.error("Error submitting review:", error);
  }
};


  return (
    <div className="p-6 relative">
      <button
        onClick={() => navigate(-1)}
        className="px-6 py-3 mb-4 bg-secondary text-white font-semibold rounded-lg shadow-lg transform transition-transform duration-500 hover:scale-110"
      >
        &larr; Back
      </button>

      <div className="flex items-center gap-2 mb-6 text-xl font-bold">
        <span className="text-orange-500">🔥</span>
        <span>{streak} Day Streak{streak > 1 ? `s` : ``}</span>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="lg:w-1/2">
          <h2 className="text-2xl font-semibold mb-4">Weekday Exercises 🌞</h2>
          <div className="flex flex-col gap-4">
            {exercises.map((ex, i) => (
              <ExerciseCard
                key={i}
                id={i + 1}
                title={ex.weekday_exercise}
                emoji="💪"
                isCompleted={completed.includes(i + 1)}
                onDone={handleDone}
              />
            ))}
          </div>
        </div>

        <div className="lg:w-1/2">
          <h2 className="text-2xl font-semibold mb-4">Weekend Exercises 🏞️</h2>
          <div className="flex flex-col gap-4">
            {exercises.map((ex, i) => (
              <ExerciseCard
                key={i + 100}
                id={i + 100}
                title={ex.weekend_exercises}
                emoji="🏋️"
                isCompleted={completed.includes(i + 100)}
                onDone={handleDone}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Review Popup */}
      {showPopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/30 z-50">
          <motion.div
            className="bg-white rounded-xl p-6 w-96 shadow-2xl"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            <h3 className="text-lg font-bold mb-3">
              Review {selectedExercise.exercise_name}
            </h3>

            <textarea
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="Write your review..."
              className="w-full border rounded p-2 mb-3"
            />

            <div className="flex gap-2 mb-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={`cursor-pointer text-2xl ${rating >= star ? "text-yellow-500" : "text-gray-400"}`}
                  onClick={() => setRating(star)}
                >
                  ★
                </span>
              ))}
            </div>

            <div className="flex justify-end gap-3">
              <button
                className="px-3 py-1 bg-gray-300 rounded-lg"
                onClick={() => setShowPopup(false)}
              >
                Cancel
              </button>
              <button
                className="px-3 py-1 bg-blue-600 text-white rounded-lg"
                onClick={handleSubmitReview}
              >
                Submit
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Congrats Popup */}
      {showCongrats && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/20 z-50">
          <motion.div
            className="bg-white rounded-xl p-6 w-80 shadow-2xl relative overflow-hidden"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            <h2 className="text-2xl font-bold text-center mb-2">🎉 Yayyyy! Congratulations buddy 🎉</h2>
            <p className="text-center mb-2">
              You got <span className="font-bold">{newStreak}</span> streak now!
            </p>
            <p className="text-center text-sm text-gray-500">Keep it up! 💪</p>

           
            {Array.from({ length: 20 }).map((_, i) => (
              <motion.span
                key={i}
                className="absolute text-2xl"
                style={{
                  top: Math.random() * 100 + "%",
                  left: Math.random() * 100 + "%",
                }}
                initial={{ y: 0, opacity: 1, scale: 1 }}
                animate={{ y: 100 + Math.random() * 300, opacity: 0, rotate: 360 }}
                transition={{ duration: 2 + Math.random() * 1, repeat: 0 }}
              >
                🎉
              </motion.span>
            ))}
          </motion.div>
        </div>
      )}
      <ExerciseVideo />
    </div>
  );
}
