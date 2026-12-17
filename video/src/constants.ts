export const COLORS = {
	background: "#0e1018",
	terminalBg: "#0d1117",
	magenta: "#ff79c6",
	cyan: "#8be9fd",
	green: "#50fa7b",
	yellow: "#f1fa8c",
	white: "#f8f8f2",
	gray: "#6272a4",
	red: "#ff5555",
	blue: "#6272a7",
	titleBar: "#282a36",
	dimGray: "#44475a",
	deepBlue: "#1d4f9c",
	// Flatt brand blue, same hex as assets/sponsors/*.svg and the README CTA badge
	sponsor: "#315CDE",
};

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

// Bump on every release — these are the versions the video shows on screen.
export const MCLAUDE_VERSION = "2.7.0";
export const CLAUDE_CODE_VERSION = "2.1.72";

// Brisk but readable: the whole cut is ~18s so it plays out before a README
// visitor scrolls past. sum(SCENE_DURATIONS) - 6 * TRANSITION_FRAMES.
export const SCENE_DURATIONS = {
	intro: 96,
	terminalOpen: 64,
	mainMenu: 84,
	modelSelect: 80,
	flags: 64,
	launch: 90,
	outro: 130,
};

export const TRANSITION_FRAMES = 12;

export const TOTAL_DURATION =
	Object.values(SCENE_DURATIONS).reduce((a, b) => a + b, 0) - 6 * TRANSITION_FRAMES; // 6 transitions between 7 scenes

export const TERMINAL = {
	width: 1640,
	height: 840,
	/** Space above the window for the scene headline. */
	top: 168,
	borderRadius: 16,
	titleBarHeight: 48,
	padding: 32,
	fontSize: 26,
	lineHeight: 38,
};

// One row height across GroupedMenu, ChecklistMenu and the model list, so the
// sliding HighlightBar can be positioned from a flat row index.
export const ROW_HEIGHT = 40;
export const ROW_GAP = 4;
