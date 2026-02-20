"use client"

import { useState } from "react"
import { Sparkles } from "lucide-react"

interface BirthData {
  date: string
  time: string
  location: string
}

interface BirthFormProps {
  onSubmit: (data: BirthData) => void
  isLoading: boolean
}

export function BirthForm({ onSubmit, isLoading }: BirthFormProps) {
  const [date, setDate] = useState("")
  const [time, setTime] = useState("")
  const [location, setLocation] = useState("")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!date || !time || !location) return
    onSubmit({ date, time, location })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 w-full max-w-md mx-auto">
      <div className="flex flex-col gap-2">
        <label htmlFor="birth-date" className="text-sm font-medium text-muted-foreground tracking-wide uppercase">
          Birth Date
        </label>
        <input
          id="birth-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          className="w-full rounded-xl border border-border bg-secondary/50 px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all backdrop-blur-sm"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="birth-time" className="text-sm font-medium text-muted-foreground tracking-wide uppercase">
          Birth Time
        </label>
        <input
          id="birth-time"
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          required
          className="w-full rounded-xl border border-border bg-secondary/50 px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all backdrop-blur-sm"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="birth-location" className="text-sm font-medium text-muted-foreground tracking-wide uppercase">
          Birth Location
        </label>
        <input
          id="birth-location"
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g. New York, NY"
          required
          className="w-full rounded-xl border border-border bg-secondary/50 px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all backdrop-blur-sm"
        />
      </div>

      <button
        type="submit"
        disabled={isLoading || !date || !time || !location}
        className="group relative mt-2 flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 font-semibold text-primary-foreground transition-all hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
      >
        <span className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" style={{ boxShadow: '0 0 30px var(--glow-primary), 0 0 60px var(--glow-primary)' }} />
        <Sparkles className="h-4 w-4 relative z-10" />
        <span className="relative z-10">
          {isLoading ? "Reading the Stars..." : "Reveal My Power Location"}
        </span>
      </button>
    </form>
  )
}
