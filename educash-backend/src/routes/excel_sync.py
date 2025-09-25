import openpyxl
import os
from datetime import datetime
from src.models.transaction import Transaction, db

class ExcelSyncManager:
    def __init__(self, excel_file_path=None):
        self.excel_file_path = excel_file_path or '/tmp/uploads/current_spreadsheet.xlsx'
        self.backup_path = '/tmp/uploads/backup_spreadsheet.xlsx'
    
    def backup_excel(self):
        """Cria backup da planilha antes de modificações"""
        if os.path.exists(self.excel_file_path):
            import shutil
            shutil.copy2(self.excel_file_path, self.backup_path)
    
    def sync_to_excel(self):
        """Sincroniza dados do banco para a planilha Excel"""
        try:
            # Backup antes de modificar
            self.backup_excel()
            
            # Carregar ou criar workbook
            if os.path.exists(self.excel_file_path):
                workbook = openpyxl.load_workbook(self.excel_file_path)
            else:
                workbook = openpyxl.Workbook()
                workbook.remove(workbook.active)  # Remove sheet padrão
            
            # Encontrar ou criar aba de lançamentos
            sheet_name = 'LANÇAMENTOS'
            if sheet_name in workbook.sheetnames:
                sheet = workbook[sheet_name]
                # Limpar dados existentes (manter cabeçalho)
                for row in sheet.iter_rows(min_row=2, max_row=sheet.max_row):
                    for cell in row:
                        cell.value = None
            else:
                sheet = workbook.create_sheet(sheet_name)
                # Criar cabeçalho
                headers = ['', 'Data', 'mês', 'Ano', 'Tipo', 'Descrição', 'Valor']
                for col, header in enumerate(headers, 1):
                    sheet.cell(row=4, column=col, value=header)
            
            # Buscar todas as transações do banco
            transactions = Transaction.query.all()
            
            # Escrever dados na planilha
            row_num = 5  # Começar após o cabeçalho
            for transaction in transactions:
                sheet.cell(row=row_num, column=1, value='')  # Coluna vazia
                sheet.cell(row=row_num, column=2, value=transaction.date)
                sheet.cell(row=row_num, column=3, value=transaction.month)
                sheet.cell(row=row_num, column=4, value=transaction.year)
                sheet.cell(row=row_num, column=5, value=transaction.type)
                sheet.cell(row=row_num, column=6, value=transaction.description)
                sheet.cell(row=row_num, column=7, value=transaction.value)
                row_num += 1
            
            # Salvar workbook
            workbook.save(self.excel_file_path)
            return True, "Sincronização com Excel realizada com sucesso"
            
        except Exception as e:
            return False, f"Erro na sincronização: {str(e)}"
    
    def sync_from_excel(self):
        """Sincroniza dados da planilha Excel para o banco"""
        try:
            if not os.path.exists(self.excel_file_path):
                return False, "Arquivo Excel não encontrado"
            
            workbook = openpyxl.load_workbook(self.excel_file_path)
            
            # Procurar pela aba de lançamentos
            sheet = None
            for sheet_name in workbook.sheetnames:
                if 'LANÇAMENTOS' in sheet_name.upper() or 'LANCAMENTOS' in sheet_name.upper():
                    sheet = workbook[sheet_name]
                    break
            
            if not sheet:
                return False, "Aba de lançamentos não encontrada"
            
            # Limpar transações existentes
            Transaction.query.delete()
            
            # Encontrar linha de cabeçalho
            header_row = None
            for row_num in range(1, 10):
                row = list(sheet[row_num])
                row_values = [cell.value for cell in row if cell.value]
                if any('Data' in str(val) for val in row_values):
                    header_row = row_num
                    break
            
            if not header_row:
                return False, "Cabeçalho não encontrado"
            
            # Mapear colunas
            headers = [cell.value for cell in sheet[header_row]]
            col_mapping = {}
            
            for i, header in enumerate(headers):
                if header:
                    header_str = str(header).lower()
                    if 'data' in header_str:
                        col_mapping['date'] = i
                    elif 'tipo' in header_str:
                        col_mapping['type'] = i
                    elif 'descrição' in header_str or 'descricao' in header_str:
                        col_mapping['description'] = i
                    elif 'valor' in header_str:
                        col_mapping['value'] = i
                    elif 'mês' in header_str or 'mes' in header_str:
                        col_mapping['month'] = i
                    elif 'ano' in header_str:
                        col_mapping['year'] = i
            
            # Processar dados
            transactions_added = 0
            for row_num in range(header_row + 1, sheet.max_row + 1):
                row = list(sheet[row_num])
                
                # Verificar se a linha tem dados
                if not any(cell.value for cell in row):
                    continue
                
                try:
                    transaction_data = {}
                    
                    # Extrair data
                    if 'date' in col_mapping:
                        date_cell = row[col_mapping['date']].value
                        if isinstance(date_cell, datetime):
                            transaction_data['date'] = date_cell.date()
                        elif date_cell:
                            # Tentar converter string para data
                            try:
                                transaction_data['date'] = datetime.strptime(str(date_cell), '%Y-%m-%d').date()
                            except:
                                transaction_data['date'] = datetime.now().date()
                    
                    # Extrair outros campos
                    if 'type' in col_mapping and row[col_mapping['type']].value:
                        transaction_data['type'] = str(row[col_mapping['type']].value)
                    
                    if 'description' in col_mapping and row[col_mapping['description']].value:
                        transaction_data['description'] = str(row[col_mapping['description']].value)
                    
                    if 'value' in col_mapping and row[col_mapping['value']].value:
                        value = row[col_mapping['value']].value
                        if isinstance(value, (int, float)):
                            transaction_data['value'] = float(value)
                    
                    if 'month' in col_mapping and row[col_mapping['month']].value:
                        transaction_data['month'] = str(row[col_mapping['month']].value)
                    
                    if 'year' in col_mapping and row[col_mapping['year']].value:
                        year = row[col_mapping['year']].value
                        if isinstance(year, (int, float)):
                            transaction_data['year'] = int(year)
                    
                    # Validar dados mínimos
                    if 'description' in transaction_data and 'value' in transaction_data:
                        transaction = Transaction.from_dict(transaction_data)
                        db.session.add(transaction)
                        transactions_added += 1
                        
                except Exception as e:
                    print(f"Erro ao processar linha {row_num}: {e}")
                    continue
            
            db.session.commit()
            return True, f"Sincronização realizada: {transactions_added} transações importadas"
            
        except Exception as e:
            db.session.rollback()
            return False, f"Erro na sincronização: {str(e)}"
    
    def get_excel_file_info(self):
        """Retorna informações sobre o arquivo Excel atual"""
        if not os.path.exists(self.excel_file_path):
            return None
        
        try:
            stat = os.stat(self.excel_file_path)
            return {
                'file_path': self.excel_file_path,
                'size': stat.st_size,
                'modified': datetime.fromtimestamp(stat.st_mtime).isoformat(),
                'exists': True
            }
        except:
            return None

