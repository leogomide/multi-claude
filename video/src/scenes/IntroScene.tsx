import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { enter, pop } from "../animations";
import { Logo } from "../components/Logo";
import { SceneBackground } from "../components/SceneBackground";
import { COLORS } from "../constants";
import { LITERAL } from "../copy";
import { sans } from "../fonts";
import { useCopy } from "../LocaleContext";

const LINE1_FRAME = 6;
const CYCLE_START = 14;
const CYCLE_FRAMES = 4;
const SETTLE_FRAME = CYCLE_START + LITERAL.introProviders.length * CYCLE_FRAMES; // 50
const FOOTNOTE_FRAME = SETTLE_FRAME + 8;

const gradientText = {
	background: `linear-gradient(100deg, ${COLORS.magenta} 0%, #c79bf5 45%, ${COLORS.cyan} 100%)`,
	WebkitBackgroundClip: "text",
	backgroundClip: "text",
	color: "transparent",
} as const;

export const IntroScene: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const copy = useCopy();

	const line1 = enter({ frame, fps, delay: LINE1_FRAME });
	const settled = frame >= SETTLE_FRAME;
	const settle = pop({ frame, fps, delay: SETTLE_FRAME });
	const footnote = enter({ frame, fps, delay: FOOTNOTE_FRAME });

	// Provider names flick past in the slot, each sliding up from below.
	const cycleIndex = Math.floor((frame - CYCLE_START) / CYCLE_FRAMES);
	const cycleT = ((frame - CYCLE_START) % CYCLE_FRAMES) / CYCLE_FRAMES;
	const cycling = frame >= CYCLE_START && !settled;
	const word = cycling ? LITERAL.introProviders[cycleIndex] : copy.intro.line2;

	const slotY = cycling ? interpolate(cycleT, [0, 0.5], [36, 0], { extrapolateRight: "clamp" }) : 0;
	const slotOpacity = cycling
		? interpolate(cycleT, [0, 0.5], [0.2, 0.75], { extrapolateRight: "clamp" })
		: frame < CYCLE_START
			? 0
			: 1;

	return (
		<AbsoluteFill>
			<SceneBackground />
			<AbsoluteFill
				style={{
					display: "flex",
					justifyContent: "center",
					alignItems: "center",
					flexDirection: "column",
					gap: 18,
					zIndex: 1,
					fontFamily: sans,
				}}
			>
				<Logo variant="hero" size={120} />

				<div
					style={{
						marginTop: 26,
						fontSize: 108,
						fontWeight: 700,
						letterSpacing: -3,
						lineHeight: 1.05,
						color: COLORS.white,
						opacity: line1,
						transform: `translateY(${interpolate(line1, [0, 1], [30, 0])}px)`,
						filter: `blur(${interpolate(line1, [0, 1], [10, 0])}px)`,
					}}
				>
					{copy.intro.line1}
				</div>

				{/* The slot: provider names, then the line that sums them up. */}
				<div
					style={{
						height: 124,
						overflow: "hidden",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
					}}
				>
					<div
						style={{
							fontSize: 108,
							fontWeight: 700,
							letterSpacing: -3,
							lineHeight: 1.05,
							opacity: slotOpacity,
							transform: settled
								? `scale(${interpolate(settle, [0, 1], [0.85, 1])})`
								: `translateY(${slotY}px)`,
							...(settled ? gradientText : { color: COLORS.white }),
						}}
					>
						{word}
					</div>
				</div>

				<div
					style={{
						marginTop: 18,
						opacity: footnote,
						transform: `translateY(${interpolate(footnote, [0, 1], [12, 0])}px)`,
						fontSize: 32,
						color: COLORS.gray,
						letterSpacing: 0.5,
					}}
				>
					{copy.intro.footnote}
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
