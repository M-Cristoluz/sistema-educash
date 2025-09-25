import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Plus, DollarSign, Calendar, FileText, Tag } from 'lucide-react';

const TransactionForm = ({ onTransactionAdded, onClose }) => {
  const [formData, setFormData] = useState({
    description: '',
    value: '',
    type: '',
    date: new Date().toISOString().split('T')[0],
    category: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.description.trim()) {
      newErrors.description = 'Descrição é obrigatória';
    }
    
    if (!formData.value || parseFloat(formData.value) <= 0) {
      newErrors.value = 'Valor deve ser maior que zero';
    }
    
    if (!formData.type) {
      newErrors.type = 'Tipo é obrigatório';
    }
    
    if (!formData.date) {
      newErrors.date = 'Data é obrigatória';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    try {
      const transactionData = {
        ...formData,
        value: parseFloat(formData.value),
        month: new Date(formData.date).toLocaleDateString('pt-BR', { month: 'short' }).toUpperCase(),
        year: new Date(formData.date).getFullYear()
      };

      const response = await fetch('http://localhost:5000/api/excel/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(transactionData),
      });

      if (response.ok) {
        const result = await response.json();
        
        // Reset form
        setFormData({
          description: '',
          value: '',
          type: '',
          date: new Date().toISOString().split('T')[0],
          category: ''
        });
        
        // Notify parent component
        if (onTransactionAdded) {
          onTransactionAdded(result);
        }
        
        // Show success message
        alert('Transação adicionada com sucesso!');
        
        if (onClose) {
          onClose();
        }
      } else {
        const error = await response.json();
        alert(`Erro: ${error.error}`);
      }
    } catch (error) {
      alert('Erro ao adicionar transação');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  return (
    <Card className="card-iphone animate-scaleIn">
      <CardHeader className="pb-4">
        <CardTitle className="text-iphone-title flex items-center space-x-2">
          <Plus className="h-6 w-6 text-green-600" />
          <span>Nova Transação</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Tipo de Transação */}
          <div className="space-y-2">
            <label className="text-iphone-subtitle flex items-center space-x-2">
              <Tag className="h-4 w-4" />
              <span>Tipo</span>
            </label>
            <Select 
              value={formData.type} 
              onValueChange={(value) => handleInputChange('type', value)}
            >
              <SelectTrigger className="input-iphone">
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Entrada">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span>Entrada (Receita)</span>
                  </div>
                </SelectItem>
                <SelectItem value="Saída">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span>Saída (Despesa)</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            {errors.type && (
              <p className="text-red-500 text-sm animate-slideInLeft">{errors.type}</p>
            )}
          </div>

          {/* Descrição */}
          <div className="space-y-2">
            <label className="text-iphone-subtitle flex items-center space-x-2">
              <FileText className="h-4 w-4" />
              <span>Descrição</span>
            </label>
            <Input
              type="text"
              placeholder="Ex: Salário, Aluguel, Supermercado..."
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              className="input-iphone"
            />
            {errors.description && (
              <p className="text-red-500 text-sm animate-slideInLeft">{errors.description}</p>
            )}
          </div>

          {/* Valor */}
          <div className="space-y-2">
            <label className="text-iphone-subtitle flex items-center space-x-2">
              <DollarSign className="h-4 w-4" />
              <span>Valor</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-semibold">
                R$
              </span>
              <Input
                type="number"
                step="0.01"
                min="0"
                placeholder="0,00"
                value={formData.value}
                onChange={(e) => handleInputChange('value', e.target.value)}
                className="input-iphone pl-10"
              />
            </div>
            {errors.value && (
              <p className="text-red-500 text-sm animate-slideInLeft">{errors.value}</p>
            )}
          </div>

          {/* Data */}
          <div className="space-y-2">
            <label className="text-iphone-subtitle flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <span>Data</span>
            </label>
            <Input
              type="date"
              value={formData.date}
              onChange={(e) => handleInputChange('date', e.target.value)}
              className="input-iphone"
            />
            {errors.date && (
              <p className="text-red-500 text-sm animate-slideInLeft">{errors.date}</p>
            )}
          </div>

          {/* Categoria (Opcional) */}
          <div className="space-y-2">
            <label className="text-iphone-subtitle">
              Categoria (Opcional)
            </label>
            <Input
              type="text"
              placeholder="Ex: Alimentação, Transporte, Lazer..."
              value={formData.category}
              onChange={(e) => handleInputChange('category', e.target.value)}
              className="input-iphone"
            />
          </div>

          {/* Botões */}
          <div className="flex space-x-4 pt-4">
            <Button
              type="submit"
              disabled={loading}
              className="btn-iphone-primary flex-1 micro-bounce"
            >
              {loading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Salvando...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Plus className="h-4 w-4" />
                  <span>Adicionar</span>
                </div>
              )}
            </Button>
            
            {onClose && (
              <Button
                type="button"
                onClick={onClose}
                className="btn-iphone-secondary micro-bounce"
              >
                Cancelar
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default TransactionForm;

