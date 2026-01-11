VoiceCue 🎙️
VoiceCue is a high-performance, real-time speech intelligence engine designed to provide instant, contextual guidance during live conversations. By combining browser-native speech recognition with a high-concurrency Go backend, it delivers sub-100ms response times for critical keyword matching.

✨ Key Features
Live Transcription: Converts speech to text in real-time using the Web Speech API.

WebSocket Pipeline: Maintains a full-duplex persistent connection for instant data streaming between React and Go.

Keyword Matching Engine: A robust backend service that analyzes streams and pushes relevant "Battlecards" to the UI.

Resilient Connectivity: Built-in reconnection logic to handle network instability and ensure a persistent live-call experience.

🛠️ Tech Stack
Frontend: React, TypeScript, Vite

Backend: Go (Golang), Gorilla WebSockets

Data Management: JSON-based Intelligence Store

🧠 System Architecture
VoiceCue follows an event-driven pattern. Instead of standard REST API polling, it utilizes a WebSocket tunnel. As soon as the browser identifies a keyword, it is fired to the Go engine, which instantly pushes a data payload back to the client to update the UI without a page refresh.

🚀 Installation & Setup
1. Prerequisites
Go (1.20 or higher)

Node.js (v18 or higher)

2. Run the Application
To run the full system, you will need two terminal windows open:

Terminal A: The Backend

Bash

cd backend
go run .
The Go server handles the WebSocket handshake and keyword matching on port 8080.

Terminal B: The Frontend

Bash

cd frontend
npm install
npm run dev
The React app provides the voice interface and real-time guidance dashboard on port 5173.

🛡️ Technical Challenges Solved
Concurrency: Leveraged Go's goroutines to handle multiple WebSocket connections without blocking the main execution thread.

State Management: Implemented a reactive UI in React that updates dynamically as the Go backend pushes new intelligence "cards".

Latency Optimization: Chose WebSockets over HTTP Polling to ensure guidance appears before a speaker even finishes their sentence.

🔮 Future Roadmap
LLM Integration: Replacing the JSON matcher with a dynamic AI model for deeper conversation analysis.

Sentiment Analysis: Real-time tracking of speaker tone and emotion.

Call Recording: Storing sessions for later review and training.