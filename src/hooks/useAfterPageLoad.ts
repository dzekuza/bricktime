import { useSyncExternalStore } from "react"

function subscribeToLoad(onChange: () => void) {
  window.addEventListener("load", onChange)
  return () => window.removeEventListener("load", onChange)
}

const isDocumentComplete = () => document.readyState === "complete"

/** True once the window `load` event has fired; for media that can wait. */
export function useAfterPageLoad(): boolean {
  return useSyncExternalStore(subscribeToLoad, isDocumentComplete)
}
