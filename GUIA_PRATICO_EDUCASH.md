# Guia Prático e Direto para Rodar o EDUCA$H no VS Code

Este guia é para você que já tem os arquivos do projeto e quer colocá-lo para rodar sem complicações.

## 1. O que você precisa ter instalado (Pré-requisitos)

- **Python (versão 3.9 ou superior)**: Para o backend.
- **Node.js (versão 18 ou superior)**: Para o frontend.
- **VS Code**: Seu editor de código.

## 2. Estrutura de Pastas

No seu computador, você deve ter a seguinte estrutura de pastas:

```
/caminho/para/seu/projeto/
├── educash-backend/
│   ├── src/
│   │   └── main.py
│   └── requirements.txt
└── educash-frontend/
    ├── src/
    │   └── App.jsx
    └── package.json
```

## 3. Passo a Passo no VS Code

### Parte 1: Rodando o Backend (Flask)

1.  **Abra a pasta `educash-backend` no VS Code**.
2.  **Abra um novo terminal** (Ctrl+Shift+`).
3.  **Crie um ambiente virtual** (isso isola as dependências do seu projeto):
    ```bash
    python3 -m venv venv
    ```
4.  **Ative o ambiente virtual**:
    - No Windows: `.\venv\Scripts\activate`
    - No macOS/Linux: `source venv/bin/activate`
5.  **Instale as dependências do Python**:
    ```bash
    pip install -r requirements.txt
    ```
6.  **Inicie o servidor Flask**:
    ```bash
    python src/main.py
    ```
    > **Pronto!** O backend está rodando. Deixe este terminal aberto.

### Parte 2: Rodando o Frontend (React)

1.  **Abra a pasta `educash-frontend` em uma *nova janela* do VS Code** (Arquivo > Nova Janela).
2.  **Abra um novo terminal** (Ctrl+Shift+`).
3.  **Instale as dependências do Node.js** (use `pnpm` que é mais rápido):
    ```bash
    npm install -g pnpm  # Se ainda não tiver o pnpm
    pnpm install
    ```
4.  **Inicie o aplicativo React**:
    ```bash
    pnpm run dev
    ```
    > **Pronto!** O frontend está rodando e deve abrir no seu navegador em `http://localhost:5173`.

## 4. Resumo dos Comandos

**Terminal 1 (para o backend):**

```bash
cd educash-backend
source venv/bin/activate
pip install -r requirements.txt
python src/main.py
```

**Terminal 2 (para o frontend):**

```bash
cd educash-frontend
pnpm install
pnpm run dev
```

## 5. Solução de Problemas Comuns

-   **"Comando não encontrado"**: Verifique se Python e Node.js estão instalados e no PATH do seu sistema.
-   **Porta em uso**: Se a porta 5000 ou 5173 estiver em uso, o terminal avisará. Feche o programa que está usando a porta ou reinicie o computador.
-   **Erros de CORS**: Se o frontend não conseguir se comunicar com o backend, verifique se o backend está rodando e se o CORS está configurado corretamente no `main.py`.

Siga estes passos e você terá o sistema EDUCA$H funcionando localmente no seu VS Code!

