export function Opening({ openingRef, hidden, onSkip }) {
  return (
    <div className="site-opening" ref={openingRef} hidden={hidden}>
      <div className="opening-backdrop" aria-hidden="true" />
      <canvas className="opening-orbit" aria-hidden="true" />
      <div className="opening-lockup" aria-hidden="true">
        <div className="opening-wordmark">
          {["Daniel", "Otoo."].map(word => (
            <span key={word}>{Array.from(word, (letter, i) => <i key={i}>{letter}</i>)}</span>
          ))}
        </div>
        <span className="opening-role eyebrow">Software engineer <b>/</b> Accra, Ghana</span>
      </div>
      <button className="opening-skip" type="button" onClick={onSkip}>Skip intro <span aria-hidden="true">↗</span></button>
    </div>
  )
}
