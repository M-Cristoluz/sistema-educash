import React, { useState, useEffect } from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  LineChart,
  Line,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  Area,
  AreaChart
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { 
  PieChart as PieChartIcon, 
  BarChart3, 
  TrendingUp,
  Calendar,
  Zap,
  Eye
} from 'lucide-react';

const EnhancedCharts = ({ summary, transactions, isDarkMode }) => {
  const [activeChart, setActiveChart] = useState('pie');
  const [animationKey, setAnimationKey] = useState(0);

  // Dados para gráfico de pizza com animação
  const pieData = summary ? [
    { 
      name: 'Receitas', 
      value: summary.total_income, 
      color: isDarkMode ? '#4ade80' : '#22c55e',
      percentage: ((summary.total_income / (summary.total_income + summary.total_expenses)) * 100).toFixed(1)
    },
    { 
      name: 'Despesas', 
      value: summary.total_expenses, 
      color: isDarkMode ? '#f87171' : '#ef4444',
      percentage: ((summary.total_expenses / (summary.total_income + summary.total_expenses)) * 100).toFixed(1)
    }
  ] : [];

  // Dados para gráfico de barras da regra 50/30/20
  const budgetData = summary ? [
    { 
      name: 'Necessidades', 
      budget: summary.budget_50_30_20.necessidades, 
      color: isDarkMode ? '#10b981' : '#059669',
      percentage: '50%'
    },
    { 
      name: 'Desejos', 
      budget: summary.budget_50_30_20.desejos, 
      color: isDarkMode ? '#f59e0b' : '#d97706',
      percentage: '30%'
    },
    { 
      name: 'Poupança', 
      budget: summary.budget_50_30_20.poupanca, 
      color: isDarkMode ? '#3b82f6' : '#2563eb',
      percentage: '20%'
    }
  ] : [];

  // Dados para gráfico de linha temporal
  const getTimelineData = () => {
    if (!transactions || transactions.length === 0) return [];
    
    const monthlyData = {};
    
    transactions.forEach(transaction => {
      const date = new Date(transaction.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          month: monthKey,
          receitas: 0,
          despesas: 0,
          saldo: 0
        };
      }
      
      if (transaction.type === 'Entrada') {
        monthlyData[monthKey].receitas += transaction.value;
      } else {
        monthlyData[monthKey].despesas += Math.abs(transaction.value);
      }
      
      monthlyData[monthKey].saldo = monthlyData[monthKey].receitas - monthlyData[monthKey].despesas;
    });
    
    return Object.values(monthlyData).sort((a, b) => a.month.localeCompare(b.month));
  };

  const timelineData = getTimelineData();

  // Tooltip customizado
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className={`p-4 rounded-2xl shadow-xl border ${
          isDarkMode 
            ? 'bg-gray-800 border-gray-700 text-white' 
            : 'bg-white border-gray-200 text-gray-900'
        }`}>
          <p className="font-semibold mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {entry.name}: {new Intl.NumberFormat('pt-BR', {
                style: 'currency',
                currency: 'BRL'
              }).format(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Animação de entrada
  useEffect(() => {
    setAnimationKey(prev => prev + 1);
  }, [activeChart, isDarkMode]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const chartButtons = [
    { id: 'pie', label: 'Pizza', icon: PieChartIcon },
    { id: 'bar', label: 'Barras', icon: BarChart3 },
    { id: 'line', label: 'Tendência', icon: TrendingUp },
    { id: 'area', label: 'Área', icon: Calendar }
  ];

  return (
    <div className="space-y-6">
      {/* Seletor de Gráficos */}
      <Card className={`${
        isDarkMode 
          ? 'bg-gray-800/80 border-gray-700' 
          : 'bg-white/80 border-white/20'
      } backdrop-blur-xl rounded-3xl shadow-xl p-6 animate-slideInUp`}>
        <CardHeader>
          <CardTitle className={`text-2xl font-bold flex items-center space-x-2 ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}>
            <Eye className="h-6 w-6 text-blue-600" />
            <span>Visualizações Avançadas</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {chartButtons.map(({ id, label, icon: Icon }) => (
              <Button
                key={id}
                onClick={() => setActiveChart(id)}
                className={`px-6 py-3 rounded-2xl font-semibold text-sm transition-all duration-300 ease-out shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 border-0 focus:outline-none focus:ring-4 ${
                  activeChart === id
                    ? isDarkMode
                      ? 'bg-blue-600 text-white'
                      : 'bg-educash-gradient text-white'
                    : isDarkMode
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      : 'bg-white/20 text-gray-800 border border-gray-200 hover:bg-white/30'
                }`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico Principal */}
        <Card className={`${
          isDarkMode 
            ? 'bg-gray-800/80 border-gray-700' 
            : 'bg-white/80 border-white/20'
        } backdrop-blur-xl rounded-3xl shadow-xl p-6 animate-slideInLeft`}>
          <CardHeader>
            <CardTitle className={`text-xl font-bold flex items-center space-x-2 ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>
              <Zap className="h-5 w-5 text-purple-600" />
              <span>
                {activeChart === 'pie' && 'Distribuição Financeira'}
                {activeChart === 'bar' && 'Orçamento 50/30/20'}
                {activeChart === 'line' && 'Evolução Temporal'}
                {activeChart === 'area' && 'Fluxo de Caixa'}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              {activeChart === 'pie' && (
                <PieChart key={animationKey}>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    innerRadius={40}
                    paddingAngle={5}
                    dataKey="value"
                    animationBegin={0}
                    animationDuration={1000}
                    label={({ name, percentage }) => `${name} ${percentage}%`}
                    labelLine={false}
                  >
                    {pieData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.color}
                        stroke={isDarkMode ? '#374151' : '#ffffff'}
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                </PieChart>
              )}

              {activeChart === 'bar' && (
                <BarChart key={animationKey} data={budgetData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#374151' : '#e5e7eb'} />
                  <XAxis 
                    dataKey="name" 
                    tick={{ fontSize: 12, fill: isDarkMode ? '#d1d5db' : '#6b7280' }}
                    axisLine={{ stroke: isDarkMode ? '#4b5563' : '#d1d5db' }}
                  />
                  <YAxis 
                    tick={{ fontSize: 12, fill: isDarkMode ? '#d1d5db' : '#6b7280' }}
                    axisLine={{ stroke: isDarkMode ? '#4b5563' : '#d1d5db' }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar 
                    dataKey="budget" 
                    radius={[8, 8, 0, 0]}
                    animationDuration={1000}
                  >
                    {budgetData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              )}

              {activeChart === 'line' && (
                <LineChart key={animationKey} data={timelineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#374151' : '#e5e7eb'} />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fontSize: 12, fill: isDarkMode ? '#d1d5db' : '#6b7280' }}
                    axisLine={{ stroke: isDarkMode ? '#4b5563' : '#d1d5db' }}
                  />
                  <YAxis 
                    tick={{ fontSize: 12, fill: isDarkMode ? '#d1d5db' : '#6b7280' }}
                    axisLine={{ stroke: isDarkMode ? '#4b5563' : '#d1d5db' }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="receitas" 
                    stroke={isDarkMode ? '#4ade80' : '#22c55e'}
                    strokeWidth={3}
                    dot={{ fill: isDarkMode ? '#4ade80' : '#22c55e', strokeWidth: 2, r: 6 }}
                    activeDot={{ r: 8, stroke: isDarkMode ? '#4ade80' : '#22c55e', strokeWidth: 2 }}
                    animationDuration={1500}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="despesas" 
                    stroke={isDarkMode ? '#f87171' : '#ef4444'}
                    strokeWidth={3}
                    dot={{ fill: isDarkMode ? '#f87171' : '#ef4444', strokeWidth: 2, r: 6 }}
                    activeDot={{ r: 8, stroke: isDarkMode ? '#f87171' : '#ef4444', strokeWidth: 2 }}
                    animationDuration={1500}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="saldo" 
                    stroke={isDarkMode ? '#3b82f6' : '#2563eb'}
                    strokeWidth={3}
                    strokeDasharray="5 5"
                    dot={{ fill: isDarkMode ? '#3b82f6' : '#2563eb', strokeWidth: 2, r: 6 }}
                    activeDot={{ r: 8, stroke: isDarkMode ? '#3b82f6' : '#2563eb', strokeWidth: 2 }}
                    animationDuration={1500}
                  />
                </LineChart>
              )}

              {activeChart === 'area' && (
                <AreaChart key={animationKey} data={timelineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#374151' : '#e5e7eb'} />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fontSize: 12, fill: isDarkMode ? '#d1d5db' : '#6b7280' }}
                    axisLine={{ stroke: isDarkMode ? '#4b5563' : '#d1d5db' }}
                  />
                  <YAxis 
                    tick={{ fontSize: 12, fill: isDarkMode ? '#d1d5db' : '#6b7280' }}
                    axisLine={{ stroke: isDarkMode ? '#4b5563' : '#d1d5db' }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="receitas"
                    stackId="1"
                    stroke={isDarkMode ? '#4ade80' : '#22c55e'}
                    fill={isDarkMode ? '#4ade8080' : '#22c55e80'}
                    animationDuration={1500}
                  />
                  <Area
                    type="monotone"
                    dataKey="despesas"
                    stackId="2"
                    stroke={isDarkMode ? '#f87171' : '#ef4444'}
                    fill={isDarkMode ? '#f8717180' : '#ef444480'}
                    animationDuration={1500}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Estatísticas Detalhadas */}
        <Card className={`${
          isDarkMode 
            ? 'bg-gray-800/80 border-gray-700' 
            : 'bg-white/80 border-white/20'
        } backdrop-blur-xl rounded-3xl shadow-xl p-6 animate-slideInRight`}>
          <CardHeader>
            <CardTitle className={`text-xl font-bold ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>
              Estatísticas Detalhadas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {summary && (
              <>
                <div className={`p-4 rounded-2xl ${
                  isDarkMode ? 'bg-green-900/30' : 'bg-green-50'
                }`}>
                  <h4 className={`font-semibold ${
                    isDarkMode ? 'text-green-400' : 'text-green-700'
                  }`}>
                    Receitas Totais
                  </h4>
                  <p className={`text-2xl font-bold ${
                    isDarkMode ? 'text-green-300' : 'text-green-600'
                  }`}>
                    {formatCurrency(summary.total_income)}
                  </p>
                  <p className={`text-sm ${
                    isDarkMode ? 'text-green-400' : 'text-green-600'
                  }`}>
                    {pieData[0]?.percentage}% do total
                  </p>
                </div>

                <div className={`p-4 rounded-2xl ${
                  isDarkMode ? 'bg-red-900/30' : 'bg-red-50'
                }`}>
                  <h4 className={`font-semibold ${
                    isDarkMode ? 'text-red-400' : 'text-red-700'
                  }`}>
                    Despesas Totais
                  </h4>
                  <p className={`text-2xl font-bold ${
                    isDarkMode ? 'text-red-300' : 'text-red-600'
                  }`}>
                    {formatCurrency(summary.total_expenses)}
                  </p>
                  <p className={`text-sm ${
                    isDarkMode ? 'text-red-400' : 'text-red-600'
                  }`}>
                    {pieData[1]?.percentage}% do total
                  </p>
                </div>

                <div className={`p-4 rounded-2xl ${
                  summary.balance >= 0 
                    ? isDarkMode ? 'bg-blue-900/30' : 'bg-blue-50'
                    : isDarkMode ? 'bg-red-900/30' : 'bg-red-50'
                }`}>
                  <h4 className={`font-semibold ${
                    summary.balance >= 0 
                      ? isDarkMode ? 'text-blue-400' : 'text-blue-700'
                      : isDarkMode ? 'text-red-400' : 'text-red-700'
                  }`}>
                    Saldo Líquido
                  </h4>
                  <p className={`text-2xl font-bold ${
                    summary.balance >= 0 
                      ? isDarkMode ? 'text-blue-300' : 'text-blue-600'
                      : isDarkMode ? 'text-red-300' : 'text-red-600'
                  }`}>
                    {formatCurrency(summary.balance)}
                  </p>
                  <p className={`text-sm ${
                    summary.balance >= 0 
                      ? isDarkMode ? 'text-blue-400' : 'text-blue-600'
                      : isDarkMode ? 'text-red-400' : 'text-red-600'
                  }`}>
                    {summary.balance >= 0 ? 'Superávit' : 'Déficit'}
                  </p>
                </div>

                {timelineData.length > 0 && (
                  <div className={`p-4 rounded-2xl ${
                    isDarkMode ? 'bg-purple-900/30' : 'bg-purple-50'
                  }`}>
                    <h4 className={`font-semibold ${
                      isDarkMode ? 'text-purple-400' : 'text-purple-700'
                    }`}>
                      Período Analisado
                    </h4>
                    <p className={`text-lg font-bold ${
                      isDarkMode ? 'text-purple-300' : 'text-purple-600'
                    }`}>
                      {timelineData.length} {timelineData.length === 1 ? 'mês' : 'meses'}
                    </p>
                    <p className={`text-sm ${
                      isDarkMode ? 'text-purple-400' : 'text-purple-600'
                    }`}>
                      {timelineData[0]?.month} a {timelineData[timelineData.length - 1]?.month}
                    </p>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EnhancedCharts;

