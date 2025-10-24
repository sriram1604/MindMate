import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import logo from '../../src/assets/images/logo.png'
import med from  '../../src/assets/images/med.jpg';
import brain from '../../src/assets/images/brain.jpg';
import paint from '../../src/assets/images/paint.jpg';
import chess from '../../src/assets/images/chess.jpg';
import sudoku from '../../src/assets/images/sudoko.jpg';
import car from '../../src/assets/images/car.jpg';

const games = [
  {
    id: 1,
    title: "Chess Master",
    description: "Play real-time or daily chess matches against friends, AI, or players around the world.",
    image: chess,
    link: "https://www.chess.com/play",
  },
  {
    id: 2,
    title: "Sudoku Puzzle",
    description: "Solve classic Sudoku grids of varying difficulty and improve your logic skills every day.",
    image: sudoku,
    link: "https://sudoku.com",
  },
  {
    id: 3,
    title: "BreathSphere",
    description: "Guided breathing exercises with a relaxing sphere animation to help you focus and unwind.",
    image: med,
    link: "https://xhalr.com/",
  },
  {
    id: 4,
    title: "MindMaze",
    description: "Interactive brain-teaser activities and thinking games to boost memory and problem solving.",
    image: brain,
    link: "https://kidshelpline.com.au/games/thinking-brain",
  },
  {
    id: 5,
    title: "Paintora",
    description: "Color beautiful mandala patterns online and create your own relaxing digital art.",
    image: paint,
    link: "https://www.supercoloring.com/coloring-pages/mandala",
  },
  {
    id: 6,
    title: "Slow Roads",
    description: "A calm, endless driving experience through procedurally generated landscapes—no goals, just scenery.",
    image: car,
    link: "https://slowroads.io/",
  },
];


export default function GamesPage() {
  const [screenTime, setScreenTime] = useState(() => {
    const savedTime = localStorage.getItem('screenTime');
    return savedTime ? parseInt(savedTime, 10) : 0;
  });

  useEffect(() => {
    const intervalId = setInterval(() => {
      setScreenTime(prevTime => {
        const newTime = prevTime + 1;
        localStorage.setItem('screenTime', newTime.toString());
        return newTime;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, []); 

  const handlePlay = (gameLink) => {
    window.location.href = `${gameLink}`;
  };

  return (
    <div className="min-h-screen bg-base-100  p-6">
      
      <nav className="mb-8">
        <a 
          href="/" 
          className=" hover:text-gray-400 transition-colors duration-200"
        >
          &larr; Back to navigate
        </a>
      </nav>

      
      <h1 className="text-3xl font-bold mb-6 flex items-center">
        <img src={logo} alt="Games Logo" className="h-8 w-8 mr-2" />
        MindMate Games Collection
      </h1>
      
      <div className="mb-6 text-lg">
        ⏱ Screen Time: <span className="font-semibold">{screenTime}s</span>
      </div>
      
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {games.map((game) => (
          <div
            key={game.id}
            className="group relative border-2 border-secondary h-96 w-60 rounded-3xl overflow-hidden shadow-lg mx-auto"
          >
            <img
              src={game.image}
              alt={game.title}
              className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-50"
            />
            
            <div className="absolute inset-0 flex flex-col items-center justify-end p-4 text-center transition-opacity duration-300 opacity-0 group-hover:opacity-100">
              <h2 className="text-xl font-bold mb-2">{game.title}</h2>
              <p className="text-sm mb-4">{game.description}</p>
              <button
                onClick={() => handlePlay(game.link)}
                className="w-full py-2 bg-secondary hover:bg-pink-600 rounded-lg font-medium transition"
              >
                ▶ Play
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}