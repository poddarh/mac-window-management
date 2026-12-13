import { run } from "uebersicht";
import styles from "./styles.jsx";
import Separator from "./Separator.jsx";

const kinds = {
  output: { icon: "\uf028", tool: "set_audio_output" }, // Font Awesome volume-up
  input: { icon: "\uf130", tool: "set_audio_input" } // Font Awesome microphone
};

const MAX_NAME_LENGTH = 20;

const rowStyle = {
  display: "grid",
  gridAutoFlow: "column",
  gridGap: "20px",
  whiteSpace: "nowrap"
};

const clickable = { cursor: "pointer" };

// Some Nerd Font icons draw wider than one cell, so give every icon the same wider slot
const iconStyle = { display: "inline-block", width: "1.7em" };

const shorten = name =>
  name.length > MAX_NAME_LENGTH ? name.slice(0, MAX_NAME_LENGTH - 1) + "…" : name;

const shellQuote = text => `'${text.replace(/'/g, "'\\''")}'`;

const withSeparators = items =>
  items.flatMap((item, i) => (i === 0 ? [item] : [<Separator key={`separator-${i}`} />, item]));

const select = (kind, name, dispatch) => {
  dispatch({ type: "AUDIO_PICKER", kind: null });
  run(
    `$HOME/.local/scripts/${kinds[kind].tool} set ${shellQuote(name)}; $HOME/.yabai/lib/refresh_bar.sh status`
  );
};

const render = ({ output, picker, dispatch }) => {
  if (typeof output === "undefined") return null;
  const toggle = kind =>
    dispatch({ type: "AUDIO_PICKER", kind: picker === kind ? null : kind });

  if (picker) {
    const { current, devices } = output[picker];
    const choices = devices.map(name =>
      name === current ? (
        <div key={name} style={{ color: styles.colors.accent, fontWeight: 700 }}>
          [{shorten(name)}]
        </div>
      ) : (
        <div
          key={name}
          style={{ ...clickable, color: styles.colors.fg }}
          onClick={() => select(picker, name, dispatch)}
        >
          {shorten(name)}
        </div>
      )
    );
    return (
      <div style={rowStyle}>
        <div style={{ ...clickable, ...iconStyle }} onClick={() => toggle(picker)}>
          {kinds[picker].icon}
        </div>
        {withSeparators(choices)}
      </div>
    );
  }

  const current = Object.keys(kinds).map(kind => (
    <div key={kind} style={clickable} onClick={() => toggle(kind)}>
      <span style={iconStyle}>{kinds[kind].icon}</span>
      {shorten(output[kind].current)}
    </div>
  ));
  return <div style={rowStyle}>{withSeparators(current)}</div>;
};

export default render;
