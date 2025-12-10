from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import markets

app = FastAPI(title="LaunchRadar API", description="Backend for Token Launch Radar")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(markets.router, prefix="/api/markets", tags=["markets"])

@app.get("/")
async def root():
    return {"message": "LaunchRadar API is running", "version": "1.0.0"}
