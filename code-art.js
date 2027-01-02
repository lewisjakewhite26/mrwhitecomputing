/* Sprites and backdrops for the coding tool. Flat fills only. */
(function () {
  function svg(inner) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' + inner + '</svg>'; }
  window.CE_ART = {
    sprites: {
      rocket: [
        svg('<path d="M50 6c14 14 18 34 14 56H36C32 40 36 20 50 6z" fill="#e8eef7" stroke="#12203a" stroke-width="3"/><circle cx="50" cy="36" r="8" fill="#2f8bff" stroke="#12203a" stroke-width="3"/><path d="M36 50L22 70l14-4zM64 50l14 20-14-4z" fill="#f2552c" stroke="#12203a" stroke-width="3" stroke-linejoin="round"/><rect x="40" y="62" width="20" height="6" fill="#12203a"/>'),
        svg('<path d="M50 6c14 14 18 34 14 56H36C32 40 36 20 50 6z" fill="#e8eef7" stroke="#12203a" stroke-width="3"/><circle cx="50" cy="36" r="8" fill="#2f8bff" stroke="#12203a" stroke-width="3"/><path d="M36 50L22 70l14-4zM64 50l14 20-14-4z" fill="#f2552c" stroke="#12203a" stroke-width="3" stroke-linejoin="round"/><rect x="40" y="62" width="20" height="6" fill="#12203a"/><path d="M40 68h20L50 94z" fill="#ffb41f" stroke="#12203a" stroke-width="3" stroke-linejoin="round"/>')
      ],
      alien: [
        svg('<ellipse cx="50" cy="56" rx="30" ry="26" fill="#3fe0a0" stroke="#12203a" stroke-width="3"/><circle cx="40" cy="50" r="7" fill="#fff" stroke="#12203a" stroke-width="2"/><circle cx="60" cy="50" r="7" fill="#fff" stroke="#12203a" stroke-width="2"/><circle cx="40" cy="51" r="3" fill="#12203a"/><circle cx="60" cy="51" r="3" fill="#12203a"/><path d="M40 68q10 8 20 0" fill="none" stroke="#12203a" stroke-width="3" stroke-linecap="round"/><path d="M38 32l-8-14M62 32l8-14" stroke="#12203a" stroke-width="3" stroke-linecap="round"/><circle cx="30" cy="16" r="4" fill="#ffb41f"/><circle cx="70" cy="16" r="4" fill="#ffb41f"/>'),
        svg('<ellipse cx="50" cy="56" rx="30" ry="26" fill="#3fe0a0" stroke="#12203a" stroke-width="3"/><circle cx="40" cy="50" r="7" fill="#fff" stroke="#12203a" stroke-width="2"/><circle cx="60" cy="50" r="7" fill="#fff" stroke="#12203a" stroke-width="2"/><circle cx="40" cy="51" r="3" fill="#12203a"/><circle cx="60" cy="51" r="3" fill="#12203a"/><ellipse cx="50" cy="70" rx="8" ry="6" fill="#12203a"/><path d="M38 32l-10-8M62 32l10-8" stroke="#12203a" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="22" r="4" fill="#ffb41f"/><circle cx="74" cy="22" r="4" fill="#ffb41f"/>')
      ],
      star: [svg('<path d="M50 8l11 27 29 3-22 19 7 29-25-15-25 15 7-29L10 38l29-3z" fill="#ffc933" stroke="#c98a00" stroke-width="3" stroke-linejoin="round"/>')],
      bomb: [svg('<circle cx="48" cy="58" r="32" fill="#2b3a55" stroke="#8fa6cf" stroke-width="4"/><path d="M66 30l8-9" stroke="#8fa6cf" stroke-width="10" stroke-linecap="round"/><path d="M76 19c6-7 12-6 15-1" fill="none" stroke="#ffb46b" stroke-width="5" stroke-linecap="round"/><path d="M92 8v6M98 20h-5M87 27l3 4" stroke="#ffd24d" stroke-width="4" stroke-linecap="round"/><ellipse cx="37" cy="46" rx="7" ry="10" fill="#fff" opacity=".28" transform="rotate(35 37 46)"/>')],
      planet: [svg('<circle cx="50" cy="50" r="30" fill="#8460ee" stroke="#12203a" stroke-width="3"/><ellipse cx="50" cy="50" rx="46" ry="12" fill="none" stroke="#ffb46b" stroke-width="6" transform="rotate(-18 50 50)"/><circle cx="40" cy="40" r="6" fill="#a98cff"/>')],
      fish: [
        svg('<path d="M20 50c14-22 40-22 56 0-16 22-42 22-56 0z" fill="#ff9f43" stroke="#12203a" stroke-width="3"/><path d="M76 50l16-14v28z" fill="#ff9f43" stroke="#12203a" stroke-width="3" stroke-linejoin="round"/><circle cx="38" cy="46" r="4" fill="#12203a"/>'),
        svg('<path d="M20 50c14-22 40-22 56 0-16 22-42 22-56 0z" fill="#ff9f43" stroke="#12203a" stroke-width="3"/><path d="M76 50l14-20v14zM76 50l14 20V56z" fill="#ff9f43" stroke="#12203a" stroke-width="3" stroke-linejoin="round"/><circle cx="38" cy="46" r="4" fill="#12203a"/>')
      ],
      crab: [svg('<ellipse cx="50" cy="58" rx="26" ry="18" fill="#f2552c" stroke="#12203a" stroke-width="3"/><circle cx="42" cy="48" r="5" fill="#fff" stroke="#12203a" stroke-width="2"/><circle cx="58" cy="48" r="5" fill="#fff" stroke="#12203a" stroke-width="2"/><path d="M26 52L10 38l4-8 14 12M74 52l16-14-4-8-14 12" fill="#f2552c" stroke="#12203a" stroke-width="3" stroke-linejoin="round"/>')],
      ball: [svg('<circle cx="50" cy="50" r="34" fill="#fff" stroke="#12203a" stroke-width="3"/><path d="M50 30l14 10-5 17H41l-5-17z" fill="#12203a"/>')],
      bot: [svg('<rect x="22" y="26" width="56" height="56" rx="14" fill="#2f8bff" stroke="#fff" stroke-width="4"/><rect x="32" y="38" width="36" height="18" rx="8" fill="#fff"/><circle cx="42" cy="47" r="4" fill="#12203a"/><circle cx="58" cy="47" r="4" fill="#12203a"/><path d="M50 26V14" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="12" r="5" fill="#ffb46b"/>')]
    },
    backdrops: {
      night: 'background: radial-gradient(circle at 20% 25%, rgba(255,255,255,.9) 0 1.5px, transparent 2px), radial-gradient(circle at 70% 15%, rgba(255,255,255,.8) 0 1.5px, transparent 2px), radial-gradient(circle at 85% 60%, rgba(255,255,255,.7) 0 1.5px, transparent 2px), radial-gradient(circle at 40% 70%, rgba(255,255,255,.8) 0 1.5px, transparent 2px), linear-gradient(#0a1030, #1b2a63);',
      moon: 'background: radial-gradient(circle at 20% 20%, rgba(255,255,255,.9) 0 1.5px, transparent 2px), radial-gradient(circle at 75% 30%, rgba(255,255,255,.8) 0 1.5px, transparent 2px), linear-gradient(#0a1030 0 70%, #9aa4b8 70% 100%);',
      sea: 'background: linear-gradient(#4cc3ff, #1b78c9 60%, #e8cf8f 60% 100%);',
      deep: 'background: linear-gradient(#1b78c9, #0b3a6b);',
      sunny: 'background: linear-gradient(#9be1ff 0 65%, #5cc26b 65% 100%);',
      court: 'background: linear-gradient(#cdeaff 0 45%, #4fae5f 45% 100%);'
    }
  };
})();
