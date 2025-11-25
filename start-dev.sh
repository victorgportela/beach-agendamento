#!/bin/bash

# Beach Time Development Startup Script
echo "🏖️  Starting Beach Time Development Environment..."

# Start backend server in background
echo "🚀 Starting backend server on port 3001..."
cd backend && npm run dev &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

# Start frontend server
echo "🎨 Starting frontend server..."
cd .. && npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ Development servers started!"
echo "📱 Frontend: http://localhost:5174 (or check terminal output)"
echo "🔧 Backend API: http://localhost:3001"
echo "📋 API Health Check: http://localhost:3001/api/health"
echo ""
echo "Default admin login:"
echo "📧 Email: admin@beachtime.com"
echo "🔑 Password: password"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for Ctrl+C
trap "echo ''; echo '🛑 Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait
