import { Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { enter } from "../animations";
import { COLORS } from "../constants";
import { LITERAL } from "../copy";
import { useCopy } from "../LocaleContext";
import { sans } from "../fonts";

/**
 * Sponsor credit for the final frames. The official signature (symbol +
 * wordmark) in the Flatt brand blue — the same file the README header uses.
 */
export const SponsorBadge: React.FC<{ delay?: number }> = ({ delay = 0 }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const copy = useCopy();

	const progress = enter({ frame, fps, delay });

	if (progress <= 0.001) return null;

	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				gap: 14,
				opacity: progress,
				transform: `translateY(${interpolate(progress, [0, 1], [18, 0])}px)`,
			}}
		>
			<div
				style={{
					fontFamily: sans,
					fontSize: 22,
					fontWeight: 600,
					letterSpacing: 6,
					color: COLORS.gray,
				}}
			>
				{copy.outro.sponsoredBy}
			</div>
			<div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
				{/* Soft blue halo so the dark-blue mark lifts off the background. */}
				<div
					style={{
						position: "absolute",
						inset: -30,
						borderRadius: "50%",
						background: `radial-gradient(ellipse, ${COLORS.sponsor} 0%, transparent 70%)`,
						opacity: 0.4,
						filter: "blur(30px)",
					}}
				/>
				<Img
					src={staticFile("flatt.svg")}
					alt={LITERAL.sponsorName}
					style={{ height: 124, width: "auto", position: "relative" }}
				/>
			</div>
		</div>
	);
};
