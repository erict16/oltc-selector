/**
 * The /plugin/ background swells (.plugin-swell in ./plugin.ts), drawn as
 * mask images: one swell per tile with a steep leading face, and a fainter
 * echo behind it. Inlined as data URLs so they need no request or base path.
 */
const svgUrl = (svg: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\s*\n\s*/g, " ")).replace(/[()']/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}")`;

export const SWELL_MASK = svgUrl(String.raw`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600" preserveAspectRatio="none" fill="none" stroke="white">
  <defs>
    <filter id="soft" x="-20%" y="-70%" width="140%" height="240%">
      <feGaussianBlur stdDeviation="26"/>
    </filter>
    <!-- One swell per tile: a steep leading face (it travels left), a long gentle back. -->
    <path id="swell" d="M-1200 470 C-1050 470 -950 130 -780 130 C-550 130 -300 470 0 470 C150 470 250 130 420 130 C650 130 900 470 1200 470 C1350 470 1450 130 1620 130 C1850 130 2100 470 2400 470"/>
  </defs>
  <g filter="url(#soft)">
    <use href="#swell" stroke-width="220" opacity=".26"/>
    <use href="#swell" stroke-width="84"/>
    <use href="#swell" transform="translate(-120 34)" stroke-width="70" opacity=".5"/>
  </g>
</svg>`);

export const SWELL_ECHO_MASK = svgUrl(String.raw`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600" preserveAspectRatio="none" fill="none" stroke="white">
  <defs>
    <filter id="soft" x="-20%" y="-70%" width="140%" height="240%">
      <feGaussianBlur stdDeviation="30"/>
    </filter>
    <!-- A lower, smoother swell behind the main one, for depth. -->
    <path id="echo" d="M-1200 420 C-900 420 -900 220 -600 220 S-300 420 0 420 C300 420 300 220 600 220 S900 420 1200 420 C1500 420 1500 220 1800 220 S2100 420 2400 420"/>
  </defs>
  <use href="#echo" filter="url(#soft)" stroke-width="120" opacity=".45"/>
</svg>`);
