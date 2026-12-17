import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { enter, typed } from "../animations";
import { Headline } from "../components/Headline";
import { TerminalCursor } from "../components/TerminalCursor";
import { TerminalWindow } from "../components/TerminalWindow";
import { CLAUDE_CODE_VERSION, COLORS } from "../constants";
import { LITERAL } from "../copy";
import { useCopy } from "../LocaleContext";

const HEADER_START = 2;
const PROMPT_START = 12;
const STATUSLINE_START = 20;
const TYPE_START = 30;

// GitHub-dark tones: the statusline needs more contrast than the Dracula
// palette gives at this size.
const SL = {
	label: "#8b949e",
	value: "#e6edf3",
	accent: "#58a6ff",
	cost: "#3fb950",
	separator: "#565e68",
	warn: "#d29922",
};

// Context bar as statusline-script.mjs draws it: '━' filled, '╌' empty.
const BAR_WIDTH = 56;
const CTX_PCT = 1;
const bar = "━".repeat(Math.floor((CTX_PCT * BAR_WIDTH) / 100)).padEnd(BAR_WIDTH, "╌");

export const LaunchScene: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const copy = useCopy();

	const headerOpacity = enter({ frame, fps, delay: HEADER_START });
	const promptOpacity = enter({ frame, fps, delay: PROMPT_START });
	const statusOpacity = enter({ frame, fps, delay: STATUSLINE_START });

	const sep = <span style={{ color: SL.separator, margin: "0 14px" }}>│</span>;

	return (
		<div style={{ width: "100%", height: "100%", position: "absolute" }}>
			<TerminalWindow title={`claude — ${LITERAL.cwd}`}>
					<div
						style={{
							flex: 1,
							display: "flex",
							flexDirection: "column",
							color: COLORS.white,
							lineHeight: "normal",
						}}
					>
						{/* ── Claude Code header ── */}
						<div
							style={{
								opacity: headerOpacity,
								display: "flex",
								alignItems: "flex-start",
								gap: 20,
								marginBottom: 28,
							}}
						>
							<Img
								src={staticFile("claude-code-icon.png")}
								style={{ width: 80, height: 80, borderRadius: 10, flexShrink: 0, marginTop: 2 }}
							/>
							<div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
								<div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
									<span style={{ fontWeight: 700, fontSize: 38, color: "#ffffff" }}>Claude Code</span>
									<span style={{ color: SL.label, fontSize: 26 }}>v{CLAUDE_CODE_VERSION}</span>
								</div>
								<div style={{ fontSize: 32 }}>
									<span style={{ color: "#ffffff", fontWeight: 700 }}>{LITERAL.model}</span>
									<span style={{ color: SL.label }}>{copy.launch.withEffort}</span>
									<span style={{ color: "#79c0ff", fontWeight: 700 }}>{LITERAL.provider}</span>
								</div>
								<div style={{ color: "#b1bac4", fontSize: 28 }}>{LITERAL.cwd}</div>
							</div>
						</div>

						<div style={{ flex: 1 }} />

						{/* ── Prompt ── */}
						<div style={{ opacity: promptOpacity, flexShrink: 0 }}>
							<div
								style={{
									color: SL.separator,
									fontSize: 20,
									letterSpacing: 1,
									overflow: "hidden",
									whiteSpace: "nowrap",
									marginBottom: 12,
								}}
							>
								{"─".repeat(120)}
							</div>
							<div
								style={{ display: "flex", alignItems: "center", fontSize: 34, marginBottom: 12 }}
							>
								<span style={{ color: "#ffffff", fontWeight: 700, marginRight: 12 }}>›</span>
								<span style={{ color: "#ffffff" }}>{typed(copy.launch.prompt, frame, TYPE_START, 1)}</span>
								<TerminalCursor color="#ffffff" />
							</div>
							<div
								style={{
									color: SL.separator,
									fontSize: 20,
									letterSpacing: 1,
									overflow: "hidden",
									whiteSpace: "nowrap",
									marginBottom: 12,
								}}
							>
								{"─".repeat(120)}
							</div>
						</div>

						{/* ── mclaude statusline (default template) ── */}
						<div style={{ opacity: statusOpacity, flexShrink: 0, paddingBottom: 32 }}>
							<div style={{ fontSize: 28, marginBottom: 6 }}>
								<span style={{ color: "#ffffff", fontWeight: 700 }}>{LITERAL.model}</span>
								{"  "}
								<span style={{ color: "#79c0ff", fontWeight: 700 }}>(master)</span>
							</div>

							<div style={{ fontSize: 24, color: SL.label, marginBottom: 5 }}>
								<span>
									Input:<span style={{ color: SL.value }}>14.2k</span>
								</span>
								{sep}
								<span>
									Output:<span style={{ color: SL.value }}>642</span>
								</span>
								{sep}
								<span>
									Cache:<span style={{ color: SL.value }}>11.9k</span>
								</span>
							</div>

							<div style={{ fontSize: 24, color: SL.label, marginBottom: 5 }}>
								<span>
									{copy.statusline.session}:<span style={{ color: SL.value }}>0m 18s</span>
								</span>
								{sep}
								<span>
									{copy.statusline.api}:<span style={{ color: SL.value }}>0m 5s</span>
								</span>
								{sep}
								<span>
									{copy.statusline.cost}:<span style={{ color: SL.cost }}>$0.00</span>
								</span>
								{sep}
								<span>
									<span style={{ color: SL.cost }}>$0.00</span>/min
								</span>
							</div>

							{/* Context bar — 1M window, barely touched */}
							<div
								style={{
									fontSize: 24,
									color: SL.label,
									marginBottom: 5,
									display: "flex",
									alignItems: "center",
								}}
							>
								<span
									style={{
										color: SL.value,
										letterSpacing: -1,
										flex: 1,
										minWidth: 0,
										overflow: "hidden",
										whiteSpace: "nowrap",
									}}
								>
									{bar}
								</span>
								{sep}
								<span style={{ flexShrink: 0 }}>
									<span style={{ color: SL.value }}>14.2k</span>/{CTX_PCT}%
								</span>
								{sep}
								<span style={{ flexShrink: 0, whiteSpace: "nowrap" }}>
									<span style={{ color: SL.value }}>1.0M</span>/99% {copy.statusline.left}
								</span>
							</div>

							<div style={{ fontSize: 24, marginTop: 6 }}>
								<span style={{ color: SL.warn, fontWeight: 700 }}>››</span>{" "}
								<span style={{ color: SL.warn, fontWeight: 600 }}>bypass permissions on</span>{" "}
								<span style={{ color: SL.label }}>(shift+tab to cycle)</span>
							</div>
						</div>
					</div>
			</TerminalWindow>

			<Headline text={copy.launch.caption} step={5} />
		</div>
	);
};
