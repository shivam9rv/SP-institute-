import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { apiSend } from '../api/client'

type ChatReply = { reply: string; suggestions: string[] }
type ChatMessage = { role: 'bot' | 'user'; text: string }

const starter: ChatMessage = {
  role: 'bot',
  text: 'Hello. I can answer questions about contact details, programmes, admissions, campus, and the student portal.',
}

function renderText(text: string) {
  const parts = text.split(/(\/[a-z0-9\-/]+)/g)
  return parts.map((part, index) =>
    part.startsWith('/') ? (
      <Link key={`${part}-${index}`} to={part} className="chat-link">
        {part}
      </Link>
    ) : (
      <span key={`${part}-${index}`}>{part}</span>
    ),
  )
}

export function ChatBot() {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [pending, setPending] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([starter])
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [messages, pending, open])

  if (!import.meta.env.DEV) return null

  async function ask(text: string) {
    const question = text.trim()
    if (!question || pending) return
    setMessages((current) => [...current, { role: 'user', text: question }])
    setDraft('')
    setPending(true)
    try {
      const data = await apiSend<ChatReply>('/api/v1/public/chat', 'POST', { message: question })
      setMessages((current) => [...current, { role: 'bot', text: data.reply }])
    } catch (error) {
      setMessages((current) => [
        ...current,
        { role: 'bot', text: error instanceof Error ? error.message : 'The assistant could not answer just now.' },
      ])
    } finally {
      setPending(false)
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void ask(draft)
  }

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {open && (
        <section className="mb-3 flex h-[28rem] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden border border-[var(--color-gold-soft)] bg-white shadow-[var(--shadow-soft)]">
          <header className="bg-[var(--color-navy)] px-4 py-3 text-white">
            <p className="font-[family-name:var(--font-display)] text-lg">Ask SP Institute</p>
            <p className="text-xs text-white/75">Local assistant for website questions</p>
          </header>
          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-3 py-3">
            {messages.map((message, index) => (
              <p
                key={`${message.role}-${index}`}
                className={
                  message.role === 'user'
                    ? 'ml-8 bg-[var(--color-navy)] px-3 py-2 text-sm text-white'
                    : 'mr-6 bg-[var(--color-grey)] px-3 py-2 text-sm text-[var(--color-ink)]'
                }
              >
                {renderText(message.text)}
              </p>
            ))}
            {pending && <p className="text-xs text-[var(--color-blue)]">Checking the website…</p>}
          </div>
          <div className="flex flex-wrap gap-2 border-t border-[var(--color-grey)] px-3 py-2">
            {['Contact number', 'Address', 'Programmes', 'How to apply'].map((item) => (
              <button key={item} type="button" className="border border-[var(--color-gold)] px-2 py-1 text-xs" onClick={() => void ask(item)}>
                {item}
              </button>
            ))}
          </div>
          <form className="flex gap-2 border-t border-[var(--color-grey)] p-3" onSubmit={onSubmit}>
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask a question"
              className="min-w-0 flex-1 border px-3 py-2 text-sm"
            />
            <button className="btn-navy px-3 py-2 text-sm" type="submit">
              Send
            </button>
          </form>
        </section>
      )}
      <button type="button" className="btn-gold px-4 py-3 text-sm shadow-[var(--shadow-soft)]" onClick={() => setOpen((value) => !value)}>
        {open ? 'Close chat' : 'Ask a question'}
      </button>
    </div>
  )
}
