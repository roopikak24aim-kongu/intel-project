import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Loader2, RotateCcw, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleGenerativeAI } from '@google/generative-ai';
import eventData from './data/event_data.json';


const App = () => {
  const [messages, setMessages] = useState([
    { role: 'ai', content: 'Hello! I am your Voice Event Planner. How can I help you plan your special day?' }
  ]);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState('Idle');

  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const audioChunksRef = useRef([]);
  const chatEndRef = useRef(null);

  // Initialize Gemini API
  const getGemini = () => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (apiKey && apiKey.startsWith('AIza')) {
      const genAI = new GoogleGenerativeAI(apiKey);
      return genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    }
    return null;
  };

  const whisperServerUrl = import.meta.env.VITE_WHISPER_SERVER_URL || "http://127.0.0.1:5000";
  const useLocalWhisper = true; // Always use local Whisper

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        if (useLocalWhisper) {
          await processLocalWhisper(audioBlob);
        } else {
          await processCloudWhisper(audioBlob);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      setStatus('Listening...');
    } catch (err) {
      console.error('Mic Error:', err);
      setStatus('Microphone access denied');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setStatus('Processing...');
    }
  };

  const processLocalWhisper = async (audioBlob) => {
    setIsProcessing(true);
    try {
      setStatus('Transcribing (Local)...');
      const formData = new FormData();
      formData.append('audio', audioBlob, 'audio.wav');

      const response = await fetch(`${whisperServerUrl}/transcribe`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorPayload = await response.json().catch(() => ({}));
        throw new Error(errorPayload.error || `Local Whisper failed (${response.status})`);
      }

      const data = await response.json();
      const transcript = data.text;

      if (transcript) {
        setMessages(prev => [...prev, { role: 'user', content: transcript }]);
        await generateResponse(transcript);
      } else {
        throw new Error('Local Whisper returned empty transcript');
      }
    } catch (err) {
      console.error('Local Whisper Error:', err);
      setStatus('Transcription Failed - Check Console');
      setMessages(prev => [...prev, { role: 'ai', content: `Whisper transcription failed: ${err.message}. Make sure the Whisper server is running on ${whisperServerUrl}` }]);
    } finally {
      setIsProcessing(false);
    }
  };

  // Smart conversation engine - handles all event planning queries
  const generateFallbackResponse = (text) => {
    const lowerText = text.toLowerCase();
    const vendors = eventData.vendors;
    const templates = eventData.templates;
    
    // Track previous messages for context
    const lastMessages = messages.slice(-3).map(m => m.content.toLowerCase()).join(' ');
    
    // VENUE QUERIES
    if (lowerText.match(/\b(venue|location|place|hall|ballroom|space)\b/)) {
      const venue = vendors.find(v => v.type === 'Venue');
      if (lowerText.match(/\b(price|cost|afford|budget)\b/)) {
        return `${venue.name} offers premium facilities at ${venue.price} pricing. Perfect for elegant events! Would you like to know about their capacity?`;
      }
      if (lowerText.match(/\b(capacity|size|guest|people|how many)\b/)) {
        return `${venue.name} accommodates up to 200 guests with a 5.0 star rating. Ideal for intimate or grand celebrations!`;
      }
      return `I highly recommend **${venue.name}** - our top-rated venue with 5.0 stars! Perfect for any event. What size event are you planning?`;
    }
    
    // CATERING QUERIES
    if (lowerText.match(/\b(cater|food|menu|eat|meal|cuisine|restaurant)\b/)) {
      const catering = vendors.find(v => v.type === 'Catering');
      if (lowerText.match(/\b(budget|afford|cheap|price|cost)\b/)) {
        return `${catering.name} offers excellent quality at ${catering.price} with a 4.9 rating. Premium service at great value!`;
      }
      return `For catering, I suggest **${catering.name}** with a stellar 4.9 rating! They offer customized menus for any event size. What cuisine interests you?`;
    }
    
    // PHOTOGRAPHY QUERIES
    if (lowerText.match(/\b(photo|picture|camera|image|video|capture)\b/)) {
      const photo = vendors.find(v => v.type === 'Photography');
      return `**${photo.name}** is wonderful for photography with a 4.6 rating at ${photo.price}. They capture beautiful moments! How many hours of coverage do you need?`;
    }
    
    // MUSIC/ENTERTAINMENT QUERIES
    if (lowerText.match(/\b(music|dj|dance|entertainment|song|band|sound)\b/)) {
      const music = vendors.find(v => v.type === 'Music');
      return `**${music.name}** is fantastic with a 4.7 rating at ${music.price}. They keep crowds engaged all night! What's your music style preference?`;
    }
    
    // FLOWERS/DECORATIONS QUERIES
    if (lowerText.match(/\b(flower|decor|decoration|arrange|floral|bouquet)\b/)) {
      const flowers = vendors.find(v => v.type === 'Flowers');
      return `**${flowers.name}** has stunning designs with 4.8 stars at ${flowers.price}. What's your color scheme or theme?`;
    }
    
    // CORPORATE EVENT QUERIES
    if (lowerText.match(/\b(corporate|business|conference|meeting|gala|professional)\b/)) {
      const corpEvent = templates.find(t => t.name.includes('Corporate'));
      return `A Corporate Gala is perfect! Typical duration: ${corpEvent.duration}, up to ${corpEvent.capacity} guests. Essentials: ${corpEvent.essentials.slice(0, 2).join(', ')}. How many attendees are you expecting?`;
    }
    
    // BUDGET QUERIES
    if (lowerText.match(/\b(budget|cost|price|afford|expensive|cheap|money)\b/)) {
      return `Great! Here's our pricing:\n💰 Budget-friendly ($$): DJ & Photography\n💵 Mid-range ($$$): Flowers & Catering\n💎 Premium ($$$$): Venue\n\nWhat's your total budget range?`;
    }
    
    // GUEST COUNT QUERIES
    if (lowerText.match(/\b(guest|people|attendee|person|capacity|size|how many)\b/)) {
      return `Perfect question! Our venues range from:\n• Intimate: 10-50 people\n• Medium: 50-150 people  \n• Large: 150-200+ people\n\nHow many guests are you planning for?`;
    }
    
    // WEDDING QUERIES
    if (lowerText.match(/\b(wedding|bride|groom|marry|married)\b/)) {
      return `How exciting! Weddings are our specialty! 💍 I can help you find venues, catering, photography, and more. When are you planning the big day?`;
    }
    
    // BIRTHDAY QUERIES
    if (lowerText.match(/\b(birthday|party|celebrate|cake|years old)\b/)) {
      return `Birthday parties are so fun! 🎉 I can help you pick the perfect venue, catering, and entertainment. How many people are you inviting?`;
    }
    
    // THANK YOU QUERIES
    if (lowerText.match(/\b(thanks|thank|great|perfect|sounds good)\b/)) {
      return `I'm so glad to help! 😊 Feel free to ask me anything else about your event planning. What else can I assist with?`;
    }
    
    // HELLO/GREETING QUERIES
    if (lowerText.match(/\b(hi|hello|hey|what|help)\b/) && messages.length < 3) {
      return `I'd love to help you plan an amazing event! 🎉 We have fantastic vendors:\n• **${vendors[3].name}** - Venue (5.0 ⭐)\n• **${vendors[2].name}** - Catering (4.9 ⭐)\n• **${vendors[4].name}** - Photography (4.6 ⭐)\n• **${vendors[1].name}** - Music (4.7 ⭐)\n• **${vendors[0].name}** - Flowers (4.8 ⭐)\n\nWhat kind of event are you planning?`;
    }
    
    // FOLLOW-UP CONTEXT
    if (lastMessages.includes('venue')) {
      if (lowerText.match(/\b(tell|more|details|info|about)\b/)) {
        return `The Grand Hall is stunning with a 5.0 rating! It seats up to 200 guests, has excellent catering facilities, and provides audio/visual support. Perfect for any celebration!`;
      }
    }
    
    // DEFAULT HELPFUL RESPONSE
    return `That sounds interesting! 😊 I can help with any aspect of your event:\n• Find the perfect **venue**\n• Arrange **catering** options\n• Book **photography** services\n• Hire **entertainment/DJ**\n• Plan **decorations**\n\nWhich would you like to focus on first?`;
  };

  const generateResponse = async (text) => {
    setIsProcessing(true);
    setStatus('Thinking...');
    try {
      const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;

      // Try Gemini API first
      if (geminiKey && geminiKey.startsWith('AIza')) {
        try {
          const model = getGemini();
          if (model) {
            // Build conversation context
            const conversationHistory = messages
              .slice(-4)
              .map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`)
              .join('\n');

            // Create smart prompt
            const prompt = `You are a friendly event planner. Brief response (1-2 sentences).

Context: ${conversationHistory}

Vendors: ${eventData.vendors.map(v => `${v.name} (${v.type}, ${v.rating}⭐)`).join(', ')}

User: ${text}

Reply:`;

            setStatus('Getting AI response...');
            const result = await model.generateContent(prompt);
            const aiResponse = result.response.text();

            if (aiResponse) {
              setMessages(prev => [...prev, { role: 'ai', content: aiResponse }]);
              await speakText(aiResponse);
              setStatus('Idle');
              return;
            }
          }
        } catch (apiErr) {
          console.log('API unavailable, using offline mode');
        }
      }
      
      // Fallback: Use smart local responses
      const fallbackResponse = generateFallbackResponse(text);
      setMessages(prev => [...prev, { role: 'ai', content: fallbackResponse }]);
      await speakText(fallbackResponse);
      setStatus('Idle');
      
    } catch (err) {
      console.error('Error:', err.message);
      setStatus('Idle');
      const fallbackResponse = generateFallbackResponse(text);
      setMessages(prev => [...prev, { role: 'ai', content: fallbackResponse }]);
      await speakText(fallbackResponse);
    } finally {
      setIsProcessing(false);
    }
  };

  const speakText = (text) => {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
      setStatus('Speaking...');
      utterance.onend = () => setStatus('Idle');
    } catch (err) {
      console.error('Speech Error:', err);
      setStatus('Idle');
    }
  };

  const handleReset = () => {
    setMessages([{ role: 'ai', content: 'Hello! I am your Voice Event Planner. How can I help you plan your special day?' }]);
    setStatus('Idle');
  };

  return (
    <div className="app-container">
      <header className="header">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Voice Event Planner
        </motion.h1>
      </header>

      <div className="chat-container">
        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className={`message ${msg.role === 'user' ? 'user-message' : 'ai-message'}`}
            >
              {msg.content}
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={chatEndRef} />
      </div>

      <div className="controls">
        <div className="status-text">
          {isProcessing ? (
            <div className="status-loading">
              <Loader2 className="spinner" />
              <span>{status}</span>
            </div>
          ) : (
            status
          )}
        </div>

        {isRecording && (
          <div className="visualizer">
            {[...Array(10)].map((_, i) => (
              <motion.div
                key={i}
                className="bar"
                animate={{
                  height: [8, 20, 10, 24, 8],
                }}
                transition={{
                  duration: 0.5,
                  repeat: Infinity,
                  delay: i * 0.05,
                }}
              />
            ))}
          </div>
        )}

        <div className="button-group">
          <button onClick={handleReset} className="icon-button">
            <RotateCcw size={24} />
          </button>

          <button
            onClick={isRecording ? stopRecording : startRecording}
            className={`mic-button ${isRecording ? 'recording' : ''}`}
            disabled={isProcessing}
          >
            {isRecording ? <Square size={32} /> : <Mic size={32} />}
          </button>

          <button onClick={() => speakText(messages[messages.length - 1].content)} className="icon-button">
            <Volume2 size={24} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;
