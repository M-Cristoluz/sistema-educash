from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename
import openpyxl
import os
from datetime import datetime
from src.models.transaction import Transaction, db
from src.routes.excel_sync import ExcelSyncManager

excel_bp = Blueprint('excel', __name__)

UPLOAD_FOLDER = '/tmp/uploads'
ALLOWED_EXTENSIONS = {'xlsx', 'xls'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def process_excel_file(file_path):
    """Processa o arquivo Excel e extrai os dados das transações"""
    try:
        # Salvar como arquivo atual para sincronização
        current_file = '/tmp/uploads/current_spreadsheet.xlsx'
        import shutil
        shutil.copy2(file_path, current_file)
        
        # Usar o sync manager para importar dados
        sync_manager = ExcelSyncManager(current_file)
        success, message = sync_manager.sync_from_excel()
        
        if success:
            transactions = Transaction.query.all()
            return {'transactions': [t.to_dict() for t in transactions]}, 200
        else:
            return {'error': message}, 400
        
    except Exception as e:
        return {'error': f'Erro ao processar arquivo: {str(e)}'}, 500

@excel_bp.route('/upload', methods=['POST'])
def upload_excel():
    """Endpoint para upload e processamento de arquivo Excel"""
    if 'file' not in request.files:
        return jsonify({'error': 'Nenhum arquivo enviado'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'Nenhum arquivo selecionado'}), 400
    
    if file and allowed_file(file.filename):
        # Criar diretório se não existir
        os.makedirs(UPLOAD_FOLDER, exist_ok=True)
        
        filename = secure_filename(file.filename)
        file_path = os.path.join(UPLOAD_FOLDER, filename)
        file.save(file_path)
        
        # Processar arquivo
        result, status_code = process_excel_file(file_path)
        
        if status_code == 200:
            return jsonify({
                'message': 'Arquivo processado com sucesso',
                'transactions_count': len(result['transactions'])
            }), 200
        else:
            return jsonify(result), status_code
    
    return jsonify({'error': 'Tipo de arquivo não permitido'}), 400

@excel_bp.route('/transactions', methods=['GET'])
def get_transactions():
    """Endpoint para obter todas as transações"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 50, type=int)
        
        transactions = Transaction.query.paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'transactions': [t.to_dict() for t in transactions.items],
            'total': transactions.total,
            'pages': transactions.pages,
            'current_page': page
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@excel_bp.route('/transactions', methods=['POST'])
def add_transaction():
    """Endpoint para adicionar nova transação"""
    try:
        data = request.get_json()
        
        # Validar dados obrigatórios
        required_fields = ['description', 'value', 'type']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Campo obrigatório: {field}'}), 400
        
        # Criar transação
        transaction = Transaction.from_dict(data)
        db.session.add(transaction)
        db.session.commit()
        
        # Sincronizar com Excel
        sync_manager = ExcelSyncManager()
        sync_success, sync_message = sync_manager.sync_to_excel()
        
        response_data = transaction.to_dict()
        if not sync_success:
            response_data['sync_warning'] = sync_message
        
        return jsonify(response_data), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@excel_bp.route('/transactions/<int:transaction_id>', methods=['PUT'])
def update_transaction(transaction_id):
    """Endpoint para atualizar transação"""
    try:
        transaction = Transaction.query.get_or_404(transaction_id)
        data = request.get_json()
        
        # Atualizar campos
        for key, value in data.items():
            if hasattr(transaction, key) and key != 'id':
                if key == 'date' and isinstance(value, str):
                    try:
                        value = datetime.strptime(value, '%Y-%m-%d').date()
                    except:
                        pass
                setattr(transaction, key, value)
        
        db.session.commit()
        
        # Sincronizar com Excel
        sync_manager = ExcelSyncManager()
        sync_success, sync_message = sync_manager.sync_to_excel()
        
        response_data = transaction.to_dict()
        if not sync_success:
            response_data['sync_warning'] = sync_message
        
        return jsonify(response_data), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@excel_bp.route('/transactions/<int:transaction_id>', methods=['DELETE'])
def delete_transaction(transaction_id):
    """Endpoint para deletar transação"""
    try:
        transaction = Transaction.query.get_or_404(transaction_id)
        db.session.delete(transaction)
        db.session.commit()
        
        # Sincronizar com Excel
        sync_manager = ExcelSyncManager()
        sync_success, sync_message = sync_manager.sync_to_excel()
        
        response_data = {'message': 'Transação deletada com sucesso'}
        if not sync_success:
            response_data['sync_warning'] = sync_message
        
        return jsonify(response_data), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@excel_bp.route('/summary', methods=['GET'])
def get_summary():
    """Endpoint para obter resumo financeiro"""
    try:
        transactions = Transaction.query.all()
        
        total_income = sum(t.value for t in transactions if t.type == 'Entrada')
        total_expenses = sum(t.value for t in transactions if t.type == 'Saída')
        balance = total_income - total_expenses
        
        # Categorizar gastos (regra 50/30/20)
        income_50_30_20 = {
            'necessidades': total_income * 0.5,  # 50%
            'desejos': total_income * 0.3,       # 30%
            'poupanca': total_income * 0.2       # 20%
        }
        
        # Alertas baseados nos gastos
        alert_level = 'success'  # verde
        alert_message = 'Excelente controle!'
        
        if total_expenses > total_income * 0.9:
            alert_level = 'danger'  # vermelho
            alert_message = 'Limite próximo! Revise seus gastos'
        elif total_expenses > total_income * 0.7:
            alert_level = 'warning'  # amarelo
            alert_message = 'Atenção aos gastos'
        
        # Dados para gráficos
        monthly_data = {}
        category_data = {}
        
        for transaction in transactions:
            # Dados mensais
            month_key = f"{transaction.year}-{transaction.month}" if transaction.month else f"{transaction.year}-01"
            if month_key not in monthly_data:
                monthly_data[month_key] = {'income': 0, 'expenses': 0}
            
            if transaction.type == 'Entrada':
                monthly_data[month_key]['income'] += transaction.value
            else:
                monthly_data[month_key]['expenses'] += transaction.value
            
            # Dados por categoria (usando descrição como categoria)
            category = transaction.description.split()[0] if transaction.description else 'Outros'
            if category not in category_data:
                category_data[category] = {'income': 0, 'expenses': 0}
            
            if transaction.type == 'Entrada':
                category_data[category]['income'] += transaction.value
            else:
                category_data[category]['expenses'] += transaction.value
        
        return jsonify({
            'total_income': total_income,
            'total_expenses': total_expenses,
            'balance': balance,
            'budget_50_30_20': income_50_30_20,
            'alert': {
                'level': alert_level,
                'message': alert_message
            },
            'monthly_data': monthly_data,
            'category_data': category_data,
            'transactions_count': len(transactions)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@excel_bp.route('/sync/to-excel', methods=['POST'])
def sync_to_excel():
    """Endpoint para sincronizar dados do banco para Excel"""
    try:
        sync_manager = ExcelSyncManager()
        success, message = sync_manager.sync_to_excel()
        
        if success:
            return jsonify({'message': message}), 200
        else:
            return jsonify({'error': message}), 500
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@excel_bp.route('/sync/from-excel', methods=['POST'])
def sync_from_excel():
    """Endpoint para sincronizar dados do Excel para banco"""
    try:
        sync_manager = ExcelSyncManager()
        success, message = sync_manager.sync_from_excel()
        
        if success:
            return jsonify({'message': message}), 200
        else:
            return jsonify({'error': message}), 500
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@excel_bp.route('/excel-info', methods=['GET'])
def get_excel_info():
    """Endpoint para obter informações sobre o arquivo Excel atual"""
    try:
        sync_manager = ExcelSyncManager()
        info = sync_manager.get_excel_file_info()
        
        if info:
            return jsonify(info), 200
        else:
            return jsonify({'exists': False, 'message': 'Nenhum arquivo Excel encontrado'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

