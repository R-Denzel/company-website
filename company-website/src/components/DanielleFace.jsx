// Danielle's illustrated face. Her mood drives the animation in index.css:
// idle (breathes and blinks), listening, thinking, talking and happy.
// Decorative only: the chat itself carries the words.
const SKIN = '#9C6240';
const SHADE = '#83502F';
const HAIR = '#1D1230';

const DanielleFace = ({ mood = 'idle', className = 'h-10 w-10' }) => (
  <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" data-mood={mood} className={`danielle shrink-0 rounded-full ${className}`}>
    <circle cx="50" cy="50" r="50" fill="#D1E7FB" />
    <g className="dn-head">
      {/* Hair behind, with a bun */}
      <circle cx="50" cy="17" r="13" fill={HAIR} />
      <path d="M20 52C20 28 33 17 50 17s30 11 30 35c0 12-3 20-7 25H27c-4-5-7-13-7-25Z" fill={HAIR} />
      {/* Neck and top */}
      <path d="M42 68h16v16H42Z" fill={SHADE} />
      <path d="M20 100c2-14 13-20 22-20 3 4 13 4 16 0 9 0 20 6 22 20Z" fill="#1525B7" />
      {/* Face and ears */}
      <circle cx="27" cy="53" r="5" fill={SKIN} />
      <circle cx="73" cy="53" r="5" fill={SKIN} />
      <circle cx="27" cy="59" r="2.2" fill="#F2B84B" />
      <path d="M28 47c0-17 9-25 22-25s22 8 22 25c0 19-11 30-22 30S28 66 28 47Z" fill={SKIN} />
      {/* Fringe */}
      <path d="M28 46c0-17 9-26 22-26s22 8 22 24c-9-2-18-7-23-14-4 8-12 14-21 16Z" fill={HAIR} />
      {/* Brows */}
      <g className="dn-brows" fill="none" stroke={HAIR} strokeWidth="2.2" strokeLinecap="round">
        <path d="M35 44q5-3 10-1" />
        <path d="M55 43q5-2 10 1" />
      </g>
      {/* Eyes */}
      <g className="dn-eyes">
        <ellipse cx="40.5" cy="51" rx="4.6" ry="4.2" fill="#fff" />
        <ellipse cx="59.5" cy="51" rx="4.6" ry="4.2" fill="#fff" />
        <g className="dn-pupils">
          <circle cx="40.5" cy="51.4" r="2.7" fill={HAIR} />
          <circle cx="59.5" cy="51.4" r="2.7" fill={HAIR} />
          <circle cx="41.5" cy="50.3" r="0.9" fill="#fff" />
          <circle cx="60.5" cy="50.3" r="0.9" fill="#fff" />
        </g>
      </g>
      <path d="M50 55q-2 4 1 5" fill="none" stroke={SHADE} strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="35" cy="60" r="3.6" fill="#C4605A" opacity="0.35" />
      <circle cx="65" cy="60" r="3.6" fill="#C4605A" opacity="0.35" />
      {/* Mouth: a smile at rest, open while talking */}
      <path className="dn-smile" d="M42 64q8 7 16 0" fill="none" stroke="#5A1F24" strokeWidth="2.4" strokeLinecap="round" />
      <path className="dn-grin" d="M41 63h18q-2 9-9 9t-9-9Z" fill="#5A1F24" />
      <ellipse className="dn-talk" cx="50" cy="66.5" rx="5.5" ry="4.5" fill="#5A1F24" />
      {/* Headset */}
      <path d="M25 50C25 27 36 17 50 17s25 10 25 33" fill="none" stroke="#3799F9" strokeWidth="3.4" />
      <rect x="71" y="45" width="8" height="15" rx="4" fill="#3799F9" />
      <path d="M75 59q-1 12-16 13" fill="none" stroke="#3799F9" strokeWidth="2.2" />
      <circle className="dn-mic" cx="59" cy="72" r="2.8" fill="#77CEFB" />
    </g>
  </svg>
);

export default DanielleFace;
