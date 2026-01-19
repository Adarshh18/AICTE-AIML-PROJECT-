import React, { useState, useEffect, useRef } from 'react';
import { Send, Heart, Brain, Smile, Frown, Meh, Moon, Sun, Wind, Coffee, Sparkles } from 'lucide-react';

const MentalHealthChatbot = () => {
  const [messages, setMessages] = useState([
    {
      type: 'bot',
      text: "Hello! I'm here to support you. How are you feeling today?",
      timestamp: new Date(),
      mood: 'neutral'
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [userMood, setUserMood] = useState('neutral');
  const [conversationHistory, setConversationHistory] = useState([]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const analyzeSentiment = (text) => {
    const lowerText = text.toLowerCase();
    
    const positiveWords = ['happy', 'good', 'great', 'excellent', 'wonderful', 'amazing', 'fantastic', 'excited', 'grateful', 'thankful', 'better', 'improved', 'joy', 'love', 'peaceful'];
    const negativeWords = ['sad', 'depressed', 'anxious', 'worried', 'stressed', 'overwhelmed', 'tired', 'exhausted', 'lonely', 'hopeless', 'terrible', 'awful', 'bad', 'worse', 'hate', 'afraid', 'scared', 'panic', 'crying', 'hurt'];
    const severeWords = ['suicide', 'kill myself', 'end it all', 'no point', 'give up', 'self-harm', 'hurt myself'];

    if (severeWords.some(word => lowerText.includes(word))) {
      return { sentiment: 'severe', score: -10 };
    }

    let score = 0;
    positiveWords.forEach(word => {
      if (lowerText.includes(word)) score += 1;
    });
    negativeWords.forEach(word => {
      if (lowerText.includes(word)) score -= 1;
    });

    if (score >= 2) return { sentiment: 'positive', score };
    if (score <= -2) return { sentiment: 'negative', score };
    if (score === -1) return { sentiment: 'slightly_negative', score };
    if (score === 1) return { sentiment: 'slightly_positive', score };
    return { sentiment: 'neutral', score };
  };

  const generateResponse = async (userMessage, sentiment) => {
    const conversationContext = conversationHistory.slice(-3).map(m => 
      `${m.role}: ${m.content}`
    ).join('\n');

    const prompt = `You are a compassionate mental health support chatbot for students. 

User's current mood: ${sentiment.sentiment}
Recent conversation:
${conversationContext}

User just said: "${userMessage}"

Provide a warm, empathetic response that:
1. Acknowledges their feelings
2. Offers validation and support
3. Provides a practical coping strategy or relaxation technique if appropriate
4. Keeps the response conversational and under 100 words
5. Asks a gentle follow-up question to continue the conversation

${sentiment.sentiment === 'severe' ? 'IMPORTANT: This user may be in crisis. Gently encourage them to reach out to a crisis hotline or mental health professional immediately. Provide the crisis hotline number: 988 (Suicide & Crisis Lifeline).' : ''}

Response:`;

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [
            { role: 'user', content: prompt }
          ]
        })
      });

      const data = await response.json();
      return data.content[0].text;
    } catch (error) {
      console.error('Error:', error);
      return getFallbackResponse(sentiment.sentiment);
    }
  };

  const getFallbackResponse = (sentiment) => {
    const responses = {
      severe: "I'm really concerned about what you're going through. Please reach out to a crisis counselor immediately at 988 (Suicide & Crisis Lifeline) or text 'HELLO' to 741741. You deserve support right now. Would you be willing to talk to someone who can help?",
      negative: "I hear you, and I'm sorry you're feeling this way. It's completely valid to feel overwhelmed sometimes. Would you like to try a quick breathing exercise together? Sometimes taking a few deep breaths can help create a small sense of calm.",
      slightly_negative: "Thank you for sharing that with me. It sounds like things are a bit tough right now. Remember, it's okay to have difficult days. What's one small thing that usually helps you feel even slightly better?",
      neutral: "I'm here to listen. Sometimes it helps just to talk things through. Is there anything specific on your mind that you'd like to explore together?",
      slightly_positive: "I'm glad to hear there are some positive moments in your day. Those matter, even the small ones. What's been helping you feel this way?",
      positive: "That's wonderful to hear! It's great that you're experiencing positive feelings. What's contributing to this good mood? Let's celebrate that together."
    };
    return responses[sentiment] || responses.neutral;
  };

  const wellnessActivities = [
    {
      icon: <Wind className="w-5 h-5" />,
      title: "Breathing Exercise",
      description: "Try the 4-7-8 technique: Breathe in for 4 seconds, hold for 7, exhale for 8. Repeat 3 times."
    },
    {
      icon: <Sun className="w-5 h-5" />,
      title: "Gratitude Moment",
      description: "Name three small things you're grateful for today, no matter how tiny."
    },
    {
      icon: <Moon className="w-5 h-5" />,
      title: "Grounding Exercise",
      description: "5-4-3-2-1: Notice 5 things you see, 4 you hear, 3 you can touch, 2 you smell, 1 you taste."
    },
    {
      icon: <Coffee className="w-5 h-5" />,
      title: "Self-Care Break",
      description: "Take 5 minutes for yourself. Stretch, walk, or just close your eyes and rest."
    },
    {
      icon: <Heart className="w-5 h-5" />,
      title: "Positive Affirmation",
      description: "Say something kind to yourself. You deserve compassion and understanding."
    }
  ];

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = {
      type: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setConversationHistory(prev => [...prev, { role: 'user', content: input }]);
    
    const sentiment = analyzeSentiment(input);
    setUserMood(sentiment.sentiment);
    setInput('');
    setIsTyping(true);

    setTimeout(async () => {
      const botResponse = await generateResponse(input, sentiment);
      
      const botMessage = {
        type: 'bot',
        text: botResponse,
        timestamp: new Date(),
        mood: sentiment.sentiment
      };

      setMessages(prev => [...prev, botMessage]);
      setConversationHistory(prev => [...prev, { role: 'assistant', content: botResponse }]);
      setIsTyping(false);
    }, 1500);
  };

  const getMoodIcon = (mood) => {
    switch(mood) {
      case 'positive':
      case 'slightly_positive':
        return <Smile className="w-5 h-5 text-cyan-400" />;
      case 'negative':
      case 'slightly_negative':
      case 'severe':
        return <Frown className="w-5 h-5 text-pink-400" />;
      default:
        return <Meh className="w-5 h-5 text-purple-400" />;
    }
  };

  const insertActivity = (activity) => {
    setInput(`Tell me more about: ${activity.title}`);
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute -bottom-32 left-1/2 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Header */}
      <div className="relative bg-slate-900/50 backdrop-blur-xl border-b border-purple-500/20 p-4 shadow-2xl">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full blur-md opacity-75 animate-pulse"></div>
              <div className="relative bg-gradient-to-r from-cyan-500 to-purple-500 p-2.5 rounded-full">
                <Heart className="w-6 h-6 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Mental Health Companion
              </h1>
              <p className="text-sm text-purple-300">Your safe space to talk</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-slate-800/50 backdrop-blur-sm px-4 py-2 rounded-full border border-purple-500/30">
            <span className="text-sm text-purple-300">Current mood:</span>
            {getMoodIcon(userMood)}
            <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="relative flex-1 overflow-y-auto p-4 space-y-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div
                className={`max-w-md px-4 py-3 rounded-2xl backdrop-blur-sm transition-all duration-300 hover:scale-105 ${
                  message.type === 'user'
                    ? 'bg-gradient-to-r from-cyan-500/90 to-purple-500/90 text-white shadow-lg shadow-purple-500/50'
                    : 'bg-slate-800/70 text-gray-100 shadow-lg shadow-slate-900/50 border border-purple-500/20'
                }`}
              >
                {message.type === 'bot' && (
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="w-4 h-4 text-cyan-400 animate-pulse" />
                    <span className="text-xs font-semibold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                      AI Companion
                    </span>
                  </div>
                )}
                <p className="text-sm leading-relaxed">{message.text}</p>
                <p className={`text-xs mt-1.5 ${message.type === 'user' ? 'text-cyan-100' : 'text-purple-300'}`}>
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex justify-start animate-fadeIn">
              <div className="bg-slate-800/70 backdrop-blur-sm px-4 py-3 rounded-2xl shadow-lg border border-purple-500/20">
                <div className="flex gap-2">
                  <div className="w-2 h-2 bg-gradient-to-r from-cyan-400 to-purple-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gradient-to-r from-cyan-400 to-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-gradient-to-r from-cyan-400 to-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            </div>
          )}
        </div>
        <div ref={messagesEndRef} />
      </div>

      {/* Wellness Activities */}
      <div className="relative bg-slate-900/50 backdrop-blur-xl border-t border-purple-500/20 p-3">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sparkles className="w-3 h-3 text-purple-400 animate-pulse" />
            <p className="text-xs font-semibold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
              Quick Wellness Activities
            </p>
          </div>
          <div className="flex gap-2 justify-center flex-wrap">
            {wellnessActivities.map((activity, index) => (
              <button
                key={index}
                onClick={() => insertActivity(activity)}
                className="group flex-shrink-0 bg-slate-800/50 backdrop-blur-sm hover:bg-slate-800/80 px-3 py-2 rounded-lg border border-purple-500/20 hover:border-cyan-500/50 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/30 flex items-center gap-2"
              >
                <div className="text-cyan-400 group-hover:text-purple-400 transition-colors duration-300">
                  {React.cloneElement(activity.icon, { className: 'w-4 h-4' })}
                </div>
                <span className="text-xs font-semibold text-purple-300 group-hover:text-cyan-300 transition-colors duration-300 whitespace-nowrap">
                  {activity.title}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Input Area */}
      <div className="relative bg-slate-900/50 backdrop-blur-xl border-t border-purple-500/20 p-5">
        <div className="max-w-4xl mx-auto">
          <div className="flex gap-3">
            <div className="flex-1 relative group">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Share what's on your mind..."
                className="w-full px-6 py-4 bg-slate-800/50 backdrop-blur-sm border border-purple-500/30 group-hover:border-cyan-500/50 focus:border-cyan-500 rounded-full text-gray-100 placeholder-gray-500 focus:outline-none transition-all duration-300 shadow-lg"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-full blur opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"></div>
            </div>
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className="relative group bg-gradient-to-r from-cyan-500 to-purple-500 text-white p-4 rounded-full hover:shadow-lg hover:shadow-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-110"
            >
              <Send className="w-6 h-6" />
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-purple-400 rounded-full blur opacity-0 group-hover:opacity-75 transition-opacity duration-300 -z-10"></div>
            </button>
          </div>
          <p className="text-xs text-center text-purple-300/70 mt-3">
            This is a support tool, not a replacement for professional help. If you're in crisis, call{' '}
            <span className="text-cyan-400 font-semibold">988 (Suicide & Crisis Lifeline)</span>
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default MentalHealthChatbot;