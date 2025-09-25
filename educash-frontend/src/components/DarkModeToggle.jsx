import React from 'react';
import { Button } from './ui/button';
import { Sun, Moon } from 'lucide-react';

const DarkModeToggle = ({ isDarkMode, toggleDarkMode }) => {
  return (
    <Button
      onClick={toggleDarkMode}
      className={`p-3 rounded-full transition-all duration-300 ease-out shadow-lg hover:shadow-xl transform hover:scale-110 active:scale-95 border-0 focus:outline-none focus:ring-4 ${
        isDarkMode
          ? 'bg-yellow-500 text-yellow-900 hover:bg-yellow-400 focus:ring-yellow-300'
          : 'bg-gray-800 text-yellow-400 hover:bg-gray-700 focus:ring-gray-300'
      }`}
      title={isDarkMode ? 'Ativar modo claro' : 'Ativar modo escuro'}
    >
      {isDarkMode ? (
        <Sun className="h-5 w-5 animate-spin" style={{ animationDuration: '3s' }} />
      ) : (
        <Moon className="h-5 w-5" />
      )}
    </Button>
  );
};

export default DarkModeToggle;

