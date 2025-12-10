#!/bin/bash

echo "🚀 Starting LaunchRadar..."

# 1. Start Backend
echo "📦 initializing Backend..."
cd backend
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi
source venv/bin/activate
echo "Installing backend dependencies..."
pip install -r requirements.txt
echo "Starting Backend Server..."
uvicorn app.main:app --reload --port 8000 &
BACKEND_PID=$!
cd ..

# 2. Start Frontend
echo "🎨 Initializing Frontend..."
cd frontend
echo "Installing frontend dependencies..."
npm install
echo "Starting Frontend Server..."
npm run dev &
FRONTEND_PID=$!
cd ..

echo "✅ LaunchRadar is running!"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:8000"
echo ""
echo "Press CTRL+C to stop all servers."

# Handle shutdown
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait
