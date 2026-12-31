import L from 'leaflet';


export const windTurbineIcon = (color: string) =>
  L.divIcon({
    className: 'wind-turbine-marker',
    html: `
      <svg width="44" height="64" viewBox="0 0 44 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <filter id="marker-shadow" x="-50%" y="-30%" width="200%" height="180%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#1f3040" flood-opacity=".22"/>
          </filter>
        </defs>
        <ellipse cx="22" cy="60" rx="8" ry="2.2" fill="#1f3040" fill-opacity=".14"/>
        <g filter="url(#marker-shadow)">
          <path d="M19.8 27.8h4.4L26 57.5c.1 1.2-.8 2.2-2 2.2h-4c-1.2 0-2.1-1-2-2.2l1.8-29.7Z"
                fill="#f8fafb" stroke="${color}" stroke-width="2"/>
          <circle cx="22" cy="24" r="4.2" fill="#f8fafb" stroke="${color}" stroke-width="2"/>
          <g fill="${color}" stroke="#f8fafb" stroke-width=".8">
            <path d="M22.8 21.2c.4-7.1 3.2-12.4 7.6-15.7 2.1-1.6 3.8-.4 2.8 1.9-2.1 4.8-5.2 9.1-9.3 12.8l-1.1 1Z"/>
            <path d="M19.8 24.1c-6.7 2.4-12.8 2.2-17.6-.7-2.4-1.4-1.9-3.6.7-3.6 5.3-.1 10.7 1.1 16.2 3.4l.7.9Z"/>
            <path d="M22.9 26.1c6.3 3.5 10.3 8 11.9 13.2.8 2.6-1.2 3.7-3.1 2-4-3.4-7.1-7.6-9.5-12.6l.7-2.6Z"/>
          </g>
          <circle cx="22" cy="24" r="2.6" fill="${color}" stroke="#fff" stroke-width="1"/>
        </g>
      </svg>
    `,
    iconSize: [44, 64],
    iconAnchor: [22, 60],
    popupAnchor: [0, -42],
  });



export const mastIcon = (color: string) =>
  L.divIcon({
    className: "mast-marker",
    html: `
      <svg width="38" height="62" viewBox="0 0 38 62" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <filter id="mast-shadow" x="-50%" y="-30%" width="200%" height="180%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#1f3040" flood-opacity=".22"/>
          </filter>
        </defs>
        <ellipse cx="19" cy="59" rx="7" ry="2" fill="#1f3040" fill-opacity=".14"/>
        <g filter="url(#mast-shadow)">
          <path d="M16.5 20.5h5L24 57.5c.1 1.1-.8 2-1.9 2h-6.2c-1.1 0-2-.9-1.9-2l2.5-37Z"
                fill="#f8fafb" stroke="${color}" stroke-width="2"/>
          <path d="M19 8v15M13 13l6-5 6 5M14.5 18.5h9"
                fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="19" cy="8" r="3.5" fill="${color}" stroke="#fff" stroke-width="1.5"/>
          <path d="M11.5 29.5h15M10.5 38h17M12 47h14"
                fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" opacity=".78"/>
        </g>
      </svg>
    `,
    iconSize: [38, 62],
    iconAnchor: [19, 59],
    popupAnchor: [0, -40],
  });