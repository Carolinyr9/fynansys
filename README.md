# 💰 FynanSys

![Python](https://img.shields.io/badge/Python-3.10+-blue?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![Status](https://img.shields.io/badge/Status-Em%20Desenvolvimento-yellow)

O **FynanSys** é uma API RESTful desenvolvida como projeto de estudo para aprofundar conhecimentos no ecossistema Python. O sistema permite gerenciar transações financeiras básicas mês a mês, contando também com uma interface visual simples para espelhar e acompanhar essas movimentações.

---

## 📋 Funcionalidades

- Registro e gerenciamento de transações financeiras (receitas e despesas).
- Organização e acompanhamento de movimentações mês a mês.
- Integração com interface simples para visualização das mudanças.
- Documentação interativa automática gerada pela API.

---

## 🏗️ Arquitetura e Documentação

O diagrama de classes básico do projeto está disponível para consulta na pasta `/docs`.

---

## 🚀 Como Executar o Projeto

### Pré-requisitos

Certifique-se de ter o **Python 3** e o **pip** instalados em sua máquina.

### Passo a passo

1. **Clone o repositório:**
```bash
   git clone [https://github.com/seu-usuario/fynansys.git](https://github.com/seu-usuario/fynansys.git)
   cd fynansys
```

2. **(Opcional, mas recomendado) Crie e ative um ambiente virtual:**

```bash
python -m venv venv
# No Linux/macOS:
source venv/bin/activate
# No Windows:
venv\Scripts\activate

```


3. **Instale as dependências:**
```bash
pip install -r requirements.txt

```


4. **Inicie o servidor:**
```bash
uvicorn app.main:app --reload

```

---

## 🌐 Acessando a Aplicação

Após iniciar o servidor, a API estará rodando localmente (por padrão, na porta `8000`):

* **Aplicação / Rotas principais:** `http://localhost:8000`
* **Documentação interativa (Swagger UI):** `http://localhost:8000/docs`

Abra o navegador na URL correspondente para visualizar a interface e começar a gerenciar suas transações!

---

## 🤝 Contribuições e Feedback

Curtiu o projeto? Se tiver alguma dúvida, sugestão de melhoria ou encontrar algum problema, sinta-se à vontade para abrir uma [suspicious link removed].
