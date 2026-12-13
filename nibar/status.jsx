



import DateTime from "./lib/DateTime.jsx";
import Battery from "./lib/Battery.jsx";
import Cpu from "./lib/Cpu.jsx";
import SkhdMode from "./lib/SkhdMode.jsx";
import FullScreenIndicator from "./lib/FullScreenIndicator.jsx";
import Wifi from "./lib/Wifi.jsx";
import Mic from "./lib/Mic.jsx";
import Audio from "./lib/Audio.jsx";
import Separator from "./lib/Separator.jsx";
import Error from "./lib/Error.jsx";
import parse from "./lib/parse.jsx";
import styles, { typographyStyle } from "./lib/styles.jsx";

const style = {
  display: "grid",
  padding: "0 12px",
  gridAutoFlow: "column",
  gridGap: "20px",
  position: "fixed",
  overflow: "hidden",
  right: "0px",
  bottom: "0px",
  color: styles.colors.dim,
  ...typographyStyle
};

export const refreshFrequency = 5000;

export const command = "./nibar/scripts/status.sh";

// Close a forgotten audio picker so the other status items come back
const AUDIO_PICKER_TIMEOUT = 15000;

export const initialState = { output: "", audioPicker: null };

export const updateState = (event, state) => {
  switch (event.type) {
    case "UB/COMMAND_RAN": {
      const pickerOpen =
        state.audioPicker && Date.now() - state.audioPickerOpenedAt < AUDIO_PICKER_TIMEOUT;
      return {
        ...state,
        output: event.output,
        error: event.error,
        audioPicker: pickerOpen ? state.audioPicker : null
      };
    }
    case "AUDIO_PICKER":
      return { ...state, audioPicker: event.kind, audioPickerOpenedAt: Date.now() };
    default:
      return state;
  }
};

export const render = ({ output, audioPicker }, dispatch) => {
  const data = parse(output);
  if (typeof data === "undefined") {
    return (
      <div style={style}>
        <Error msg="Error: unknown script output" side="right" />
      </div>
    );
  }
  const audio = <Audio output={data.audio} picker={audioPicker} dispatch={dispatch} />;
  if (audioPicker) {
    // The device list needs the room, so it replaces the other items while open
    return <div style={style}>{audio}</div>;
  }
  return (
    <div style={style}>
      {audio}
      <Separator />
      <SkhdMode output={data.skhd_mode} />
      <FullScreenIndicator output={data.yabai_active_window} />
      <Cpu output={data.cpu} />
      <Wifi output={data.wifi} />
      <Battery output={data.battery} />
      <DateTime output={data.datetime} />
      <Mic output={data.mic} />
    </div>
  );
};

export default null;
