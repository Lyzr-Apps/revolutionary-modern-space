'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Moon, Sun, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'

interface Message {
  id: string
  role: 'user' | 'bot'
  content: string
  timestamp: Date
  isLoading?: boolean
}

const AGENT_ID = '68fdfe52058210757bf643b3'

export default function HomePage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'bot',
      content: 'Hello! I\'m Shreyas Kapale\'s Resume Chatbot. Ask me anything about their experience, skills, education, or projects. How can I help you today?',
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [darkMode, setDarkMode] = useState(true)
  const scrollRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)

    const loadingMessage: Message = {
      id: `loading-${Date.now()}`,
      role: 'bot',
      content: '',
      timestamp: new Date(),
      isLoading: true,
    }
    setMessages((prev) => [...prev, loadingMessage])

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          agent_id: AGENT_ID,
        }),
      })

      const data = await response.json()

      let botContent = 'I apologize, but I could not process your question. Please try again.'

      // Handle different response formats
      if (data.raw_response) {
        botContent = data.raw_response
      } else if (typeof data.response === 'string') {
        botContent = data.response
      } else if (data.response?.message) {
        botContent = data.response.message
      } else if (data.response) {
        botContent = JSON.stringify(data.response)
      }

      const botMessage: Message = {
        id: Date.now().toString(),
        role: 'bot',
        content: botContent,
        timestamp: new Date(),
      }

      setMessages((prev) => prev.filter((m) => !m.isLoading).concat(botMessage))
    } catch (error) {
      const errorMessage: Message = {
        id: Date.now().toString(),
        role: 'bot',
        content: 'Sorry, there was an error processing your question. Please try again.',
        timestamp: new Date(),
      }
      setMessages((prev) => prev.filter((m) => !m.isLoading).concat(errorMessage))
    } finally {
      setLoading(false)
    }
  }

  const clearHistory = () => {
    setMessages([
      {
        id: '0',
        role: 'bot',
        content: 'Hello! I\'m Shreyas Kapale\'s Resume Chatbot. Ask me anything about their experience, skills, education, or projects. How can I help you today?',
        timestamp: new Date(),
      },
    ])
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      darkMode
        ? 'bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950'
        : 'bg-gradient-to-br from-gray-50 via-white to-gray-100'
    }`}>
      {/* Header */}
      <div className={`border-b transition-colors duration-300 ${
        darkMode
          ? 'border-gray-800 bg-gray-900/50 backdrop-blur-md'
          : 'border-gray-200 bg-white/50 backdrop-blur-md'
      }`}>
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className={`text-2xl font-bold transition-colors duration-300 ${
              darkMode ? 'text-white' : 'text-gray-900'
            }`}>
              Resume Chatbot
            </h1>
            <p className={`text-sm transition-colors duration-300 ${
              darkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Chat with Shreyas Kapale's Resume
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setDarkMode(!darkMode)}
              variant="outline"
              size="icon"
              className={`transition-colors duration-300 ${
                darkMode
                  ? 'bg-gray-800 border-gray-700 hover:bg-gray-700'
                  : 'bg-gray-100 border-gray-300 hover:bg-gray-200'
              }`}
              aria-label="Toggle dark mode"
            >
              {darkMode ? (
                <Sun className="h-4 w-4 text-yellow-400" />
              ) : (
                <Moon className="h-4 w-4 text-gray-700" />
              )}
            </Button>
            <Button
              onClick={clearHistory}
              variant="outline"
              size="icon"
              className={`transition-colors duration-300 ${
                darkMode
                  ? 'bg-gray-800 border-gray-700 hover:bg-gray-700'
                  : 'bg-gray-100 border-gray-300 hover:bg-gray-200'
              }`}
              aria-label="Clear chat history"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Chat Container */}
      <div className="max-w-2xl mx-auto h-[calc(100vh-180px)] flex flex-col px-4 py-6">
        <ScrollArea className="flex-1 pr-4">
          <div ref={scrollRef} className="space-y-6">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl transition-all duration-300 ${
                    message.role === 'user'
                      ? darkMode
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                        : 'bg-blue-500 text-white shadow-lg shadow-blue-500/20'
                      : darkMode
                      ? 'bg-gray-800 text-gray-100 shadow-lg shadow-gray-900/30 border border-gray-700'
                      : 'bg-gray-100 text-gray-900 shadow-lg shadow-gray-400/20 border border-gray-200'
                  }`}
                >
                  {message.isLoading ? (
                    <div className="flex gap-2">
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce delay-100" />
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce delay-200" />
                    </div>
                  ) : (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>
      </div>

      {/* Input Area */}
      <div className={`border-t transition-colors duration-300 ${
        darkMode
          ? 'border-gray-800 bg-gray-900/50 backdrop-blur-md'
          : 'border-gray-200 bg-white/50 backdrop-blur-md'
      }`}>
        <div className="max-w-2xl mx-auto px-4 py-4">
          <form onSubmit={handleSendMessage} className="flex gap-3">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about experience, skills, projects..."
              disabled={loading}
              className={`transition-colors duration-300 ${
                darkMode
                  ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-blue-500'
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-blue-500'
              }`}
              aria-label="Chat input"
            />
            <Button
              type="submit"
              disabled={loading || !input.trim()}
              className={`transition-all duration-300 ${
                darkMode
                  ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/30'
                  : 'bg-blue-500 hover:bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              } disabled:opacity-50`}
              size="icon"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
