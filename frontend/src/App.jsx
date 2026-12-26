import { useState, useRef, useEffect } from 'react'

function App() {
  const [view, setView] = useState('chat')

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.avatar}>🤖</div>
          <div style={{ flex: 1 }}>
            <div style={styles.title}>HelpBot</div>
            <div style={styles.status}><span style={styles.dot}></span> Online hai</div>
          </div>
          <button onClick={() => setView(view === 'chat' ? 'owner' : 'chat')} style={styles.switchBtn}>
            {view === 'chat' ? '👑 Owner Dashboard' : '💬 Chat pe wapas'}
          </button>
        </div>

        {view === 'chat' ? <ChatView /> : <OwnerView />}
      </div>
    </div>
  )
}

function ChatView() {
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Namaste! Main HelpBot hu. Mausam, booking, ya kuch bhi pucho.' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function send(text = input) {
    if (!text.trim() || loading) return
    setInput('')
    setMessages(m => [...m, { from: 'user', text }])
    setLoading(true)
    try {
      const res = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      })
      const data = await res.json()
      setMessages(m => [...m, { from: 'bot', text: data.reply || JSON.stringify(data) }])
    } catch {
      setMessages(m => [...m, { from: 'bot', text: 'Error: Backend chal nahi raha. Dusre terminal me backend on karo.' }])
    }
    setLoading(false)
  }

  const suggestions = [
    'Panipat me mausam kaisa hai?',
    'Mera naam Rahul hai, 7 baje slot book kar do',
    'Tum kya kya kar sakte ho?'
  ]

  return (
    <>
      <div style={styles.chat}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: m.from === 'user' ? 'flex-end' : 'flex-start' }}>
            <div style={m.from === 'user' ? styles.userBubble : styles.botBubble}>{m.text}</div>
          </div>
        ))}
        {loading && <div style={{ display: 'flex' }}><div style={styles.botBubble}>Soch raha hu...</div></div>}
        <div ref={bottomRef} />
      </div>

      <div style={styles.chips}>
        {suggestions.map(s => (
          <button key={s} onClick={() => send(s)} style={styles.chip}>{s}</button>
        ))}
      </div>

      <div style={styles.inputRow}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Yaha likho..."
          style={styles.input}
        />
        <button onClick={() => send()} disabled={loading} style={styles.button}>
          {loading ? '...' : 'Bhej ➤'}
        </button>
      </div>
    </>
  )
}

function OwnerView() {
  const [bookings, setBookings] = useState([])
  const [error, setError] = useState('')

  async function loadBookings() {
    try {
      const res = await fetch('http://localhost:8000/bookings')
      const data = await res.json()
      setBookings(data)
      setError('')
    } catch {
      setError('Backend chal nahi raha hai')
    }
  }

  useEffect(() => {
    loadBookings()
    const timer = setInterval(loadBookings, 3000)
    return () => clearInterval(timer)
  }, [])

  async function decide(id, action) {
    await fetch(`http://localhost:8000/${action}/${id}`, { method: 'POST' })
    loadBookings()
  }

  const pending = bookings.filter(b => b.status === 'pending').length

  return (
    <div style={styles.ownerBody}>
      <div style={styles.ownerHead}>
        <div style={styles.ownerTitle}>Saari Bookings</div>
        <div style={styles.pendingBadge}>{pending} pending hai</div>
      </div>

      {error && <div style={styles.errorBox}>{error}</div>}
      {!error && bookings.length === 0 && (
        <div style={styles.emptyBox}>Abhi koi booking nahi aayi hai.<br />Chat pe jaake ek booking karke dekho.</div>
      )}

      {bookings.map(b => (
        <div key={b.id} style={styles.bookingCard}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={styles.bookingAction}>{b.action}</div>
            <div style={{
              ...styles.statusBadge,
              background: b.status === 'approved' ? '#dcfce7' : b.status === 'rejected' ? '#fee2e2' : '#fef9c3',
              color: b.status === 'approved' ? '#166534' : b.status === 'rejected' ? '#991b1b' : '#854d0e'
            }}>
              {b.status === 'approved' ? '✅ Approved' : b.status === 'rejected' ? '❌ Rejected' : '⏳ Pending'}
            </div>
          </div>

          <div style={styles.bookingDetails}>
            {typeof b.details === 'object'
              ? Object.entries(b.details).map(([k, v]) => (
                  <div key={k}><b>{k}:</b> {String(v)}</div>
                ))
              : <div>{String(b.details)}</div>}
          </div>

          <div style={styles.bookingTime}>🕐 {b.created_at} &nbsp;|&nbsp; ID: {b.id}</div>

          {b.status === 'pending' && (
            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              <button onClick={() => decide(b.id, 'approve')} style={styles.approveBtn}>✅ Approve karo</button>
              <button onClick={() => decide(b.id, 'reject')} style={styles.rejectBtn}>❌ Reject karo</button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', background: 'linear-gradient(135deg,#667eea,#764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Segoe UI, sans-serif', padding: 16, boxSizing: 'border-box' },
  card: { width: '100%', maxWidth: 640, height: '92vh', background: '#fff', borderRadius: 20, display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.3)' },
  header: { display: 'flex', gap: 12, alignItems: 'center', padding: '16px 20px', background: '#4f46e5', color: '#fff' },
  avatar: { width: 44, height: 44, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 },
  title: { fontSize: 20, fontWeight: 700 },
  status: { fontSize: 13, opacity: 0.9 },
  dot: { display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: '#4ade80', marginRight: 6 },
  switchBtn: { border: 'none', background: '#fff', color: '#4338ca', padding: '8px 14px', borderRadius: 999, fontWeight: 700, cursor: 'pointer', fontSize: 13 },
  chat: { flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 10, background: '#f8fafc' },
  botBubble: { maxWidth: '80%', background: '#fff', border: '1px solid #e2e8f0', padding: '10px 14px', borderRadius: '16px 16px 16px 4px', lineHeight: 1.5, whiteSpace: 'pre-wrap' },
  userBubble: { maxWidth: '80%', background: '#4f46e5', color: '#fff', padding: '10px 14px', borderRadius: '16px 16px 4px 16px', lineHeight: 1.5, whiteSpace: 'pre-wrap' },
  chips: { display: 'flex', gap: 8, flexWrap: 'wrap', padding: '10px 16px 0', background: '#fff' },
  chip: { border: '1px solid #c7d2fe', background: '#eef2ff', color: '#4338ca', padding: '6px 12px', borderRadius: 999, cursor: 'pointer', fontSize: 13 },
  inputRow: { display: 'flex', gap: 10, padding: 16, background: '#fff' },
  input: { flex: 1, padding: '12px 16px', borderRadius: 999, border: '1px solid #cbd5e1', outline: 'none', fontSize: 15 },
  button: { padding: '12px 22px', borderRadius: 999, border: 'none', background: '#4f46e5', color: '#fff', fontWeight: 700, cursor: 'pointer' },
  ownerBody: { flex: 1, overflowY: 'auto', padding: 20, background: '#f8fafc' },
  ownerHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  ownerTitle: { fontSize: 20, fontWeight: 700, color: '#1e293b' },
  pendingBadge: { background: '#fef9c3', color: '#854d0e', padding: '6px 12px', borderRadius: 999, fontSize: 13, fontWeight: 700 },
  errorBox: { background: '#fee2e2', color: '#991b1b', padding: 16, borderRadius: 12 },
  emptyBox: { background: '#fff', border: '1px dashed #cbd5e1', padding: 30, borderRadius: 12, textAlign: 'center', color: '#64748b', lineHeight: 1.6 },
  bookingCard: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 16, marginBottom: 14 },
  bookingAction: { fontWeight: 700, fontSize: 16, color: '#1e293b', textTransform: 'capitalize' },
  statusBadge: { padding: '5px 12px', borderRadius: 999, fontSize: 13, fontWeight: 700 },
  bookingDetails: { marginTop: 10, color: '#334155', lineHeight: 1.7, fontSize: 15 },
  bookingTime: { marginTop: 10, fontSize: 13, color: '#94a3b8' },
  approveBtn: { flex: 1, padding: '11px', borderRadius: 10, border: 'none', background: '#16a34a', color: '#fff', fontWeight: 700, cursor: 'pointer' },
  rejectBtn: { flex: 1, padding: '11px', borderRadius: 10, border: 'none', background: '#dc2626', color: '#fff', fontWeight: 700, cursor: 'pointer' }
}

export default App