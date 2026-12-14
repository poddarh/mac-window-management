#!/usr/bin/osascript -l JavaScript
// Background helper (LaunchAgent) that pops up a native menu of audio devices
// just above the bar and makes the picked one the default. It stays running so
// the menu opens instantly; starting osascript and Cocoa per click took ~300ms.
// A menu is used because Übersicht widgets are drawn below app windows, so a
// list rendered by the widget itself would be hidden behind them.
//
// The bar requests a menu by writing one line to FIFO:
//   output|input {"current": "...", "devices": ["...", ...]}
// The device list comes from the bar's status.sh; listing devices here is slow.
// Arrow keys + Enter pick a device, Esc closes the menu.
ObjC.import("Cocoa");

const FIFO = "/tmp/nibar-audio-menu.fifo";
const BAR_HEIGHT = 26; // matches nibar/bar.jsx
const TITLES = { output: "Sound Output", input: "Sound Input" };

const shell = Application.currentApplication();
shell.includeStandardAdditions = true;
const quote = text => `'${text.replace(/'/g, "'\\''")}'`;
const app = $.NSApplication.sharedApplication;

let menuDevices = [];
let picked = null;

function showMenu(kind, current, devices) {
  menuDevices = devices;
  picked = null;

  const menu = $.NSMenu.alloc.init;
  menu.addItem($.NSMenuItem.sectionHeaderWithTitle(TITLES[kind]));
  devices.forEach((name, i) => {
    const item = $.NSMenuItem.alloc.initWithTitleActionKeyEquivalent(name, "pick:", "");
    item.target = helper;
    item.tag = i;
    item.state = name === current ? $.NSControlStateValueOn : $.NSControlStateValueOff;
    menu.addItem(item);
  });

  // Open upward from the top of the bar on the screen under the pointer
  const mouse = $.NSEvent.mouseLocation;
  const screens = ObjC.unwrap($.NSScreen.screens);
  const screen =
    screens.find(s => $.NSMouseInRect(mouse, s.frame, false)) || $.NSScreen.mainScreen;
  const top = screen.frame.origin.y + BAR_HEIGHT + menu.size.height;

  // Without focus the menu would ignore the keyboard. This process outlives the
  // menu, so hand focus back afterwards unless the user moved it elsewhere.
  const previous = $.NSWorkspace.sharedWorkspace.frontmostApplication;
  app.activateIgnoringOtherApps(true);
  menu.popUpMenuPositioningItemAtLocationInView($(), $.NSMakePoint(mouse.x, top), $());
  if (app.active) previous.activateWithOptions(0);

  if (picked) {
    shell.doShellScript(
      `($HOME/.local/scripts/set_audio_${kind} set ${quote(picked)}; ` +
        `$HOME/.yabai/lib/refresh_bar.sh status) >/dev/null 2>&1 &`
    );
  }
}

ObjC.registerSubclass({
  name: "AudioMenuHelper",
  methods: {
    "pick:": {
      types: ["void", ["id"]],
      implementation: item => {
        picked = menuDevices[item.tag];
      }
    },
    "request:": {
      types: ["void", ["id"]],
      implementation: notification => {
        const fifo = notification.object;
        const data = fifo.availableData;
        fifo.waitForDataInBackgroundAndNotify;
        // Only the newest request matters if several queued up
        const line = $.NSString.alloc
          .initWithDataEncoding(data, $.NSUTF8StringEncoding)
          .js.split("\n")
          .filter(l => l.length > 0)
          .pop();
        if (!line) return;
        const split = line.indexOf(" ");
        const { current, devices } = JSON.parse(line.slice(split + 1));
        showMenu(line.slice(0, split), current, devices);
      }
    }
  }
});
const helper = $.AudioMenuHelper.alloc.init;

function run() {
  shell.doShellScript(`[ -p ${FIFO} ] || { rm -f ${FIFO}; mkfifo ${FIFO}; }`);
  // Opened read-write so the read end never sees EOF when a writer closes
  const fifo = $.NSFileHandle.fileHandleForUpdatingAtPath(FIFO);
  $.NSNotificationCenter.defaultCenter.addObserverSelectorNameObject(
    helper,
    "request:",
    $.NSFileHandleDataAvailableNotification,
    fifo
  );
  fifo.waitForDataInBackgroundAndNotify;

  app.setActivationPolicy($.NSApplicationActivationPolicyAccessory);
  app.run;
}
