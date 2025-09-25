import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { 
  Upload, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  PieChart as PieChartIcon, 
  BarChart3,
  Plus,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import TransactionForm from './TransactionForm';
import TransactionList from './TransactionList';

const Dashboard = ({ isDarkMode }) => {
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState('basic'); // 'basic' ou 'advanced'
  const [showAddForm, setShowAddForm] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchSummary = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/excel/summary');
      const data = await response.json();
      setSummary(data);
    } catch (error) {
      console.error('Erro ao buscar resumo:', error);
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/excel/transactions');
      const data = await response.json();
      setTransactions(data.transactions || data);
    } catch (error) {
      console.error('Erro ao buscar transações:', error);
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    await Promise.all([fetchSummary(), fetchTransactions()]);
    setRefreshing(false);
  };

  useEffect(() => {
    fetchSummary();
    fetchTransactions();
  }, []);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://localhost:5000/api/excel/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        await fetchSummary();
        await fetchTransactions();
        alert('Arquivo carregado com sucesso!');
      } else {
        const error = await response.json();
        alert(`Erro: ${error.error}`);
      }
    } catch (error) {
      alert('Erro ao carregar arquivo');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTransactionAdded = async (newTransaction) => {
    await refreshData();
    setShowAddForm(false);
  };

  const handleTransactionUpdated = async (updatedTransaction) => {
    await refreshData();
  };

  const handleTransactionDeleted = async (deletedId) => {
    await refreshData();
  };

  const getAlertIcon = (level) => {
    const iconClass = isDarkMode ? 'text-green-400' : 'text-green-600';
    const warningClass = isDarkMode ? 'text-yellow-400' : 'text-yellow-600';
    const dangerClass = isDarkMode ? 'text-red-400' : 'text-red-600';
    
    switch (level) {
      case 'success':
        return <CheckCircle className={`h-5 w-5 ${iconClass}`} />;
      case 'warning':
        return <AlertTriangle className={`h-5 w-5 ${warningClass}`} />;
      case 'danger':
        return <AlertCircle className={`h-5 w-5 ${dangerClass}`} />;
      default:
        return <CheckCircle className={`h-5 w-5 ${iconClass}`} />;
    }
  };

  const getAlertClass = (level) => {
    switch (level) {
      case 'success':
        return 'animate-pulse-success';
      case 'warning':
        return 'animate-pulse-warning';
      case 'danger':
        return 'animate-pulse-danger';
      default:
        return 'animate-pulse-success';
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  // Dados para gráficos com cores adaptáveis ao modo dark
  const pieData = summary ? [
    { 
      name: 'Receitas', 
      value: summary.total_income, 
      color: isDarkMode ? '#4ade80' : '#4CAF50' 
    },
    { 
      name: 'Despesas', 
      value: summary.total_expenses, 
      color: isDarkMode ? '#f87171' : '#F44336' 
    }
  ] : [];

  const barData = summary ? [
    { 
      name: 'Necessidades (50%)', 
      value: summary.budget_50_30_20.necessidades, 
      color: isDarkMode ? '#4ade80' : '#4CAF50' 
    },
    { 
      name: 'Desejos (30%)', 
      value: summary.budget_50_30_20.desejos, 
      color: isDarkMode ? '#fb923c' : '#FF9800' 
    },
    { 
      name: 'Poupança (20%)', 
      value: summary.budget_50_30_20.poupanca, 
      color: isDarkMode ? '#60a5fa' : '#2196F3' 
    }
  ] : [];

  return (
    <div className={`min-h-screen py-8 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-slate-900 via-gray-900 to-slate-900' 
        : 'bg-gray-50'
    }`}>
      <div className="container mx-auto px-4 space-y-8">
        
        {/* Seção de Upload e Controles */}
        <Card className={`${
          isDarkMode 
            ? 'bg-gray-800/80 border-gray-700' 
            : 'bg-white/80 border-white/20'
        } backdrop-blur-xl rounded-3xl shadow-xl p-6 animate-slideInUp`}>
          <CardHeader>
            <CardTitle className={`text-2xl font-bold flex items-center space-x-2 ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>
              <Upload className="h-6 w-6 text-blue-600" />
              <span>Carregar Planilha Excel</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-4">
              <div className="flex-1">
                <Input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileUpload}
                  disabled={loading}
                  className={`w-full px-4 py-3 rounded-2xl border-0 backdrop-blur-xl shadow-inner focus:shadow-lg transition-all duration-300 focus:outline-none focus:ring-4 ${
                    isDarkMode 
                      ? 'bg-gray-700/80 text-gray-200 placeholder-gray-400 focus:ring-blue-500/30' 
                      : 'bg-white/80 text-gray-800 placeholder-gray-500 focus:ring-blue-500/30'
                  }`}
                />
              </div>
              <div className="flex space-x-2">
                <Button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="px-6 py-3 rounded-2xl font-semibold text-sm transition-all duration-300 ease-out shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 border-0 focus:outline-none focus:ring-4 bg-educash-gradient text-white"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Transação
                </Button>
                <Button
                  onClick={refreshData}
                  disabled={refreshing}
                  className={`px-6 py-3 rounded-2xl font-semibold text-sm transition-all duration-300 ease-out shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 border-0 focus:outline-none focus:ring-4 ${
                    isDarkMode 
                      ? 'bg-gray-700/50 text-gray-200 border border-gray-600 hover:bg-gray-600/50 focus:ring-gray-500/30' 
                      : 'bg-white/20 text-gray-800 border border-gray-200 hover:bg-white/30 focus:ring-gray-300/30'
                  }`}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                  Atualizar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Formulário de Nova Transação */}
        {showAddForm && (
          <div className="animate-slideInUp">
            <TransactionForm 
              onTransactionAdded={handleTransactionAdded}
              onClose={() => setShowAddForm(false)}
              isDarkMode={isDarkMode}
            />
          </div>
        )}

        {/* Botões de Modo */}
        <div className="flex justify-center space-x-4 animate-slideInUp" style={{animationDelay: '0.2s'}}>
          <Button
            onClick={() => setViewMode('basic')}
            className={`btn-iphone ${viewMode === 'basic' ? 'btn-iphone-primary' : 'btn-iphone-secondary'} micro-bounce ${
              isDarkMode && viewMode !== 'basic' ? 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50' : ''
            }`}
          >
            <DollarSign className="h-4 w-4 mr-2" />
            Modo Básico
          </Button>
          <Button
            onClick={() => setViewMode('advanced')}
            className={`btn-iphone ${viewMode === 'advanced' ? 'btn-iphone-primary' : 'btn-iphone-secondary'} micro-bounce ${
              isDarkMode && viewMode !== 'advanced' ? 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50' : ''
            }`}
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            Modo Avançado
          </Button>
        </div>

        {summary && (
          <>
            {/* Alerta de Status */}
            <Card className={`${
              isDarkMode 
                ? 'bg-gray-800/80 border-gray-700' 
                : 'bg-white/80 border-white/20'
            } backdrop-blur-xl rounded-3xl shadow-xl ${getAlertClass(summary.alert.level)} animate-slideInUp`} style={{animationDelay: '0.3s'}}>
              <CardContent className="flex items-center justify-center space-x-3 py-4">
                {getAlertIcon(summary.alert.level)}
                <span className={`font-semibold ${
                  isDarkMode ? 'text-gray-200' : 'text-gray-800'
                }`}>{summary.alert.message}</span>
              </CardContent>
            </Card>

            {viewMode === 'basic' ? (
              /* Modo Básico */
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Saldo Atual */}
                  <Card className={`${
                    isDarkMode 
                      ? 'bg-gray-800/80 border-gray-700' 
                      : 'bg-white/80 border-white/20'
                  } backdrop-blur-xl rounded-3xl shadow-xl hover-lift animate-slideInLeft`} style={{animationDelay: '0.4s'}}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className={`${
                        isDarkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>Saldo Atual</CardTitle>
                      <DollarSign className={`h-4 w-4 ${
                        summary.balance >= 0 
                          ? isDarkMode ? 'text-green-400' : 'text-green-600'
                          : isDarkMode ? 'text-red-400' : 'text-red-600'
                      }`} />
                    </CardHeader>
                    <CardContent>
                      <div className={`text-2xl font-bold ${
                        summary.balance >= 0 
                          ? isDarkMode ? 'text-green-400' : 'text-green-600'
                          : isDarkMode ? 'text-red-400' : 'text-red-600'
                      }`}>
                        {formatCurrency(summary.balance)}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Total de Receitas */}
                  <Card className={`${
                    isDarkMode 
                      ? 'bg-gray-800/80 border-gray-700' 
                      : 'bg-white/80 border-white/20'
                  } backdrop-blur-xl rounded-3xl shadow-xl hover-lift animate-slideInUp`} style={{animationDelay: '0.5s'}}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className={`${
                        isDarkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>Total de Receitas</CardTitle>
                      <TrendingUp className={`h-4 w-4 ${
                        isDarkMode ? 'text-green-400' : 'text-green-600'
                      }`} />
                    </CardHeader>
                    <CardContent>
                      <div className={`text-2xl font-bold ${
                        isDarkMode ? 'text-green-400' : 'text-green-600'
                      }`}>
                        {formatCurrency(summary.total_income)}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Total de Despesas */}
                  <Card className={`${
                    isDarkMode 
                      ? 'bg-gray-800/80 border-gray-700' 
                      : 'bg-white/80 border-white/20'
                  } backdrop-blur-xl rounded-3xl shadow-xl hover-lift animate-slideInRight`} style={{animationDelay: '0.6s'}}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className={`${
                        isDarkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>Total de Despesas</CardTitle>
                      <TrendingDown className={`h-4 w-4 ${
                        isDarkMode ? 'text-red-400' : 'text-red-600'
                      }`} />
                    </CardHeader>
                    <CardContent>
                      <div className={`text-2xl font-bold ${
                        isDarkMode ? 'text-red-400' : 'text-red-600'
                      }`}>
                        {formatCurrency(summary.total_expenses)}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Planejamento Financeiro - Regra 50/30/20 */}
                <Card className={`${
                  isDarkMode 
                    ? 'bg-gray-800/80 border-gray-700' 
                    : 'bg-white/80 border-white/20'
                } backdrop-blur-xl rounded-3xl shadow-xl animate-slideInUp`} style={{animationDelay: '0.7s'}}>
                  <CardHeader>
                    <CardTitle className={`${
                      isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}>Planejamento Financeiro - Regra 50/30/20</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className={`p-6 rounded-2xl border ${
                        isDarkMode 
                          ? 'bg-green-900/30 border-green-700/50' 
                          : 'bg-green-50 border-green-200'
                      }`}>
                        <h3 className={`font-semibold mb-2 ${
                          isDarkMode ? 'text-green-400' : 'text-green-700'
                        }`}>Necessidades (50%)</h3>
                        <div className={`text-2xl font-bold mb-2 ${
                          isDarkMode ? 'text-green-300' : 'text-green-600'
                        }`}>
                          {formatCurrency(summary.budget_50_30_20.necessidades)}
                        </div>
                        <p className={`text-sm ${
                          isDarkMode ? 'text-green-400' : 'text-green-600'
                        }`}>Gastos essenciais</p>
                      </div>
                      
                      <div className={`p-6 rounded-2xl border ${
                        isDarkMode 
                          ? 'bg-orange-900/30 border-orange-700/50' 
                          : 'bg-orange-50 border-orange-200'
                      }`}>
                        <h3 className={`font-semibold mb-2 ${
                          isDarkMode ? 'text-orange-400' : 'text-orange-700'
                        }`}>Desejos (30%)</h3>
                        <div className={`text-2xl font-bold mb-2 ${
                          isDarkMode ? 'text-orange-300' : 'text-orange-600'
                        }`}>
                          {formatCurrency(summary.budget_50_30_20.desejos)}
                        </div>
                        <p className={`text-sm ${
                          isDarkMode ? 'text-orange-400' : 'text-orange-600'
                        }`}>Lazer e entretenimento</p>
                      </div>
                      
                      <div className={`p-6 rounded-2xl border ${
                        isDarkMode 
                          ? 'bg-blue-900/30 border-blue-700/50' 
                          : 'bg-blue-50 border-blue-200'
                      }`}>
                        <h3 className={`font-semibold mb-2 ${
                          isDarkMode ? 'text-blue-400' : 'text-blue-700'
                        }`}>Poupança (20%)</h3>
                        <div className={`text-2xl font-bold mb-2 ${
                          isDarkMode ? 'text-blue-300' : 'text-blue-600'
                        }`}>
                          {formatCurrency(summary.budget_50_30_20.poupanca)}
                        </div>
                        <p className={`text-sm ${
                          isDarkMode ? 'text-blue-400' : 'text-blue-600'
                        }`}>Investimentos e reservas</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              /* Modo Avançado */
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Gráfico de Pizza */}
                <Card className={`${
                  isDarkMode 
                    ? 'bg-gray-800/80 border-gray-700' 
                    : 'bg-white/80 border-white/20'
                } backdrop-blur-xl rounded-3xl shadow-xl animate-slideInLeft`} style={{animationDelay: '0.4s'}}>
                  <CardHeader>
                    <CardTitle className={`flex items-center space-x-2 ${
                      isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}>
                      <PieChartIcon className="h-6 w-6 text-purple-600" />
                      <span>Distribuição Financeira</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value) => formatCurrency(value)}
                          contentStyle={{
                            backgroundColor: isDarkMode ? '#374151' : '#ffffff',
                            border: isDarkMode ? '1px solid #4b5563' : '1px solid #e5e7eb',
                            borderRadius: '8px',
                            color: isDarkMode ? '#f3f4f6' : '#111827'
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Gráfico de Barras */}
                <Card className={`${
                  isDarkMode 
                    ? 'bg-gray-800/80 border-gray-700' 
                    : 'bg-white/80 border-white/20'
                } backdrop-blur-xl rounded-3xl shadow-xl animate-slideInRight`} style={{animationDelay: '0.5s'}}>
                  <CardHeader>
                    <CardTitle className={`flex items-center space-x-2 ${
                      isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}>
                      <BarChart3 className="h-6 w-6 text-indigo-600" />
                      <span>Orçamento 50/30/20</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={barData}>
                        <CartesianGrid 
                          strokeDasharray="3 3" 
                          stroke={isDarkMode ? '#4b5563' : '#e5e7eb'}
                        />
                        <XAxis 
                          dataKey="name" 
                          tick={{ 
                            fontSize: 12, 
                            fill: isDarkMode ? '#d1d5db' : '#374151' 
                          }}
                          interval={0}
                          angle={-45}
                          textAnchor="end"
                          height={80}
                        />
                        <YAxis 
                          tick={{ 
                            fontSize: 12, 
                            fill: isDarkMode ? '#d1d5db' : '#374151' 
                          }} 
                        />
                        <Tooltip 
                          formatter={(value) => formatCurrency(value)}
                          contentStyle={{
                            backgroundColor: isDarkMode ? '#374151' : '#ffffff',
                            border: isDarkMode ? '1px solid #4b5563' : '1px solid #e5e7eb',
                            borderRadius: '8px',
                            color: isDarkMode ? '#f3f4f6' : '#111827'
                          }}
                        />
                        <Bar 
                          dataKey="value" 
                          fill={isDarkMode ? '#4ade80' : '#4CAF50'} 
                          radius={[4, 4, 0, 0]} 
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            )}
          </>
        )}

        {/* Lista de Transações */}
        <div className="animate-slideInUp" style={{animationDelay: '0.8s'}}>
          <TransactionList 
            transactions={transactions}
            onTransactionUpdated={handleTransactionUpdated}
            onTransactionDeleted={handleTransactionDeleted}
            isDarkMode={isDarkMode}
          />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

