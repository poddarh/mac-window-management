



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

export const render = ({ output }) => {
  const data = parse(output);
  if (typeof data === "undefined") {
    return (
      <div style={style}>
        <Error msg="Error: unknown script output" side="right" />
      </div>
    );
  }
  return (
    <div style={style}>
      <Audio output={data.audio} />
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
