import React, { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { baseurl } from "../constants/Url.jsx";
import { useNavigate } from "react-router-dom";
import { ArrowLeftIcon } from "lucide-react";

const Chatsystemhuman = ({ authUser }) => {
  const queryClient = useQueryClient();
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [message, setMessage] = useState("");
  const [showChat, setShowChat] = useState(false);
  const messagesEndRef = useRef(null);
   const navigate = useNavigate();

  const defaultUserIcon = "/assets/profile.png"; // <- general fallback icon

  // Fetching data
  const { data: isTrained } = useQuery({
    queryKey: ["isTrained"],
    queryFn: async () => {
      const res = await fetch(`${baseurl}/api/students/check-trained`, { credentials: "include" });
      return res.json();
    },
  });

  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ["chatUsers", isTrained],
    queryFn: async () => {
      let url = isTrained?.isTrained
        ? `${baseurl}/api/students/assigned`
        : `${baseurl}/api/students/online-trained`;
      const res = await fetch(url, { credentials: "include" });
      return res.json();
    },
    enabled: isTrained !== undefined,
  });

  const { data: messages, isLoading: messagesLoading } = useQuery({
    queryKey: ["chatMessages", selectedStudent?.student_id],
    queryFn: async () => {
      if (!selectedStudent) return [];
      const res = await fetch(`${baseurl}/api/students/get-messages?studentId=${selectedStudent.student_id}`, { credentials: "include" });
      return res.json();
    },
    enabled: !!selectedStudent,
    refetchInterval: 2000,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async ({ to, message }) => {
      const res = await fetch(`${baseurl}/api/students/send-message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to, message }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to send message");
      return res.json();
    },
    onSuccess: () => {
      setMessage("");
      queryClient.invalidateQueries(["chatMessages", selectedStudent?.student_id]);
    },
  });

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (message.trim() && selectedStudent) {
      sendMessageMutation.mutate({
        to: selectedStudent.student_id,
        message,
      });
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (usersLoading || messagesLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-100">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100 p-4">
      <motion.button
        className="px-6 py-3 bg-blue-500 text-white font-semibold rounded-full shadow-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-75"
        onClick={() => setShowChat(true)}
        initial={{ scale: 0.9 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        Open Chat
      </motion.button>

      <AnimatePresence>
        {showChat && (
          <motion.div
            className="flex flex-row w-full max-w-4xl h-full mt-4 bg-white rounded-lg shadow-xl overflow-hidden"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.3 }}
          >
            {/* User List Pane */}
            <div className="w-1/4 border-r border-gray-200 p-4 bg-gray-50 overflow-y-auto">
              <h3 className="text-xl font-bold mb-4">
                {isTrained?.isTrained ? "Assigned Students" : "Online Counselors"}
              </h3>
              <ul>
                {users?.length > 0 ? (
                  users.map((user) => (
                    <li
                      key={user.student_id}
                      onClick={() => setSelectedStudent(user)}
                      className={`flex items-center p-2 rounded-lg mb-2 cursor-pointer transition-colors duration-200 ${
                        selectedStudent?.student_id === user.student_id
                          ? "bg-blue-100 text-blue-800"
                          : "hover:bg-gray-200"
                      }`}
                    >
                      <img
                        src={defaultUserIcon}
                        alt={user.name}
                        className="w-10 h-10 rounded-full mr-3"
                      />
                      <div>
                        <p className="font-semibold">{user.name}</p>
                        <p className="text-sm text-gray-500">({user.is_online ? "Online" : "Offline"})</p>
                      </div>
                    </li>
                  ))
                ) : (
                  <li className="text-gray-500">
                    {isTrained?.isTrained ? "No assigned students found." : "No online counselors found."}
                  </li>
                )}
              </ul>
            </div>

            {/* Chat Pane */}
            <div className="flex flex-col flex-1 relative">
              <button
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
                onClick={() => setShowChat(false)}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              {!selectedStudent ? (
                <div className="flex-1 flex justify-center items-center text-gray-400 text-center">
                  Select a user to start chatting
                </div>
              ) : (
                <>
                  <div className="p-4 border-b border-gray-200 flex items-center">
                    <img
                      src={defaultUserIcon}
                      alt={selectedStudent.name}
                      className="w-10 h-10 rounded-full mr-3"
                    />
                    <div>
                      <h4 className="font-semibold">{selectedStudent.name}</h4>
                      <p className="text-sm text-gray-500">{selectedStudent.is_online ? "Online" : "Online"}</p>
                    </div>
                  </div>

                  <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
                    {messages?.map((msg, index) => (
                      <div
                        key={index}
                        className={`mb-4 flex items-start ${
                          msg.sender_id === authUser?.id ? "flex-row-reverse" : "flex-row"
                        }`}
                      >
                        <img
                          src={defaultUserIcon}
                          alt="Profile"
                          className={`w-8 h-8 rounded-full ${msg.sender_id === authUser?.id ? "ml-3" : "mr-3"}`}
                        />
                        <div
                          className={`p-3 rounded-xl max-w-xs md:max-w-md lg:max-w-lg ${
                            msg.sender_id === authUser?.id ? "bg-blue-500 text-white" : "bg-gray-300 text-gray-900"
                          }`}
                        >
                          {msg.message}
                          <div className="text-xs mt-1 text-right opacity-70">
                            {new Date(msg.created_at).toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>

                  <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200 flex items-center justify-center">
                    <div className="relative w-full max-w-xl">
                      <input
                        type="text"
                        placeholder="Type a message..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <motion.button
                        type="submit"
                        className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-blue-500 text-white rounded-full font-semibold"
                        disabled={!message.trim()}
                        initial={{ scale: 0.9 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Send
                      </motion.button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <button
          onClick={() => navigate(-1)}
          className="btn btn-outline btn-primary flex items-center gap-2"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Back
        </button>
    </div>
  );
};

export default Chatsystemhuman;
