import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { pop } from "../animations";
import { COLORS, TERMINAL } from "../constants";
import { LITERAL } from "../copy";
import { mono } from "../fonts";
import { SceneBackground } from "./SceneBackground";

export const TerminalWindow: React.FC<{
	children: React.ReactNode;
	showTitleBar?: boolean;
	/** Tilt-and-settle entrance. Only the first scene the window appears in. */
	entry?: boolean;
	/** Text centred in the title bar. */
	title?: string;
}> = ({ children, showTitleBar = true, entry = false, title = LITERAL.command }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();

	const progress = entry ? pop({ frame, fps }) : 1;
	const scale = entry ? interpolate(progress, [0, 1], [0.88, 1]) : 1;
	const tilt = entry ? interpolate(progress, [0, 1], [7, 0]) : 0;
	// Slow camera push across every scene so the frame is never fully static.
	const push = 1 + frame * 0.0005;

	return (
		<AbsoluteFill
			style={{
				display: "flex",
				justifyContent: "flex-start",
				alignItems: "center",
				paddingTop: TERMINAL.top,
				fontFamily: mono,
				perspective: 2400,
			}}
		>
			<SceneBackground />
			<div
				style={{
					width: TERMINAL.width,
					height: TERMINAL.height,
					backgroundColor: COLORS.terminalBg,
					borderRadius: TERMINAL.borderRadius,
					boxShadow: `0 40px 120px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(139, 233, 253, 0.22), 0 0 140px rgba(139, 233, 253, 0.12), 0 0 220px rgba(255, 121, 198, 0.08)`,
					display: "flex",
					flexDirection: "column",
					overflow: "hidden",
					transform: `scale(${scale * push}) rotateX(${tilt}deg)`,
					transformOrigin: "50% 40%",
					position: "relative",
					zIndex: 1,
				}}
			>
				{showTitleBar && (
					<div
						style={{
							height: TERMINAL.titleBarHeight,
							background: `linear-gradient(180deg, #30323f 0%, ${COLORS.titleBar} 100%)`,
							display: "flex",
							alignItems: "center",
							paddingLeft: 20,
							gap: 8,
							flexShrink: 0,
							borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
						}}
					>
						<div
							style={{
								width: 16,
								height: 16,
								borderRadius: "50%",
								backgroundColor: COLORS.red,
							}}
						/>
						<div
							style={{
								width: 16,
								height: 16,
								borderRadius: "50%",
								backgroundColor: COLORS.yellow,
							}}
						/>
						<div
							style={{
								width: 16,
								height: 16,
								borderRadius: "50%",
								backgroundColor: COLORS.green,
							}}
						/>
						<div
							style={{
								flex: 1,
								textAlign: "center",
								color: COLORS.gray,
								fontSize: 18,
								marginRight: 60,
							}}
						>
							{title}
						</div>
					</div>
				)}
				<div
					style={{
						flex: 1,
						padding: TERMINAL.padding,
						display: "flex",
						flexDirection: "column",
						fontSize: TERMINAL.fontSize,
						lineHeight: `${TERMINAL.lineHeight}px`,
						color: COLORS.white,
						overflow: "hidden",
					}}
				>
					{children}
				</div>
			</div>
		</AbsoluteFill>
	);
};
