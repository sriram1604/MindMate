import { useEffect } from "react";
import logo from "../assets/images/logo.png";

export default function LoadingScreen({ onFinish }) {
  useEffect(() => {
    const timer = setTimeout(() => onFinish(), 2500); // show loader 2.5s
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-center items-center bg-base-100">
     
      <img src={logo} alt="MindMate" className="w-24 mb-6 animate-bounce" />

      
      <div className="w-64 h-3 bg-gray-300 rounded-full overflow-hidden">
        <div className="h-3 bg-primary rounded-full animate-loadingBar"></div>
      </div>

      <style>
        {`
          @keyframes loadingBar {
            0% { width: 0%; }
            50% { width: 80%; }
            100% { width: 100%; }
          }
          .animate-loadingBar {
            animation: loadingBar 2.5s ease-in-out forwards;
          }
        `}
      </style>
    </div>
  );
}
