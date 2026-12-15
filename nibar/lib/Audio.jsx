import { run } from "uebersicht";
import Separator from "./Separator.jsx";

// Nerd Font icons all report one cell of width but draw wider or narrower, so
// each icon gets a slot sized to leave the same visible gap (~12px) before the name.
const kinds = {
  output: { icon: "\uf028", iconWidth: "1.7em" }, // Font Awesome volume-up
  input: { icon: "\uf130", iconWidth: "1.25em" } // Font Awesome microphone
};

const MAX_NAME_LENGTH = 20;

const rowStyle = {
  display: "grid",
  gridAutoFlow: "column",
  gridGap: "20px",
  whiteSpace: "nowrap"
};

const clickable = { cursor: "pointer" };

const iconStyle = kind => ({ display: "inline-block", width: kinds[kind].iconWidth });

const shorten = name =>
  name.length > MAX_NAME_LENGTH ? name.slice(0, MAX_NAME_LENGTH - 1) + "…" : name;

const shellQuote = text => `'${text.replace(/'/g, "'\\''")}'`;

// Read by the nibar/scripts/audio-menu.jxa helper, which shows the device menu
const MENU_FIFO = "/tmp/nibar-audio-menu.fifo";

// Opened read-write (1<>) so the write can't block when the helper isn't running
const openMenu = (kind, devices) =>
  run(
    `[ -p ${MENU_FIFO} ] && printf '%s\\n' ${shellQuote(`${kind} ${JSON.stringify(devices)}`)} 1<> ${MENU_FIFO}`
  );

const render = ({ output }) => {
  if (typeof output === "undefined") return null;
  const items = Object.keys(kinds).map(kind => (
    <div key={kind} style={clickable} onClick={() => openMenu(kind, output[kind])}>
      <span style={iconStyle(kind)}>{kinds[kind].icon}</span>
      {shorten(output[kind].current)}
    </div>
  ));
  return (
    <div style={rowStyle}>
      {items[0]}
      <Separator />
      {items[1]}
    </div>
  );
};

export default render;
