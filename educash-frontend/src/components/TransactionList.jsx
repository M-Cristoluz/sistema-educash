import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  List, 
  Edit3, 
  Trash2, 
  Save, 
  X, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  DollarSign
} from 'lucide-react';

const TransactionList = ({ transactions, onTransactionUpdated, onTransactionDeleted }) => {
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [loading, setLoading] = useState(false);

  const startEdit = (transaction) => {
    setEditingId(transaction.id);
    setEditData({
      description: transaction.description,
      value: transaction.value.toString(),
      type: transaction.type,
      date: transaction.date,
      category: transaction.category || ''
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditData({});
  };

  const saveEdit = async (transactionId) => {
    setLoading(true);
    
    try {
      const updateData = {
        ...editData,
        value: parseFloat(editData.value),
        month: new Date(editData.date).toLocaleDateString('pt-BR', { month: 'short' }).toUpperCase(),
        year: new Date(editData.date).getFullYear()
      };

      const response = await fetch(`http://localhost:5000/api/excel/transactions/${transactionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      if (response.ok) {
        const result = await response.json();
        setEditingId(null);
        setEditData({});
        
        if (onTransactionUpdated) {
          onTransactionUpdated(result);
        }
        
        alert('Transação atualizada com sucesso!');
      } else {
        const error = await response.json();
        alert(`Erro: ${error.error}`);
      }
    } catch (error) {
      alert('Erro ao atualizar transação');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteTransaction = async (transactionId) => {
    if (!confirm('Tem certeza que deseja excluir esta transação?')) {
      return;
    }

    setLoading(true);
    
    try {
      const response = await fetch(`http://localhost:5000/api/excel/transactions/${transactionId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        if (onTransactionDeleted) {
          onTransactionDeleted(transactionId);
        }
        
        alert('Transação excluída com sucesso!');
      } else {
        const error = await response.json();
        alert(`Erro: ${error.error}`);
      }
    } catch (error) {
      alert('Erro ao excluir transação');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  if (!transactions || transactions.length === 0) {
    return (
      <Card className="card-iphone animate-slideInUp">
        <CardContent className="text-center py-12">
          <List className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <p className="text-iphone-subtitle text-gray-500">
            Nenhuma transação encontrada
          </p>
          <p className="text-iphone-caption mt-2">
            Adicione sua primeira transação para começar
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="card-iphone animate-slideInUp">
      <CardHeader>
        <CardTitle className="text-iphone-title flex items-center space-x-2">
          <List className="h-6 w-6 text-blue-600" />
          <span>Transações</span>
          <span className="text-sm bg-gray-100 px-2 py-1 rounded-full">
            {transactions.length}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {transactions.map((transaction, index) => (
            <div
              key={transaction.id}
              className="card-iphone-gradient p-4 hover-lift animate-slideInLeft"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {editingId === transaction.id ? (
                // Modo de edição
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-iphone-caption">Tipo</label>
                      <Select 
                        value={editData.type} 
                        onValueChange={(value) => setEditData(prev => ({ ...prev, type: value }))}
                      >
                        <SelectTrigger className="input-iphone">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Entrada">Entrada</SelectItem>
                          <SelectItem value="Saída">Saída</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label className="text-iphone-caption">Valor</label>
                      <Input
                        type="number"
                        step="0.01"
                        value={editData.value}
                        onChange={(e) => setEditData(prev => ({ ...prev, value: e.target.value }))}
                        className="input-iphone"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-iphone-caption">Descrição</label>
                    <Input
                      type="text"
                      value={editData.description}
                      onChange={(e) => setEditData(prev => ({ ...prev, description: e.target.value }))}
                      className="input-iphone"
                    />
                  </div>
                  
                  <div>
                    <label className="text-iphone-caption">Data</label>
                    <Input
                      type="date"
                      value={editData.date}
                      onChange={(e) => setEditData(prev => ({ ...prev, date: e.target.value }))}
                      className="input-iphone"
                    />
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button
                      onClick={() => saveEdit(transaction.id)}
                      disabled={loading}
                      className="btn-iphone-success micro-bounce"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      Salvar
                    </Button>
                    <Button
                      onClick={cancelEdit}
                      className="btn-iphone-secondary micro-bounce"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Cancelar
                    </Button>
                  </div>
                </div>
              ) : (
                // Modo de visualização
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <div className={`p-2 rounded-full ${
                        transaction.type === 'Entrada' 
                          ? 'bg-green-100 text-green-600' 
                          : 'bg-red-100 text-red-600'
                      }`}>
                        {transaction.type === 'Entrada' ? (
                          <TrendingUp className="h-4 w-4" />
                        ) : (
                          <TrendingDown className="h-4 w-4" />
                        )}
                      </div>
                      <div>
                        <h4 className="text-iphone-subtitle">{transaction.description}</h4>
                        <div className="flex items-center space-x-4 text-iphone-caption">
                          <span className="flex items-center space-x-1">
                            <Calendar className="h-3 w-3" />
                            <span>{formatDate(transaction.date)}</span>
                          </span>
                          {transaction.category && (
                            <span className="bg-gray-200 px-2 py-1 rounded-full text-xs">
                              {transaction.category}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className={`text-lg font-bold ${
                        transaction.type === 'Entrada' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'Entrada' ? '+' : '-'}{formatCurrency(transaction.value)}
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      <Button
                        onClick={() => startEdit(transaction)}
                        className="btn-iphone-secondary p-2 micro-bounce"
                        disabled={loading}
                      >
                        <Edit3 className="h-4 w-4" />
                      </Button>
                      <Button
                        onClick={() => deleteTransaction(transaction.id)}
                        className="btn-iphone-danger p-2 micro-bounce"
                        disabled={loading}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default TransactionList;

