@echo off
cd %~dp0\educash-backend
call venv\Scripts\activate
echo Iniciando o servidor backend...
python src/main.py
