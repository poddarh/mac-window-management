import { run } from "uebersicht";
import parse from "./lib/parse.jsx";
import styles, { typographyStyle } from "./lib/styles.jsx";

const style = {
  position: "fixed",
  bottom: "0px",
  left: "50%",
  transform: "translateX(-50%)",
  // Long device names push the status items past the middle of the bar, so stay in front of them
  zIndex: 10,
  overflow: "hidden",
  whiteSpace: "nowrap",
  ...typographyStyle
};

const badgeStyle = {
  backgroundColor: styles.colors.red,
  color: "black",
  paddingLeft: 20,
  paddingRight: 20,
  fontWeight: "bold",
  cursor: "pointer"
};

const LOCK_ICON = "\uf023"; // Font Awesome lock

export const refreshFrequency = 2000;

export const command = "./nibar/scripts/secure-input.sh";

const shellQuote = text => `'${text.replace(/'/g, "'\\''")}'`;

const focusHolder = ({ pid, path }) =>
  run(`./nibar/scripts/focus-secure-input.sh ${pid} ${shellQuote(path || "")}`);

export const render = ({ output }) => {
  const data = parse(output);
  if (typeof data === "undefined" || typeof data.pid === "undefined") return null;
  return (
    <div style={style}>
      <div style={badgeStyle} onClick={() => focusHolder(data)}>
        {LOCK_ICON} Secure input: {data.name} ({data.pid})
      </div>
    </div>
  );
};
