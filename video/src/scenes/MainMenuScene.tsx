import { useCurrentFrame, useVideoConfig } from "remotion";
import { enter } from "../animations";
import { Flash } from "../components/Flash";
import { GroupedMenu } from "../components/GroupedMenu";
import { KeyBadge } from "../components/KeyBadge";
import { Sidebar } from "../components/Sidebar";
import { TerminalFooter } from "../components/TerminalFooter";
import { TerminalHeader } from "../components/TerminalHeader";
import { TerminalWindow } from "../components/TerminalWindow";
import { Headline } from "../components/Headline";
import { COLORS } from "../constants";
import { LITERAL } from "../copy";
import { useCopy } from "../LocaleContext";

// Two presses of ↓: default launch -> Flatt -> Z.AI.
const MOVE_1 = 20;
const MOVE_2 = 34;
const SELECT_FRAME = 60;

export const MainMenuScene: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const copy = useCopy();

	const fadeIn = enter({ frame, fps });

	const activeIndex = frame < MOVE_1 ? 0 : frame < MOVE_2 ? 1 : 2;
	const previousIndex = frame < MOVE_2 ? 0 : 1;
	const moveFrame = frame < MOVE_2 ? MOVE_1 : MOVE_2;

	const groups = [
		{
			label: copy.mainMenu.groupStart,
			items: [
				{ icon: "🏠", label: copy.mainMenu.defaultLaunch },
				{ icon: "🚀", label: LITERAL.sponsorName },
				{ icon: "🚀", label: LITERAL.provider },
				{ icon: "🚀", label: "OpenRouter" },
			],
		},
		{
			label: copy.mainMenu.groupOptions,
			items: [
				{ icon: "🔧", label: copy.mainMenu.manageProviders },
				{ icon: "📁", label: copy.mainMenu.manageInstallations },
				{ icon: "⚙️", label: copy.mainMenu.settings },
				{ icon: "🚪", label: copy.mainMenu.exit },
			],
		},
	];

	const sidebarEntries =
		activeIndex === 0
			? [
					{ label: copy.mainMenu.name, value: copy.mainMenu.defaultLaunch },
					{ label: copy.mainMenu.template, value: "Anthropic" },
					{ label: copy.mainMenu.auth, value: "OAuth", color: COLORS.green },
				]
			: activeIndex === 1
				? [
						{ label: copy.mainMenu.name, value: LITERAL.sponsorName },
						{ label: copy.mainMenu.template, value: LITERAL.sponsorName },
						{ label: copy.mainMenu.models, value: copy.mainMenu.modelsFromApi, color: COLORS.cyan },
						{ label: copy.mainMenu.baseUrl, value: LITERAL.sponsorBaseUrl, color: COLORS.gray },
					]
				: [
					{ label: copy.mainMenu.name, value: LITERAL.provider },
					{ label: copy.mainMenu.template, value: LITERAL.provider },
					{ label: copy.mainMenu.models, value: copy.mainMenu.modelsValue, color: COLORS.cyan },
					{ label: copy.mainMenu.baseUrl, value: LITERAL.providerBaseUrl, color: COLORS.gray },
				];

	return (
		<div style={{ width: "100%", height: "100%", position: "absolute", opacity: fadeIn }}>
			<TerminalWindow>
				<TerminalHeader />
				<div
					style={{
						flex: 1,
						display: "flex",
						flexDirection: "row",
						gap: 24,
						overflow: "hidden",
					}}
				>
					<div style={{ flex: 1 }}>
						<GroupedMenu
							groups={groups}
							activeIndex={activeIndex}
							previousIndex={previousIndex}
							moveFrame={moveFrame}
							appearFrame={4}
						/>
					</div>
					<div style={{ width: 400 }}>
						<Sidebar title={copy.mainMenu.providerInfo} entries={sidebarEntries} />
					</div>
				</div>
				<TerminalFooter
					shortcuts={[
						{ key: "↑↓", label: copy.footer.navigate },
						{ key: "⏎", label: copy.footer.select },
						{ key: "esc", label: copy.footer.quit },
					]}
				/>
			</TerminalWindow>

			<KeyBadge label="↓" startFrame={MOVE_1 - 4} />
			<KeyBadge label="↓" startFrame={MOVE_2 - 4} />
			<KeyBadge label="⏎" startFrame={SELECT_FRAME - 4} />
			<Flash startFrame={SELECT_FRAME} rgb="139, 233, 253" />

			<Headline text={copy.mainMenu.caption} step={2} />
		</div>
	);
};
