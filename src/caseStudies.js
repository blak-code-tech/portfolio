import {
  AudioLines, Bike, BookOpen, CircleAlert, ClipboardCheck, ContactRound,
  Database, FileCheck2, Files, FileWarning, GitBranch, Headphones, Inbox, MapPin,
  Film, Gauge, MessageCircle, MessagesSquare, Radio, Route, Search, Share, UserCheck, WifiOff,
} from "lucide-react"

// The diagrams illustrate a single request. They never read customer data or
// submit work to the products they describe.
export const studies = {
  flowsynk: {
    accent: "#d9ff51",
    problem: "A customer asks for a quote in a DM, then sends a follow-up. The sales team needs the latest details in one place. Counting every message as a lead would inflate the pipeline.",
    flow: "From DM to lead",
    decision: "I used the conversation and the customer’s interest together to identify a lead. That lets the team follow two distinct requests from one customer without losing the thread behind either one.",
    tradeoff: "A simple contact list is easier to count. Tracking intent takes more care, especially when a customer changes the subject. The benefit is that a follow-up can enrich the original request while a new interest gets its own record.",
    outcome: "I also built FlowSynk’s video pipeline. With BullMQ and Redis processing uploads in the background, teams can keep drafting posts while clips get ready. Automated cleanup and storage rules brought the bill down.",
    scenarios: [
      {
        label: "New inquiry",
        steps: [
          [MessageCircle, "Message", "A customer asks for a quote", "“Could you send me your wedding photography packages?” The inquiry arrives in a connected social inbox."],
          [MessagesSquare, "Automation", "The conversation gains context", "A configured conversation flow gathers the event date and the customer’s preferred way to follow up."],
          [Search, "Match", "Check the thread and interest", "Lead capture looks for a wedding photography inquiry in this conversation. This is the first one."],
          [ContactRound, "New lead", "One lead enters the pipeline", "The team gets a lead with the original conversation attached. The new-lead count goes up by one."],
        ],
      },
      {
        label: "Follow-up",
        steps: [
          [MessageCircle, "Message", "The same customer writes back", "“We moved the wedding to October.” The team already has a lead for this booking."],
          [MessagesSquare, "Automation", "Keep the original context", "The updated preference arrives through the same conversation flow, with the original thread and service interest."],
          [Search, "Match", "Find the existing inquiry", "The conversation and the interest both match the wedding photography lead."],
          [ContactRound, "Update", "One lead, now up to date", "The existing lead keeps the conversation history and gains the new preference. The new-lead count stays the same."],
        ],
      },
    ],
  },
  clipskiff: {
    accent: "#ff996d",
    problem: "Your six-second sunset video is 10.18 MB. The attachment limit is 5 MB. How do you send the whole clip without trimming the ending or guessing which quality setting will work?",
    flow: "Fitting a 5 MB limit",
    decision: "I made file size the control. ClipSkiff divides the available bits across the duration of the clip, reserves room for audio when present and leaves a margin for the finished file.",
    tradeoff: "A second pass takes time and battery. If the first copy is too large, ClipSkiff retries at a lower bitrate. If it can’t fit the full clip, it asks for a larger limit.",
    outcome: "I released ClipSkiff on the App Store with free single-video compression. For people who send clips regularly, I built a Pro upgrade with saved limits and batches of up to ten videos. StoreKit 2 handles purchases.",
    scenarios: [
      {
        label: "Too large",
        steps: [
          [Film, "Choose", "A 10.18 MB sunset clip", "The sun disappears in the final second. You want the full six seconds, so trimming the end would lose the moment."],
          [Gauge, "Budget", "Set the limit to 5 MB", "ClipSkiff reads the duration and checks for audio to work out how much data it can spend on each second of video."],
          [Files, "Encode", "Make a smaller copy", "AVFoundation encodes a new MP4 on the device. The original video stays in your library."],
          [FileCheck2, "Verify", "Check the ending", "ClipSkiff checks the actual file size and compares track durations with the original. Only a complete copy within the limit is ready to preview and share."],
        ],
      },
      {
        label: "Already fits",
        steps: [
          [Film, "Choose", "A 4 MB clip", "This time you pick a smaller video. The attachment limit is still 5 MB."],
          [Gauge, "Compare", "Check the original size", "ClipSkiff compares the file’s byte count with the limit. The whole video already fits."],
          [FileCheck2, "Keep", "Skip compression", "Encoding again could soften details without helping you send the file. ClipSkiff leaves the video as it is."],
          [Share, "Share", "Send the original", "You can share the original immediately, with the same picture and sound and no wait for an export."],
        ],
      },
    ],
  },
  sendam: {
    accent: "#80e3e9",
    problem: "A passenger needs a pickup. A restaurant has an order ready. A parcel needs a rider. All three can compete for the same person at the same moment.",
    flow: "Inside dispatch",
    decision: "I kept each service’s pickup and handoff rules separate while sharing the machinery for finding and assigning riders. A rider carrying a parcel is busy even when the next request comes from the food app.",
    tradeoff: "A shared dispatcher makes changes more consequential. A matching rule can affect three services, so competing accepts, late retries and cancellations all need explicit outcomes.",
    outcome: "Customers, riders, merchants and operations staff use different interfaces. They all see the same assignment, so a restaurant knows which rider to expect and the customer can track that rider.",
    scenarios: [
      {
        label: "Both accept",
        steps: [
          [MapPin, "Pickup", "A parcel is ready", "The customer supplies pickup and drop-off locations. The parcel request enters dispatch."],
          [Radio, "Offers", "Find available riders", "The matching service checks eligibility and availability across services. Two nearby riders receive offers."],
          [GitBranch, "Race", "Both riders accept", "Two responses reach the service almost together. Each tries to claim the same outstanding request."],
          [Bike, "Assigned", "Only one assignment stands", "The first successful claim closes the competing offers. Tracking follows the assigned rider."],
        ],
      },
      {
        label: "Both decline",
        steps: [
          [MapPin, "Pickup", "A parcel is ready", "The same pickup needs a rider, but this time neither recipient of the first offers can take the job."],
          [Radio, "Offers", "One rider declines", "Another offer is still active. Dispatch waits for that response before starting a new search."],
          [GitBranch, "Declines", "The last offer closes", "Once the final decline is saved, the request is eligible for a new round of matching."],
          [Route, "Rematch", "Search again if still needed", "A fresh search can proceed while the request is open. A cancellation or a completed assignment stops it."],
        ],
      },
    ],
  },
  hymnal: {
    accent: "#c9dfa8",
    problem: "A congregation can lose its connection halfway through a service. People still need to find the next hymn in their language, even when a recording is unavailable.",
    flow: "Opening a hymn offline",
    decision: "I kept the hymn text in a local SQLite database and treated scores and recordings as separate downloads. That gives a reader a useful library before they commit storage to larger files.",
    tradeoff: "Downloading everything would make playback predictable but cost more data and device space. Selective downloads let readers choose what to carry, at the cost of planning ahead for audio.",
    outcome: "The mobile app reached a 4.6 rating on Google Play. A separate desktop edition brought the same hymn library to people using a computer during worship.",
    scenarios: [
      {
        label: "Audio saved",
        steps: [
          [WifiOff, "Offline", "The connection drops", "A reader opens a hymn in a language already on the phone. The recording was downloaded earlier."],
          [Database, "Library", "Read from the device", "The local database supplies the hymn text for the selected language and number."],
          [Search, "Files", "Look for the recording", "The app checks for an audio file on the device. The saved recording is available."],
          [Headphones, "Playback", "Listen and read offline", "The reader can follow the words and play the local recording without a network round trip."],
        ],
      },
      {
        label: "Text only",
        steps: [
          [WifiOff, "Offline", "The connection drops", "The hymn library is installed, but the reader has never downloaded this particular recording."],
          [Database, "Library", "The words are still local", "The selected hymn comes from the same on-device database. Looking up text does not depend on audio."],
          [AudioLines, "No audio", "The recording is missing", "With no local audio file and no network, this recording cannot play yet."],
          [BookOpen, "Read", "The hymn remains usable", "The reader can sing from the text and download the recording when connected again."],
        ],
      },
    ],
  },
  styleo: {
    accent: "#e2c7ff",
    problem: "Salon owners need to get listed quickly. Reviewers need complete applications. Every missing document creates another round of messages before a vendor can start taking bookings.",
    flow: "Vendor verification",
    decision: "I separated document checks from the approval decision. The system checks that the required files are present before submission, then an authorized reviewer assesses the documents.",
    tradeoff: "A completeness check can catch a missing file, but it cannot judge whether the evidence is convincing. Keeping review in the process adds a handoff and gives staff a way to explain what needs correction.",
    outcome: "Our four-person engineering team delivered the MVP across web, Android and iOS in 3.5 months. Automating vendor verification tasks reduced manual onboarding effort by 90%.",
    scenarios: [
      {
        label: "Complete",
        steps: [
          [Files, "Upload", "A salon submits its details", "The vendor prepares a draft and attaches the required documents."],
          [FileCheck2, "Checks", "The file set is complete", "Automated checks confirm all required documents are present. The application can move forward."],
          [Inbox, "Review", "A reviewer takes over", "The submission enters review. An administrator checks the evidence and records a decision for each document."],
          [UserCheck, "Approved", "The application clears review", "In this example, the reviewer approves the required documents and the submission reflects that decision."],
        ],
      },
      {
        label: "Missing file",
        steps: [
          [Files, "Upload", "A vendor starts an application", "The salon has uploaded some of the required files and tries to submit the draft."],
          [FileWarning, "Checks", "One document is missing", "The completeness check identifies the gap before an administrator has to inspect the application."],
          [CircleAlert, "Feedback", "The vendor gets a correction", "The draft stays with the vendor. The missing document can be added without starting over."],
          [ClipboardCheck, "Resubmit", "The corrected draft can proceed", "The vendor adds the missing document and resubmits. Once the file set passes the checks, it goes to a reviewer."],
        ],
      },
    ],
  },
}
