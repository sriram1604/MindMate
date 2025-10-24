import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeftIcon } from "lucide-react";

const ConnectPage = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-100 to-purple-200 p-4">
        <button
          onClick={() => navigate(-1)}
          className="btn btn-outline btn-primary flex items-center gap-2"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Back
        </button>
        <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-100 to-purple-200 p-4">
        
      {/* Animated Text */}
      <motion.h1
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="text-3xl md:text-5xl font-bold text-center mb-8 text-gray-800"
      >
        Want to connect more with us?
      </motion.h1>

      {/* Buttons Container */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 1 }}
        className="flex flex-col md:flex-row gap-6"
      >
        {/* Zenbot AI Button */}
        <button
          onClick={() => navigate("/chatbot")}
          className="px-8 py-4 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700 transition"
        >
          Zenbot AI
        </button>

        {/* Supporters Button */}
        <button
          onClick={() => navigate("/supporters")}
          className="px-8 py-4 bg-purple-600 text-white rounded-lg shadow-lg hover:bg-purple-700 transition"
        >
          Our Supporters
        </button>
      </motion.div>
    </div>
    </div>
  );
};

export default ConnectPage;
