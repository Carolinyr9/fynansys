from fastapi import FastAPI

app = FastAPI(
    title="FinanSys API",
    description="API para gerenciamento financeiro pessoal",
    version="1.0.0"
)

@app.get("/")
def home():
    return {
        "message": "Welcome to FinanSys!"
    }

