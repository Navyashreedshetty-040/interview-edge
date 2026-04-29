"use client"

import { useState, useEffect, useRef } from "react"

// ✅ Simple types (no external imports)
type Role = "Software Engineer" | "Electronics Engineer"
type Difficulty = "easy" | "medium" | "hard"

type Question = {
  q: string
  keywords: string[]
}

// ✅ Questions (basic for deployment)
const questions: Record<Role, Record<Difficulty, Question[]>> = {
  "Software Engineer": {
    easy: [{ q: "What is a variable?", keywords: ["store", "value"] }],
    medium: [{ q: "What is an API?", keywords: ["communication", "server"] }],
    hard: [{ q: "Explain React lifecycle.", keywords: ["mount", "update"] }]
  },
  "Electronics Engineer": {
    easy: [{ q: "What is Ohm's Law?", keywords: ["voltage", "current"] }],
    medium: [{ q: "What is a transistor?", keywords: ["switch", "amplifier"] }],
    hard: [{ q: "Explain microcontroller.", keywords: ["embedded", "control"] }]
  }
}

export default function InterviewEdge() {
  const [step, setStep] = useState(1)
  const [role, setRole] = useState<Role>("Software Engineer")
  const [level, setLevel] = useState<Difficulty>("easy")
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState("")
  const [feedback, setFeedback] = useState("")
  const [score, setScore] = useState(0)

  const videoRef = useRef<HTMLVideoElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const [isRecording, setIsRecording] = useState(false)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)

  const current = questions[role][level][index]

  // 🎥 Start recording
  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
    if (videoRef.current) {
      videoRef.current.srcObject = stream
      videoRef.current.play()
    }

    const recorder = new MediaRecorder(stream)
    mediaRecorderRef.current = recorder
    chunksRef.current = []

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data)
    }

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "video/webm" })
      setVideoUrl(URL.createObjectURL(blob))
    }

    recorder.start()
    setIsRecording(true)
  }

  const stopRecording = () => {
    mediaRecorderRef.current?.stop()
    setIsRecording(false)
  }

  // 🧠 Evaluate answer
  const evaluateAnswer = () => {
    let scoreAdd = 0
    let match = 0

    current.keywords.forEach((k) => {
      if (answer.toLowerCase().includes(k)) match++
    })

    if (match === current.keywords.length) {
      setFeedback("✅ Correct answer!")
      scoreAdd = 10
    } else if (match > 0) {
      setFeedback("⚠️ Partially correct")
      scoreAdd = 5
    } else {
      setFeedback("❌ Wrong answer")
    }

    setScore((s) => s + scoreAdd)
    setStep(4)
  }

  const next = () => {
    setIndex((i) => (i + 1) % questions[role][level].length)
    setAnswer("")
    setFeedback("")
    setVideoUrl(null)
    setStep(3)
  }

  return (
    <div style={{ maxWidth: 600, margin: "auto", padding: 20 }}>
      <h1>🎯 InterviewEdge</h1>
      <p>Step {step}/4 | Score: {score}</p>

      {/* SLIDER */}
      <div style={{ overflow: "hidden" }}>
        <div
          style={{
            display: "flex",
            width: "400%",
            transform: `translateX(-${(step - 1) * 25}%)`,
            transition: "0.4s"
          }}
        >

          {/* STEP 1 */}
          <div style={{ width: "25%" }}>
            <h2>Select Role</h2>
            <button onClick={() => { setRole("Software Engineer"); setStep(2) }}>💻 Software</button>
            <button onClick={() => { setRole("Electronics Engineer"); setStep(2) }}>🔌 Electronics</button>
          </div>

          {/* STEP 2 */}
          <div style={{ width: "25%" }}>
            <h2>Select Difficulty</h2>
            {["easy", "medium", "hard"].map((lvl) => (
              <button
                key={lvl}
                onClick={() => { setLevel(lvl as Difficulty); setStep(3) }}
                style={{
                  margin: 5,
                  padding: 10,
                  background: level === lvl ? "green" : "gray",
                  color: "white"
                }}
              >
                {lvl}
              </button>
            ))}
          </div>

          {/* STEP 3 */}
          <div style={{ width: "25%" }}>
            <h3>{current.q}</h3>

            <video ref={videoRef} style={{ width: "100%" }} autoPlay muted />
            {videoUrl && <video src={videoUrl} controls style={{ width: "100%" }} />}

            {!isRecording ? (
              <button onClick={startRecording}>Start</button>
            ) : (
              <button onClick={stopRecording}>Stop</button>
            )}

            <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} />

            <button onClick={evaluateAnswer}>Evaluate</button>
          </div>

          {/* STEP 4 */}
          <div style={{ width: "25%" }}>
            <h2>{feedback}</h2>
            <button onClick={next}>Next</button>
          </div>

        </div>
      </div>
    </div>
  )
}