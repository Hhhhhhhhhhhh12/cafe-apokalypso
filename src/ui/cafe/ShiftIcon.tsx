const art = {
  menu: <g transform="rotate(-10 16 16)">
    <path fill="#812625" stroke="#432120" d="M5 3h21v26H5z"/>
    <path fill="#ffe1a3" d="M7 25h18v3H7zM8 5h1v18H8zM12 12h9v6h-2v2h-5v-2h-2zM21 13h3v4h-3zM11 21h12v1H11zM15 7h1v4h-1zm3 1h1v3h-1z"/>
  </g>,
  stock: <g stroke="#45211b">
    <path fill="#a1572c" d="M2 14l17-5 11 4v13l-18 4-10-5z"/>
    <path fill="#ffdb8d" d="M5 15l2-12 10 2-1 13z"/>
    <path fill="#437052" d="M9 13Q7 7 15 7q0 6-6 6"/>
    <path fill="#884125" d="M15 17l4-7 3 1 2-3 5 5z"/>
    <path fill="#da8341" d="M2 14l10 4 18-5v5l-18 5-10-4zm0 7 10 4 18-5v5l-18 5-10-5z"/>
    <path stroke="#ffce73" d="M3 15l9 4 17-5M12 20v9"/>
  </g>,
  team: <g>
    {["#b75f38", "#ffd099", "#82432e"].map((tone,i) =>
      <g key={tone} transform={`translate(${i*10} ${i===1?2:6})`}>
        <path fill={tone} d="M1 4h8v9H6v4H4v-4H2z"/>
        <path fill="#45201b" d="M0 10V3h2V1h6v2h2v6H8V6L4 4 2 7v3zM4 8h1v1H4zm3 0h1v1H7z"/>
        <path fill={["#d67638","#ffedbc","#478489"][i]} d="M0 23v-6l3-3 2 2 2-2 3 3v6z"/>
      </g>)}
  </g>,
  coffee: <g fill="#a7542b" stroke="#ffce75">
    <ellipse cx="11" cy="12" rx="7" ry="10" transform="rotate(32 11 12)"/>
    <ellipse cx="21" cy="21" rx="9" ry="6" transform="rotate(-32 21 21)"/>
    <path fill="none" stroke="#481b12" strokeWidth="2" d="M16 4C8 8 14 15 5 20M14 26c2-7 12-4 14-10"/>
  </g>,
  milk: <g stroke="#512e20"><path fill="#fff3cd" d="M11 5h10v6l3 5v13H8V16l3-5z"/>
    <path fill="#d84829" d="M10 2h12v5H10z"/><path fill="#89b8c2" stroke="none" d="M9 17h14v8H9z"/></g>,
  pastries: <path fill="#e39332" stroke="#703115" strokeWidth="2" d="M3 25Q0 6 16 7q15 0 13 18l-9-6h-8zM9 9l4 10m10-10-4 10"/>,
  cup: <g stroke="#582719" strokeWidth="1.5">
    <ellipse cx="15" cy="24" rx="14" ry="4" fill="#edb96e"/>
    <path fill="#fff3ce" d="M23 11h6q3 8-7 8zM4 10h21q0 14-10 14T4 10"/>
    <ellipse cx="14.5" cy="10" rx="10.5" ry="5" fill="#bc612a" stroke="#fff4dd" strokeWidth="2"/>
    <path fill="#fff2cd" stroke="none" d="M14 13Q5 7 14 9q9-2 0 4"/>
  </g>,
  timer: <g fill="#ffe4a8"><path d="M6 4h20v4l-8 8 8 8v4H6v-4l8-8-8-8z"/>
    <path fill="#c77728" d="M10 9h12l-6 6zm6 10 7 6H9zM4 2h24v3H4zm0 25h24v3H4z"/></g>
};

export function ShiftIcon({ name }: { name: keyof typeof art }) {
  return <svg className="shift-icon" viewBox="0 0 32 32" aria-hidden="true" shapeRendering="crispEdges">{art[name]}</svg>;
}
