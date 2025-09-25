import React from 'react';
import educashLogo from '../assets/educash-logo.png';
import DarkModeToggle from './DarkModeToggle';

const Header = ({ isDarkMode, toggleDarkMode }) => {
  return (
    <header className={`${
      isDarkMode 
        ? 'bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900' 
        : 'bg-educash-gradient'
    } shadow-2xl relative overflow-hidden transition-all duration-500`}>
      {/* Efeito de brilho */}
      <div className={`absolute inset-0 ${
        isDarkMode 
          ? 'bg-gradient-to-r from-transparent via-blue-500/5 to-transparent' 
          : 'bg-gradient-to-r from-transparent via-white/10 to-transparent'
      } animate-pulse`}></div>
      
      <div className="container mx-auto px-4 py-8 relative z-10">
        <div className="flex items-center justify-between animate-slideInUp">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <img 
                src={educashLogo} 
                alt="EDUCA$H Logo" 
                className="h-20 w-auto hover-glow transition-all duration-500 hover:scale-110"
              />
              {/* Efeito de halo */}
              <div className={`absolute inset-0 ${
                isDarkMode 
                  ? 'bg-gradient-to-r from-blue-400/20 to-purple-400/20' 
                  : 'bg-gradient-to-r from-yellow-400/20 to-green-400/20'
              } rounded-full blur-xl -z-10`}></div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <DarkModeToggle isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
            
            {/* Indicador de Status */}
            <div className={`flex items-center space-x-2 px-4 py-2 rounded-full ${
              isDarkMode 
                ? 'bg-gray-800/50 border border-gray-700' 
                : 'bg-white/20 border border-white/30'
            } backdrop-blur-xl`}>
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className={`text-sm font-medium ${
                isDarkMode ? 'text-gray-300' : 'text-white'
              }`}>Online</span>
            </div>
          </div>
        </div>
        
        <div className="text-center mt-4 animate-slideInUp" style={{animationDelay: '0.2s'}}>
          <p className={`text-lg font-bold tracking-wider ${
            isDarkMode ? 'text-gray-300' : 'text-educash-gray'
          }`}>
            MENTE RICA, FUTURO BRILHANTE.
          </p>
          <div className={`w-24 h-1 mx-auto mt-2 rounded-full ${
            isDarkMode ? 'bg-blue-400' : 'bg-educash-yellow'
          }`}></div>
        </div>
        
        {/* Barra de navegação adicional */}
        <div className="mt-6 flex items-center justify-center animate-slideInUp" style={{animationDelay: '0.4s'}}>
          <div className={`flex items-center space-x-6 px-6 py-3 rounded-full ${
            isDarkMode 
              ? 'bg-gray-800/30 border border-gray-700/50' 
              : 'bg-white/10 border border-white/20'
          } backdrop-blur-xl`}>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-400 rounded-full"></div>
              <span className={`text-sm font-medium ${
                isDarkMode ? 'text-gray-300' : 'text-white'
              }`}>Dashboard</span>
            </div>
            <div className={`w-px h-4 ${
              isDarkMode ? 'bg-gray-600' : 'bg-white/30'
            }`}></div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
              <span className={`text-sm font-medium ${
                isDarkMode ? 'text-gray-300' : 'text-white'
              }`}>Análises</span>
            </div>
            <div className={`w-px h-4 ${
              isDarkMode ? 'bg-gray-600' : 'bg-white/30'
            }`}></div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-purple-400 rounded-full"></div>
              <span className={`text-sm font-medium ${
                isDarkMode ? 'text-gray-300' : 'text-white'
              }`}>Relatórios</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Ondas decorativas */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg 
          viewBox="0 0 1200 120" 
          preserveAspectRatio="none" 
          className={`w-full h-8 transition-all duration-500 ${
            isDarkMode ? 'fill-gray-900' : 'fill-gray-50'
          }`}
        >
          <path d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" opacity=".25"></path>
          <path d="M0,0V15.81C13,36.92,27.64,56.86,47.69,72.05,99.41,111.27,165,111,224.58,91.58c31.15-10.15,60.09-26.07,89.67-39.8,40.92-19,84.73-46,130.83-49.67,36.26-2.85,70.9,9.42,98.6,31.56,31.77,25.39,62.32,62,103.63,73,40.44,10.79,81.35-6.69,119.13-24.28s75.16-39,116.92-43.05c59.73-5.85,113.28,22.88,168.9,38.84,30.2,8.66,59,6.17,87.09-7.5,22.43-10.89,48-26.93,60.65-49.24V0Z" opacity=".5"></path>
          <path d="M0,0V5.63C149.93,59,314.09,71.32,475.83,42.57c43-7.64,84.23-20.12,127.61-26.46,59-8.63,112.48,12.24,165.56,35.4C827.93,77.22,886,95.24,951.2,90c86.53-7,172.46-45.71,248.8-84.81V0Z"></path>
        </svg>
      </div>
    </header>
  );
};

export default Header;

