import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { enter, pop } from "../animations";
import { COLORS, TERMINAL } from "../constants";
import { sans } from "../fonts";

/**
 * Scene title above the terminal window. Words rise in one after another and
 * the span wrapped in `*asterisks*` gets the brand gradient. It stays up for
 * the whole scene: the cut to the next scene is what takes it away.
 */
export const Headline: React.FC<{ text: string; step: number; delay?: number }> = ({
	text,
	step,
	delay = 2,
}) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();

	const chip = pop({ frame, fps, delay });

	// "Pick a *provider*" -> [{word:"Pick"}, {word:"a"}, {word:"provider", accent}]
	const words = text
		.split("*")
		.flatMap((part, i) =>
			part
				.split(" ")
				.filter(Boolean)
				.map((word) => ({ word, accent: i % 2 === 1 })),
		);

	return (
		<div
			style={{
				position: "absolute",
				top: 0,
				left: 0,
				right: 0,
				height: TERMINAL.top,
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				gap: 24,
				fontFamily: sans,
				zIndex: 2,
			}}
		>
			<div
				style={{
					transform: `scale(${chip})`,
					width: 58,
					height: 58,
					borderRadius: 16,
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					fontSize: 28,
					fontWeight: 700,
					color: COLORS.background,
					background: `linear-gradient(135deg, ${COLORS.magenta} 0%, ${COLORS.cyan} 100%)`,
					boxShadow: "0 8px 30px rgba(139, 233, 253, 0.35)",
				}}
			>
				{step}
			</div>
			<div style={{ display: "flex", gap: 16, fontSize: 56, fontWeight: 700, letterSpacing: -1 }}>
				{words.map(({ word, accent }, i) => {
					const p = enter({ frame, fps, delay: delay + 2 + i * 3 });
					return (
						<span
							key={`${word}-${i}`}
							style={{
								display: "inline-block",
								opacity: p,
								transform: `translateY(${interpolate(p, [0, 1], [28, 0])}px)`,
								filter: `blur(${interpolate(p, [0, 1], [8, 0])}px)`,
								...(accent
									? {
											background: `linear-gradient(100deg, ${COLORS.magenta} 0%, #c79bf5 45%, ${COLORS.cyan} 100%)`,
											WebkitBackgroundClip: "text",
											backgroundClip: "text",
											color: "transparent",
										}
									: { color: COLORS.white }),
							}}
						>
							{word}
						</span>
					);
				})}
			</div>
		</div>
	);
};
