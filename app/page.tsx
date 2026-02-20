"use client"

import { useState } from "react"
import { StarField } from "@/components/star-field"
import { BirthForm } from "@/components/birth-form"
import { PowerLocationCard } from "@/components/power-location-card"
import { AstrologerChat } from "@/components/astrologer-chat"
import { ArrowLeft } from "lucide-react"

interface PowerLocationData {
  city: string
  country: string
  planetaryLine: string
  description: string
  theme: string
}

interface BirthData {
  date: string
  time: string
  location: string
}

export default function Home() {
  const [birthData, setBirthData] = useState<BirthData | null>(null)
  const [powerLocation, setPowerLocation] = useState<PowerLocationData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(data: BirthData) {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/power-location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!response.ok) throw new Error("Failed to read the stars")

      const result = await response.json()
      setBirthData(data)
      setPowerLocation(result)
    } catch {
      setError("The stars are misaligned. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  function handleReset() {
    setBirthData(null)
    setPowerLocation(null)
    setError(null)
  }

  return (
    <main className="relative min-h-screen flex flex-col">
      <StarField />

      <div className="relative z-10 flex flex-col flex-1">
        {/* Header */}
        <header className="flex items-center justify-center px-6 pt-10 pb-4">
          <div className="text-center">
            <p className="text-xs font-semibold tracking-[0.3em] uppercase text-primary/70 mb-2">
              Astrocartography
            </p>
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground tracking-tight">
              Celestia
            </h1>
            <p className="mt-2 text-sm text-muted-foreground max-w-xs mx-auto leading-relaxed">
              Discover the one place on Earth where the cosmos aligns for you
            </p>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 flex flex-col items-center justify-start px-6 py-10">
          {!powerLocation ? (
            <div className="w-full max-w-md">
              <div className="mb-8 text-center">
                <h2 className="font-serif text-2xl font-semibold text-foreground mb-2">
                  Enter Your Birth Details
                </h2>
                <p className="text-sm text-muted-foreground">
                  Your birth chart holds the key to your power location
                </p>
              </div>

              <BirthForm onSubmit={handleSubmit} isLoading={isLoading} />

              {error && (
                <p className="mt-4 text-center text-sm text-destructive">{error}</p>
              )}
            </div>
          ) : (
            <div className="w-full flex flex-col items-center gap-12">
              {/* Back button */}
              <button
                onClick={handleReset}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors self-start max-w-lg w-full mx-auto"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Start over</span>
              </button>

              {/* Power Location Result */}
              <PowerLocationCard data={powerLocation} />

              {/* Divider */}
              <div className="flex items-center gap-4 w-full max-w-lg">
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs text-muted-foreground tracking-widest uppercase">Cosmic Guidance</span>
                <div className="flex-1 h-px bg-border" />
              </div>

              {/* Chat */}
              {birthData && (
                <AstrologerChat
                  birthDate={birthData.date}
                  birthTime={birthData.time}
                  birthLocation={birthData.location}
                  powerLocation={`${powerLocation.city}, ${powerLocation.country}`}
                />
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="relative z-10 py-6 text-center">
          <p className="text-xs text-muted-foreground/50">
            For entertainment purposes. The cosmos inspires, but you decide.
          </p>
        </footer>
      </div>
    </main>
  )
}
