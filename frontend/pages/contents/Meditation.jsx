import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

// Sample video data
const videoList = [
  {
    id: 1,
    title: "Morning Yoga Flow",
    url: "/videos/meditation/1.mp4",
  },
  {
    id: 2,
    title: "HIIT Cardio Blast",
    url: "/videos/meditation/2.mp4",
  },
  {
    id: 3,
    title: "Full Body Stretch",
    url: "/videos/meditation/3.mp4",
  },
  {
    id: 4,
    title: "Slow Breath Meditation",
    url: "/videos/meditation/4.mp4",
  },
];

export default function ExerciseVideo() {
  const navigate = useNavigate();
  const [selectedVideo, setSelectedVideo] = useState(null);

  return (
    <div className="p-6">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="px-6 py-3 mb-4 bg-secondary text-white font-semibold rounded-lg shadow-lg transform transition-transform duration-500 hover:scale-110"
      >
        &larr; Back
      </button>

      {/* Reels Button */}
      <button
        onClick={() => navigate("/meditation/shorts")}
        className="px-6 py-3 mb-6 ml-4 bg-blue-600 text-white font-semibold rounded-lg shadow-lg transform transition-transform duration-500 hover:scale-110 hover:bg-blue-700"
      >
        Watch Reels
      </button>

      <h2 className="text-2xl font-bold mb-4">
        Your Exercise Videos{" "}
        <span className="text-gray-500 text-base">({videoList.length})</span>
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {videoList.map((video) => (
          <motion.div
            key={video.id}
            className="bg-white shadow-lg rounded-lg overflow-hidden cursor-pointer"
            whileHover={{ scale: 1.03 }}
            onClick={() => setSelectedVideo(video)}
          >
            <div className="h-48 bg-black flex items-center justify-center text-white font-bold">
              Video Preview
            </div>
            <div className="p-4">
              <h3 className="font-semibold text-lg">{video.title}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Fullscreen Video Modal */}
      {selectedVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <div className="relative w-full max-w-4xl bg-black rounded-xl overflow-hidden">
            <button
              className="absolute top-3 right-3 text-white text-2xl font-bold z-50"
              onClick={() => setSelectedVideo(null)}
            >
              ✕
            </button>

            <video
              src={selectedVideo.url}
              controls
              autoPlay
              className="w-full h-[70vh] bg-black"
            ></video>

            <div className="p-4 bg-gray-900 text-white">
              <h2 className="text-xl font-bold">{selectedVideo.title}</h2>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
