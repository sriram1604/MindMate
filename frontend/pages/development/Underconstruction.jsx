import { useNavigate } from "react-router-dom";
import underconstruction from '../../src/assets/images/underconstruction.jpg';

export default function UnderConstruction() {
  const navigate = useNavigate();

  return (
    <div className="relative h-screen w-screen flex flex-col justify-center items-center overflow-hidden">
      
      {/* Fixed background image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${underconstruction})`, backgroundAttachment: 'fixed' }}
      ></div>

      {/* Overlay to darken the background */}
      <div className="absolute inset-0 bg-black/50"></div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center">
        

        <button
          onClick={() => navigate(-1)}
          className="px-6 py-3 bg-secondary text-white font-semibold rounded-lg shadow-lg transform transition-transform duration-500 hover:scale-110 animate-bounce"
        >
          &larr; Back
        </button>
      </div>
    </div>
  );
}
