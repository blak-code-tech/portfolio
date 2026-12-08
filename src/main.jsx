import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource-variable/bricolage-grotesque/wght.css"
import "@fontsource-variable/instrument-sans/wght.css"
import "@fontsource/ibm-plex-mono/latin-500.css"
import "./index.css"
import App from "./App.jsx"

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
