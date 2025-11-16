import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  const handleGoHome = () => {
    navigate("/");
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-indigo-100 px-4">
      <div className="max-w-md w-full text-center">
        {/* Animated 404 Graphic */}
        <div className="relative mb-8">
          <div className="w-48 h-48 mx-auto bg-gradient-to-br from-purple-400 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
            <div className="text-white text-6xl font-bold">404</div>
          </div>
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-pink-400 rounded-full opacity-20 animate-pulse"></div>
          <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-blue-400 rounded-full opacity-30 animate-bounce"></div>
        </div>

        {/* Main Content */}
        <h1 className="text-4xl font-bold text-gray-800 mb-4 font-playfair">
          Page Not Found
        </h1>
        
        <p className="text-gray-600 mb-2">
          Oops! The page you're looking for doesn't exist.
        </p>
        
        <p className="text-sm text-gray-500 mb-8 bg-white/50 p-3 rounded-lg">
          Attempted URL: <span className="font-mono text-purple-600">{location.pathname}</span>
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={handleGoHome}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg font-semibold shadow-md hover:shadow-lg transform hover:-translate-y-1 transition-all duration-200 flex items-center justify-center gap-2"
          >
            <i className="fas fa-home"></i>
            Return to Home
          </button>
          
          <button
            onClick={handleGoBack}
            className="px-6 py-3 bg-white text-purple-600 border border-purple-200 rounded-lg font-semibold shadow-sm hover:shadow-md transform hover:-translate-y-1 transition-all duration-200 flex items-center justify-center gap-2 hover:bg-purple-50"
          >
            <i className="fas fa-arrow-left"></i>
            Go Back
          </button>
        </div>

        {/* Quick Links */}
        <div className="mt-12 pt-8 border-t border-purple-200">
          <p className="text-gray-500 text-sm mb-4">You might be looking for:</p>
          <div className="flex flex-wrap justify-center gap-3">
            {["Shop", "Collections", "About", "Contact"].map((link) => (
              <a
                key={link}
                href={`/${link.toLowerCase()}`}
                className="px-4 py-2 bg-white/70 text-purple-700 rounded-full text-sm font-medium hover:bg-white hover:shadow-md transition-all duration-200 border border-purple-100"
              >
                {link}
              </a>
            ))}
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="mt-12 text-purple-300">
          <i className="fas fa-gem text-2xl animate-pulse"></i>
        </div>
      </div>
    </div>
  );
};

export default NotFound;