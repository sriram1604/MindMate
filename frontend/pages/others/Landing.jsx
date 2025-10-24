import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const sections = [
  {
    title: "Exercise",
    description: "Engage in physical activities to stay fit and healthy.",
    image: "/images/exercise.jpg",
    link: "/exercise",
  },
  {
    title: "Meditation",
    description: "Relax your mind and reduce stress through guided meditation.",
    image: "/images/meditation.jpg",
    link: "/meditation",
  },
  {
    title: "Games",
    description: "Play fun games to boost your mood and mental agility.",
    image: "/images/games.jpg",
    link: "/games",
  },
  {
    title: "Appointment Booking",
    description: "Book appointments with counsellors easily.",
    image: "/images/appointment.jpg",
    link: "/appointment",
  },
  {
    title: "Peer to peer connections",
    description: "Talk to someone anonymously for support and advice.",
    image: "/images/chat.jpg",
    link: "/chat",
  },
];

export default function LandingPage({user,score}) {
  console.log(user);
  console.log(score);
  
  return (
    <div className="flex flex-col gap-16 p-6">
      {sections.map((section, idx) => (
        <motion.div
          key={idx}
          className={`relative flex flex-col md:flex-row items-center rounded-2xl overflow-hidden group h-80 md:h-96 ${
            idx % 2 === 1 ? "md:flex-row-reverse" : ""
          }`}
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <motion.div
            className="w-full md:w-1/2 overflow-hidden rounded-2xl cursor-pointer"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.5 }}
          >
            <motion.img
              src={section.image}
              alt={section.title}
              className="w-full h-80 md:h-96 object-cover"
              whileHover={{ opacity: 0.5, scale: 1.1 }}
              transition={{ duration: 0.5 }}
            />
          </motion.div>

          <motion.div
            className="w-full md:w-1/2 flex flex-col justify-center p-6 md:p-12 text-center md:text-left"
            whileHover={{ scale: 1.03 }}
            transition={{ duration: 0.3 }}
          >
            <motion.h2
              className="text-3xl md:text-5xl font-bold mb-4"
              whileHover={{ scale: 1.05, color: "#1d4ed8" }}
              transition={{ duration: 0.3 }}
            >
              {section.title}
            </motion.h2>
            <motion.p
              className="text-lg md:text-2xl text-gray-700 mb-6"
              whileHover={{ scale: 1.02, color : "#1d4ed8" }}
              transition={{ duration: 0.3 }}
            >
              {section.description}
            </motion.p>
            <motion.div className="opacity-0 group-hover:opacity-100 transition-all duration-300">
              <Link
                to={section.link}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold text-lg hover:bg-blue-700 transition transform"
              >
                Explore {section.title}
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>
      ))}
    </div>
  );
}
