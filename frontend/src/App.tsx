import { useState, useEffect, useRef } from 'react'

interface Guidance {
  trigger: string;
  guidance: string;
  category: string;
}

function App() {
  const [transcript, setTranscript] = useState("");
  const [guidance, setGuidance] = useState<Guidance[]>([]);
  const [status, setStatus] = useState("Connecting...");
  const [isListening, setIsListening] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);
  const recognitionRef = useRef<any>(null);

  // STABLE WEBSOCKET LOGIC
  useEffect(() => {
    const connect = () => {
      console.log("Attempting to connect to Go Backend...");
      const socket = new WebSocket("ws://localhost:8080/ws");
      
      socket.onopen = () => {
        console.log("✅ WebSocket Connected!");
        setStatus("Connected");
      };

      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.guidance) {
          setGuidance((prev) => {
            const isDuplicate = prev.some(item => item.guidance === data.guidance);
            if (isDuplicate) return prev;
            return [data, ...prev].slice(0, 3);
          });
        }
      };

      socket.onclose = () => {
        setStatus("Disconnected");
        // Try to reconnect after 2 seconds
        setTimeout(connect, 2000);
      };

      socket.onerror = (err) => {
        console.error("WebSocket Error:", err);
        socket.close();
      };

      socketRef.current = socket;
    };

    connect();
    return () => socketRef.current?.close();
  }, []);

  // VOICE RECOGNITION LOGIC WITH DEBUG SENSORS
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      // SENSOR 1: Check if the mic actually starts
      recognition.onstart = () => {
        console.log("🎙️ MIC STATUS: Active and listening for your voice...");
      };

      // SENSOR 2: Catch errors (like permission denied)
      recognition.onerror = (event: any) => {
        console.error("❌ MIC ERROR:", event.error);
        if (event.error === 'not-allowed') {
          alert("Chrome is blocking your mic. Click the lock icon in the URL bar to allow it.");
        }
      };

      recognition.onresult = (event: any) => {
        console.log("🔊 SOUND DETECTED: Processing speech...");
        let currentTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          currentTranscript += event.results[i][0].transcript;
        }
        
        console.log("📝 TRANSCRIPT:", currentTranscript); // This shows what it thinks you said
        setTranscript(currentTranscript);
        
        if (socketRef.current?.readyState === WebSocket.OPEN) {
          socketRef.current.send(currentTranscript);
        }
      };

      recognition.onend = () => {
        console.log("🔇 MIC STATUS: Stopped listening.");
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } else {
      console.error("❌ BROWSER ERROR: Speech Recognition not supported in this browser.");
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setTranscript("");
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  return (
    <div style={{ backgroundColor: '#0b0f1a', minHeight: '100vh', color: '#f8fafc', fontFamily: 'Inter, sans-serif', padding: '40px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: '1200px', margin: '0 auto 40px auto', borderBottom: '1px solid #1e293b', paddingBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '40px', height: '40px', backgroundColor: '#3b82f6', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>VL</div>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold' }}>VoiceCue <span style={{ color: '#64748b' }}>Live</span></h1>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 16px', backgroundColor: '#1e293b', borderRadius: '20px', border: '1px solid #334155' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: status === 'Connected' ? '#10b981' : '#ef4444' }}></div>
              <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#94a3b8' }}>{status.toUpperCase()}</span>
            </div>

            <button 
              onClick={toggleListening}
              style={{ 
                backgroundColor: isListening ? '#ef4444' : '#3b82f6', 
                color: 'white', border: 'none', padding: '10px 20px', borderRadius: '12px', 
                fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px'
              }}
            >
              {isListening ? 'STOP' : 'START LIVE CALL'}
            </button>
        </div>
      </div>

      <main style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '40px' }}>
        <div>
          <h2 style={{ fontSize: '12px', fontWeight: 'bold', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '15px' }}>Live Call Feed</h2>
          <div style={{ backgroundColor: '#161b22', border: '1px solid #30363d', borderRadius: '24px', padding: '30px', minHeight: '300px' }}>
            <p style={{ fontSize: '24px', lineHeight: '1.6', color: transcript ? '#f8fafc' : '#484f58' }}>
              {transcript || "Click 'Start Live Call' and speak..."}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h2 style={{ fontSize: '12px', fontWeight: 'bold', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.2em' }}>Intelligence Insights</h2>
          {guidance.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#334155', border: '2px dashed #1e293b', borderRadius: '16px' }}>
                Awaiting conversational triggers...
            </div>
          ) : (
            guidance.map((card, i) => (
                <div key={i} style={{ background: 'linear-gradient(145deg, #1e293b, #0f172a)', border: '1px solid #334155', borderLeft: '4px solid #3b82f6', padding: '24px', borderRadius: '16px' }}>
                   <span style={{ fontSize: '10px', fontWeight: '900', color: '#3b82f6', background: 'rgba(59, 130, 246, 0.1)', padding: '4px 10px', borderRadius: '6px' }}>{card.category}</span>
                   <h3 style={{ fontSize: '20px', fontWeight: '800', margin: '12px 0', color: '#f1f5f9' }}>{card.trigger}</h3>
                   <p style={{ color: '#94a3b8', fontSize: '15px', lineHeight: '1.6' }}>{card.guidance}</p>
                </div>
            ))
          )}
        </div>
      </main>
    </div>
  )
}

export default App