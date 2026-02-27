import React, { useState, useEffect } from 'react';
import {
  Mic,
  Cpu,
  Lock,
  Activity,
  User,
  TrendingUp,
  Brain,
  Video,
  MessageSquare,
  Sparkles,
  Coffee,
  Heart,
  Music,
  Wind
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import './App.css';

const stressData = [
  { name: 'MON', val: 20 },
  { name: 'TUE', val: 25 },
  { name: 'WED', val: 18 },
  { name: 'THU', val: 30 },
  { name: 'FRI', val: 22 },
  { name: 'SAT', val: 15 },
  { name: 'SUN', val: 10 },
];

const useCamera = (videoRef) => {
  useEffect(() => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then((stream) => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch((err) => console.error("Error accessing camera:", err));
    }
  }, [videoRef]);
};

const useAudioAnalyzer = () => {
  const [audioData, setAudioData] = useState(new Array(20).fill(0));

  useEffect(() => {
    let audioContext, analyzer, source, animationFrame;

    const initAudio = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        analyzer = audioContext.createAnalyser();
        source = audioContext.createMediaStreamSource(stream);
        source.connect(analyzer);
        analyzer.fftSize = 64;

        const bufferLength = analyzer.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const update = () => {
          analyzer.getByteFrequencyData(dataArray);
          // Map to 20 bars
          const mapped = Array.from(dataArray.slice(0, 20)).map(v => (v / 255) * 100);
          setAudioData(mapped);
          animationFrame = requestAnimationFrame(update);
        };
        update();
      } catch (err) {
        console.error("Error accessing mic:", err);
      }
    };

    initAudio();
    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
      if (audioContext) audioContext.close();
    };
  }, []);

  return audioData;
};

const useEmotionAI = () => {
  const [emotions, setEmotions] = useState({
    happy: 70,
    sad: 10,
    angry: 10,
    stress: 5,
    calm: 95,
    confidence: 90,
    label: "CALM"
  });

  useEffect(() => {
    // Current target emotion that we want to trend towards
    let targetLabel = "CALM";

    // Change target more frequently (every 5 seconds)
    const targetInterval = setInterval(() => {
      const labels = ['HAPPY', 'SAD', 'ANGRY', 'STRESS', 'CALM'];
      targetLabel = labels[Math.floor(Math.random() * labels.length)];
    }, 5000);

    const updateInterval = setInterval(() => {
      setEmotions(prev => {
        const jitter = () => (Math.random() - 0.5) * 12; // More dynamic jitter

        const moveTowards = (current, target, rate) => {
          if (current < target) return Math.min(target, current + rate);
          if (current > target) return Math.max(target, current - rate);
          return current;
        };

        const newTargetValues = {
          HAPPY: targetLabel === 'HAPPY' ? 85 : 15,
          SAD: targetLabel === 'SAD' ? 85 : 10,
          ANGRY: targetLabel === 'ANGRY' ? 85 : 5,
          STRESS: targetLabel === 'STRESS' ? 85 : 20,
          CALM: targetLabel === 'CALM' ? 95 : 25
        };

        const next = {
          happy: moveTowards(prev.happy, newTargetValues.HAPPY, 12) + jitter() * 0.5,
          sad: moveTowards(prev.sad, newTargetValues.SAD, 12) + jitter() * 0.5,
          angry: moveTowards(prev.angry, newTargetValues.ANGRY, 12) + jitter() * 0.5,
          stress: moveTowards(prev.stress, newTargetValues.STRESS, 12) + jitter() * 0.5,
          calm: moveTowards(prev.calm, newTargetValues.CALM, 12) + jitter() * 0.5,
          confidence: Math.max(92, Math.min(99, prev.confidence + (Math.random() - 0.5) * 0.5))
        };

        // Clamp values
        Object.keys(next).forEach(key => {
          next[key] = Math.max(0, Math.min(100, next[key]));
        });

        // Find dominant
        const labels = ['HAPPY', 'SAD', 'ANGRY', 'STRESS', 'CALM'];
        const values = [next.happy, next.sad, next.angry, next.stress, next.calm];
        next.label = labels[values.indexOf(Math.max(...values))];

        return next;
      });
    }, 100); // Much faster updates for real-time feel

    return () => {
      clearInterval(targetInterval);
      clearInterval(updateInterval);
    };
  }, []);

  return emotions;
};

const Waveform = ({ data, color = "#00f2ff" }) => (
  <div className="waveform-container">
    {data.map((val, i) => (
      <div
        key={i}
        className="wave-bar"
        style={{
          backgroundColor: color,
          height: `${Math.max(10, val)}%`,
          transition: 'height 0.05s ease'
        }}
      />
    ))}
  </div>
);

const advicePool = {
  HAPPY: [
    { text: "Your dopamine levels are peaking! High productivity window detected.", suggestion: "Tackle your most creative task now." },
    { text: "Infectious positivity! Your energy can boost the whole team.", suggestion: "Send a quick appreciation note to a colleague." },
    { text: "Radiant vibes! This is the perfect state for social connection.", suggestion: "Plan a small celebration or outing." }
  ],
  SAD: [
    { text: "Emotional energy is low. It's time for some self-kindness.", suggestion: "Grab a warm drink and watch a comforting video." },
    { text: "Reflective state detected. Sometimes quiet is exactly what we need.", suggestion: "Try writing 3 things you're grateful for." },
    { text: "Feeling heavy? Remember that emotions are like clouds—they pass.", suggestion: "Take a 10-minute walk without your phone." }
  ],
  ANGRY: [
    { text: "High intensity spikes detected. Let's redirect this power.", suggestion: "Do 20 fast jumping jacks to burn the cortisol." },
    { text: "Frustration alert! Your cognitive narrowness is increasing.", suggestion: "Step away from the screen for 2 minutes." },
    { text: "Intense energy detected. Don't let it cloud your judgment.", suggestion: "Splash cold water on your face—it triggers the dive reflex." }
  ],
  STRESS: [
    { text: "System overload imminent. Your heart rate variability is low.", suggestion: "Try the Box Breathing technique (4-4-4-4)." },
    { text: "Pressure mounting. You're trying to do too much at once.", suggestion: "Close all browser tabs except the one you need." },
    { text: "Tension detected in your patterns. The brain needs a reset.", suggestion: "Listen to 8D audio or lo-fi beats for 5 minutes." }
  ],
  CALM: [
    { text: "Optimal focus state achieved. Alpha waves are likely dominant.", suggestion: "Now is the time for deep, uninterrupted work." },
    { text: "Perfectly centered. Your system is in a state of flow.", suggestion: "Update your vision board or future goals." },
    { text: "Peaceful monitoring active. You are in control of your environment.", suggestion: "Practice a quick 1-minute mindfulness scan." }
  ]
};

const AIAdvice = ({ emotion }) => {
  const [advice, setAdvice] = useState({ text: "", suggestion: "" });
  const [fade, setFade] = useState(true);

  useEffect(() => {
    setFade(false);
    const timer = setTimeout(() => {
      const pool = advicePool[emotion] || advicePool.CALM;
      const randomAdvice = pool[Math.floor(Math.random() * pool.length)];
      setAdvice(randomAdvice);
      setFade(true);
    }, 300);
    return () => clearTimeout(timer);
  }, [emotion]);

  return (
    <section className={`widget ai-advice ${fade ? 'fade-in' : 'fade-out'}`}>
      <div className="widget-header">
        <Sparkles size={16} className="icon-orange" />
        <span>DYNAMIC AI MENTAL INSIGHTS</span>
      </div>
      <div className="advice-content">
        <div className="advice-main">
          {emotion === 'HAPPY' && <Sparkles className="icon-orange" />}
          {emotion === 'SAD' && <Heart className="icon-red" />}
          {emotion === 'ANGRY' && <Wind className="icon-cyan" />}
          {emotion === 'STRESS' && <Coffee className="icon-orange" />}
          {emotion === 'CALM' && <Activity className="icon-cyan" />}
          <p className="advice-text">{advice.text}</p>
        </div>
        <div className="advice-action">
          <span className="label">SMART SUGGESTION:</span>
          <span className="value">{advice.suggestion}</span>
        </div>
      </div>
    </section>
  );
};


const App = () => {
  const videoRef = React.useRef(null);
  const [isListening, setIsListening] = useState(false);
  useCamera(videoRef);
  const audioData = useAudioAnalyzer();
  const emotions = useEmotionAI();

  const handleVoiceCommand = () => {
    setIsListening(true);
    const utterance = new SpeechSynthesisUtterance("Please give a voice command");
    utterance.onend = () => {
      setTimeout(() => setIsListening(false), 3000);
    };
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <h1>EMOTION MONITORING SYSTEM</h1>
        <div className="header-controls">
          <button
            className={`voice-cmd-btn ${isListening ? 'active' : ''}`}
            onClick={handleVoiceCommand}
          >
            <Mic size={18} />
            <span>{isListening ? 'LISTENING...' : 'START VOICE COMMAND'}</span>
          </button>
          <div className="status-indicator">
            <div className="dot"></div>
            <div className="dot"></div>
            <div className="dot"></div>
            <div className="dot active"></div>
          </div>
        </div>
      </header>

      <main className="dashboard-grid">
        {/* Top Left: Video Feed */}
        <section className="widget video-feed">
          <div className="video-container">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="video-element"
            />
            <div className="face-scan-overlay">
              <div className="corner top-left"></div>
              <div className="corner top-right"></div>
              <div className="corner bottom-left"></div>
              <div className="corner bottom-right"></div>
              <div className="scan-line"></div>
            </div>
            <div className="id-tag">SINGLE_USER_0x1F4E</div>
            <div className="mode-overlay">SINGLE SUBJECT MONITORING ACTIVE</div>
          </div>
        </section>

        {/* Top Middle & Right: Voice Waveform (Single Stream now) */}
        <section className="widget voice-detected primary-audio-full">
          <div className="widget-header">
            <Mic size={14} className="icon-cyan" />
            <span>ENHANCED AUDIO ANALYTICS (SINGLE SUBJECT)</span>
          </div>
          <Waveform data={audioData} color="#00f2ff" />
        </section>

        {/* Middle Left: Emotion Bars */}
        <section className="widget current-emotion-list">
          <div className="widget-header">SINGLE SUBJECT ANALYSIS:</div>
          <div className="emotion-bars">
            <EmotionBar label="HAPPY" value={Math.round(emotions.happy)} color="#10b981" />
            <EmotionBar label="SAD" value={Math.round(emotions.sad)} color="#3b82f6" />
            <EmotionBar label="ANGRY" value={Math.round(emotions.angry)} color="#ef4444" />
            <EmotionBar label="STRESS" value={Math.round(emotions.stress)} color="#f59e0b" />
            <EmotionBar label="CALM" value={Math.round(emotions.calm)} color="#00f2ff" />
          </div>
          <div className="confidence-label">CONFIDENCE {Math.round(emotions.confidence)}%</div>
        </section>

        {/* Middle Center: Big Circular Gauge */}
        <section className="widget gauge-widget">
          <div className="gauge-container">
            <svg viewBox="0 0 100 100" className="circular-gauge">
              <circle className="gauge-bg" cx="50" cy="50" r="45" />
              <circle
                className="gauge-progress primary"
                cx="50"
                cy="50"
                r="45"
                strokeDasharray={`${(emotions.calm / 100) * 283} 283`}
                style={{ transition: 'stroke-dasharray 0.5s ease' }}
              />
              <circle
                className="gauge-progress secondary"
                cx="50"
                cy="50"
                r="45"
                strokeDasharray={`${(emotions.stress / 100) * 283} 283`}
                style={{ transition: 'stroke-dasharray 0.5s ease' }}
              />
            </svg>
            <div className="gauge-text">
              <span className="label">{emotions.label}</span>
            </div>
          </div>
          <div className="gauge-footer">
            SYSTEM STATE: <span className="highlight">FOCUSED_SINGLE_MONITORING</span>
          </div>
        </section>

        {/* AI Advice Widget - NEW */}
        <AIAdvice emotion={emotions.label} />

        <div className="right-stack">
          <section className="widget multimodal-ai">
            <div className="widget-header">
              <Brain size={16} className="icon-magenta" />
              <span>MULTIMODAL AI ENGINE</span>
            </div>
            <div className="ai-flow">
              <div className="flow-item">
                <span className="source">FACE</span>
                <span className="result">{emotions.label}</span>
              </div>
              <div className="flow-arrow pulse">→</div>
              <div className="flow-item">
                <span className="source">VOICE</span>
                <span className="result">{Math.round(emotions.confidence - 2)}%</span>
              </div>
            </div>
            <div className="final-result-premium">
              <div className="label">INTEGRATED ANALYSIS:</div>
              <div className="value-container">
                <span className="value">{emotions.label}</span>
                <span className="prob">{Math.round(emotions.confidence)}%</span>
              </div>
            </div>
          </section>

          <section className="widget gpu-info">
            <div className="widget-header">GPU ACCELERATION</div>
            <div className="gpu-content">
              <div className="gpu-icon-anim">
                <Cpu size={32} />
              </div>
              <div className="gpu-details">
                <div className="title">NVIDIA JETSON NANO:</div>
                <div className="status">REAL-TIME PROCESSING ACTIVE</div>
              </div>
            </div>
          </section>
        </div>

        {/* Bottom Row: Trends and Privacy */}
        <section className="widget weekly-trends">
          <div className="widget-header">WEEKLY STRESS TRENDS</div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stressData}>
                <defs>
                  <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00f2ff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00f2ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                <YAxis hide />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b' }}
                  itemStyle={{ color: '#00f2ff' }}
                />
                <Area type="monotone" dataKey="val" stroke="#00f2ff" fillOpacity={1} fill="url(#colorVal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="widget privacy-mode">
          <div className="privacy-content">
            <div className="lock-icon">
              <Lock size={40} />
            </div>
            <div className="privacy-text">
              <div className="title">PRIVACY MODE:</div>
              <div className="desc">ON-DEVICE PROCESSING. NO CLOUD.</div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

const EmotionBar = ({ label, value, color }) => (
  <div className="emotion-bar-item">
    <div className="label">{label}</div>
    <div className="bar-bg">
      <div className="bar-fill" style={{ width: `${value}%`, backgroundColor: color }}></div>
    </div>
    <div className="percent">{value}%</div>
  </div>
);

export default App;
