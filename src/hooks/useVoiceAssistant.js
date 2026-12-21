import { useCallback, useEffect, useRef, useState } from 'react'
import { extractCommand } from '../utils/queryParser'

export function useVoiceAssistant(onCommand) {
  const onCommandRef = useRef(onCommand)
  onCommandRef.current = onCommand
  const armedUntil = useRef(0)
  const speakingUntil = useRef(0)
  const lastHandled = useRef({ text: '', at: 0 })
  const armTimer = useRef(0)
  const [supported, setSupported] = useState(false)
  const [listening, setListening] = useState(false)
  const [interim, setInterim] = useState('')
  const [phase, setPhase] = useState('off')
  const [error, setError] = useState('')

  const speak = useCallback((text) => {
    const synth = window.speechSynthesis
    if (!synth || !text) return
    synth.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.96
    utterance.lang = 'en-US'
    speakingUntil.current = Date.now() + Math.min(16000, 700 + text.length * 58)
    utterance.onend = () => {
      speakingUntil.current = Date.now() + 400
    }
    synth.speak(utterance)
  }, [])

  const submit = useCallback((text) => {
    const command = String(text || '').trim()
    if (!command) return false
    const now = Date.now()
    if (command.toLowerCase() === lastHandled.current.text && now - lastHandled.current.at < 1600) return false
    if (now - lastHandled.current.at < 750) return false
    lastHandled.current = { text: command.toLowerCase(), at: now }
    armedUntil.current = 0
    setPhase('wake')
    onCommandRef.current(command)
    return true
  }, [])

  const arm = useCallback(() => {
    armedUntil.current = Date.now() + 7000
    setPhase('armed')
    setInterim('')
    window.clearTimeout(armTimer.current)
    armTimer.current = window.setTimeout(() => {
      if (Date.now() >= armedUntil.current) setPhase('wake')
    }, 7200)
  }, [])

  useEffect(() => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition) {
      setSupported(false)
      setPhase('unsupported')
      return undefined
    }
    setSupported(true)
    const recognition = new Recognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'
    let stopped = false

    const restart = () => {
      if (stopped) return
      window.setTimeout(() => {
        if (stopped) return
        try {
          recognition.start()
        } catch {
          /* start throws if recognition is already running */
        }
      }, 300)
    }

    recognition.onstart = () => {
      setListening(true)
      setError('')
    }
    recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        setError('Microphone permission is blocked. Type a command in the bar.')
        stopped = true
        return
      }
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        setError('Voice input hiccuped and is restarting.')
      }
    }
    recognition.onresult = (event) => {
      if (Date.now() < speakingUntil.current) return
      let finalText = ''
      let live = ''
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const piece = event.results[i][0].transcript
        if (event.results[i].isFinal) finalText += piece
        else live += piece
      }
      if (live) setInterim(live)
      if (!finalText.trim()) return
      setInterim(finalText.trim())
      const extracted = extractCommand(finalText)
      const armed = Date.now() < armedUntil.current
      if (extracted.woke && extracted.command) submit(extracted.command)
      else if (extracted.woke) arm()
      else if (armed && extracted.command) submit(extracted.command)
    }
    recognition.onend = () => {
      setListening(false)
      restart()
    }

    try {
      recognition.start()
      setPhase('wake')
    } catch {
      setError('Voice input could not start. Type a command in the bar.')
    }

    return () => {
      stopped = true
      window.clearTimeout(armTimer.current)
      recognition.onend = null
      recognition.onresult = null
      try {
        recognition.stop()
      } catch {
        /* already stopped */
      }
    }
  }, [arm, submit])

  return { supported, listening, interim, phase, error, arm, speak, submit }
}
