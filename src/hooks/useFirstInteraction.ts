import { useEffect, useState } from "react"

const EVENTS = ["pointerdown", "keydown", "touchstart", "wheel", "scroll"]

/** True once the visitor has touched, scrolled or typed; for optional extras. */
export function useFirstInteraction(): boolean {
  const [interacted, setInteracted] = useState(false)

  useEffect(() => {
    if (interacted) return
    const mark = () => setInteracted(true)
    EVENTS.forEach((e) => window.addEventListener(e, mark, { passive: true }))
    return () => EVENTS.forEach((e) => window.removeEventListener(e, mark))
  }, [interacted])

  return interacted
}
