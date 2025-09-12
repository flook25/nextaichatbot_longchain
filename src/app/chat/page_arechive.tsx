'use client'

import { useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'

function Chat() {

    // ใช้ useChat hook เพื่อจัดการสถานะการสนทนา
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
        api: '/api/chat_04_stream', // กำหนด endpoint ของ API ที่จะใช้ส่งข้อความ
    })
  })

    // ตัวอย่่างการใช้ useState เพื่อเก็บข้อความในช่อง input
  const [input, setInput] = useState('')

  console.log("Input :",input)

  return (
    <div className='max-w-3xl mx-auto w-full mt-20'>

        {/* แสดง Form Input Message*/}
        <form onSubmit={e => {
            e.preventDefault() // ป้องกันการรีเฟรชหน้าเมื่อส่งฟอร์ม
            sendMessage({text : input}) // ส่งข้อความไปยัง API
            setInput('') // ล้างช่อง input หลังจากส่งข้อความ
        }}>
            <input type="text" value={input} onChange={e => setInput(e.target.value)}/>
            <button type='submit'>Send</button>
        </form>
        {/* แสดงสถานะการโหลดเมื่อข้อความกำลังถูกส่ง */}

        {
            ( status === 'submitted' || status === 'streaming') &&
            <div>AI กำลังคิด...</div> 
        }

        {/* แสดง Messages */}
        {messages.map((m, idx) => (
           <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div>
                    {m.parts.map((part, index) => 
                        part.type === 'text' ? (
                            <div key={index} className="whitespace-pre-wrap">{part.text}</div>
                        ) : null
                    )}
                </div>
           </div> 
        ))}
    </div>
  )
}

export default Chat