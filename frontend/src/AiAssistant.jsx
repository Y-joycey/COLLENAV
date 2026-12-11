import { useState } from 'react'

export default function AiAssistant({
  locations,
  currentStart,
  onSelectRoute,
  t
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([
    { sender: 'bot', text: t.aiWelcome }
  ])

  function handleSend(e) {
    e.preventDefault()
    const query = input.trim()
    if (!query) return

    const userMsg = { sender: 'user', text: query }
    const lower = query.toLowerCase()

    // Find all known locations mentioned in the user's message, sorted by position in text
    const matched = locations
      .map((loc) => ({
        name: loc,
        index: lower.indexOf(loc.toLowerCase())
      }))
      .filter((item) => item.index !== -1)
      .sort((a, b) => a.index - b.index)

    let replyText = ''

    if (matched.length >= 2) {
      const fromLoc = matched[0].name
      const toLoc = matched[1].name
      onSelectRoute(fromLoc, toLoc)
      replyText = `✅ Route set from "${fromLoc}" to "${toLoc}"! Check the floor plan for your path.`
    } else if (matched.length === 1) {
      const targetLoc = matched[0].name
      if (currentStart && currentStart !== targetLoc) {
        onSelectRoute(currentStart, targetLoc)
        replyText = `✅ Showing route from your current start "${currentStart}" to "${targetLoc}".`
      } else {
        replyText = `📍 Found "${targetLoc}". Please also tell me your starting point (e.g., "From Main Entrance to ${targetLoc}").`
      }
    } else {
      const sample = locations.slice(0, 4).join(', ')
      replyText = `🤔 I couldn't spot a room name in that message. Try mentioning places like: ${sample}.`
    }

    setMessages((prev) => [...prev, userMsg, { sender: 'bot', text: replyText }])
    setInput('')
  }

  return (
    <div className="ai-widget-wrapper">
      {isOpen && (
        <div className="ai-chat-box">
          <div className="ai-chat-header">
            <span>🤖 {t.aiTitle}</span>
            <button
              type="button"
              className="ai-close-btn"
              onClick={() => setIsOpen(false)}
            >
              ✕
            </button>
          </div>

          <div className="ai-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`ai-msg ${msg.sender}`}>
                {msg.text}
              </div>
            ))}
          </div>

          <form className="ai-input-form" onSubmit={handleSend}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.aiPlaceholder}
            />
            <button type="submit">{t.aiSend}</button>
          </form>
        </div>
      )}

      <button
        type="button"
        className="ai-fab"
        onClick={() => setIsOpen(!isOpen)}
      >
        💬 {t.aiTitle}
      </button>
    </div>
  )
}
