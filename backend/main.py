# backend/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from scheduling import router  # imports router from scheduling.py

app = FastAPI()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include the scheduling router once
app.include_router(router, prefix="/api/scheduling")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
