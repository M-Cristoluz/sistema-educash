import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import EnhancedCharts from './components/EnhancedCharts';
import './App.css';

function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);

  // Carregar preferência do modo dark do localStorage
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('educash-dark-mode');
    if (savedDarkMode) {
      setIsDarkMode(JSON.parse(savedDarkMode));
    }
  }, []);

  // Salvar preferência do modo dark no localStorage
  useEffect(() => {
    localStorage.setItem('educash-dark-mode', JSON.stringify(isDarkMode));
    
    // Aplicar classe ao body para transições globais
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [isDarkMode]);

  // Buscar dados do resumo e transações
  const fetchData = async () => {
    try {
      const [summaryResponse, transactionsResponse] = await Promise.all([
        fetch('http://localhost:5000/api/excel/summary'),
        fetch('http://localhost:5000/api/excel/transactions')
      ]);
      
      if (summaryResponse.ok) {
        const summaryData = await summaryResponse.json();
        setSummary(summaryData);
      }
      
      if (transactionsResponse.ok) {
        const transactionsData = await transactionsResponse.json();
        setTransactions(transactionsData.transactions || transactionsData);
      }
    } catch (error) {
      console.error('Erro ao buscar dados:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toggleDarkMode = () => {
    setIsDarkMode(prev => !prev);
  };

  return (
    <div className={`min-h-screen transition-all duration-500 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' 
        : 'bg-gradient-to-br from-gray-50 via-white to-gray-100'
    }`}>
      <Header isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
      
      <main className="relative">
        {/* Dashboard Principal */}
        <div className={isDarkMode ? 'dark-mode' : ''}>
          <Dashboard 
            isDarkMode={isDarkMode}
            onDataUpdate={fetchData}
          />
        </div>
        
        {/* Gráficos Aprimorados */}
        {summary && (
          <div className="container mx-auto px-4 py-8">
            <EnhancedCharts 
              summary={summary}
              transactions={transactions}
              isDarkMode={isDarkMode}
            />
          </div>
        )}
      </main>
      
      {/* Footer */}
      <footer className={`${
        isDarkMode 
          ? 'bg-gray-900 border-gray-800' 
          : 'bg-white border-gray-200'
      } border-t py-8 mt-16 transition-all duration-500`}>
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-4 mb-4">
            <div className={`w-2 h-2 rounded-full ${
              isDarkMode ? 'bg-blue-400' : 'bg-green-500'
            } animate-pulse`}></div>
            <p className={`text-sm font-medium ${
              isDarkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Sistema EDUCA$H - Versão 2.0 Aprimorada
            </p>
          </div>
          <p className={`text-xs ${
            isDarkMode ? 'text-gray-500' : 'text-gray-500'
          }`}>
            © 2025 EDUCA$H. Desenvolvido com ❤️ para educação financeira.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;

