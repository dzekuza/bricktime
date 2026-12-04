import { useEffect, useState } from "react"

/** True once the window `load` event has fired; for media that can wait. */
export function useAfterPageLoad(): boolean {
  const [isLoaded, setIsLoaded] = useState(
    () => document.readyState === "complete"
  )

  useEffect(() => {
    if (isLoaded) return
    const handleLoad = () => setIsLoaded(true)
    window.addEventListener("load", handleLoad)
    return () => window.removeEventListener("load", handleLoad)
  }, [isLoaded])

  return isLoaded
}
