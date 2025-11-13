"use client"

import { useRef, useCallback } from "react"

interface AudioManagerProps {
  enabled?: boolean
}

export function useAudioManager({ enabled = true }: AudioManagerProps = {}) {
  const audioContextRef = useRef<AudioContext | null>(null)

  const initAudioContext = useCallback(() => {
    if (!audioContextRef.current && enabled) {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
      } catch (error) {
        console.warn("Audio context not supported:", error)
      }
    }
    return audioContextRef.current
  }, [enabled])

  const playTone = useCallback(
    (frequency: number, duration: number, type: OscillatorType = "sine", volume = 0.1) => {
      if (!enabled) return

      const audioContext = initAudioContext()
      if (!audioContext) return

      try {
        const oscillator = audioContext.createOscillator()
        const gainNode = audioContext.createGain()

        oscillator.connect(gainNode)
        gainNode.connect(audioContext.destination)

        oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime)
        oscillator.type = type

        gainNode.gain.setValueAtTime(0, audioContext.currentTime)
        gainNode.gain.linearRampToValueAtTime(volume, audioContext.currentTime + 0.01)
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration)

        oscillator.start(audioContext.currentTime)
        oscillator.stop(audioContext.currentTime + duration)
      } catch (error) {
        console.warn("Error playing tone:", error)
      }
    },
    [enabled, initAudioContext],
  )

  const playAttachSound = useCallback(() => {
    // Pleasant ascending chord for successful attachment
    playTone(440, 0.15, "sine", 0.08) // A4
    setTimeout(() => playTone(554.37, 0.15, "sine", 0.06), 50) // C#5
    setTimeout(() => playTone(659.25, 0.2, "sine", 0.04), 100) // E5
  }, [playTone])

  const playDetachSound = useCallback(() => {
    // Gentle descending tone for detachment
    playTone(523.25, 0.1, "triangle", 0.06) // C5
    setTimeout(() => playTone(392, 0.15, "triangle", 0.04), 80) // G4
  }, [playTone])

  const playCreateSound = useCallback(() => {
    // Quick pop sound for block creation
    playTone(880, 0.08, "square", 0.05) // A5
  }, [playTone])

  const playHoverSound = useCallback(() => {
    // Subtle hover feedback
    playTone(1760, 0.05, "sine", 0.02) // A6
  }, [playTone])

  const playGroupDissolveSound = useCallback(() => {
    // Cascading sound for group dissolution
    playTone(659.25, 0.1, "sawtooth", 0.04) // E5
    setTimeout(() => playTone(523.25, 0.1, "sawtooth", 0.04), 60) // C5
    setTimeout(() => playTone(415.3, 0.15, "sawtooth", 0.04), 120) // G#4
  }, [playTone])

  const playLevelCompleteSound = useCallback(() => {
    // Victory fanfare
    const notes = [523.25, 659.25, 783.99, 1046.5] // C5, E5, G5, C6
    notes.forEach((freq, index) => {
      setTimeout(() => playTone(freq, 0.3, "triangle", 0.08), index * 100)
    })
  }, [playTone])

  return {
    playAttachSound,
    playDetachSound,
    playCreateSound,
    playHoverSound,
    playGroupDissolveSound,
    playLevelCompleteSound,
  }
}
