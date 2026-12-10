import { dirname } from "node:path";
import React, { useEffect, useMemo, useState } from "react";
import { getInstallationPath, loadConfig } from "../../config.ts";
import { useTranslation } from "../../i18n/context.tsx";
import type { Installation } from "../../schema.ts";
import { DEFAULT_INSTALLATION_ID } from "../../schema.ts";
import { getClaudeSettingsPath } from "../../statusline.ts";
import type { GroupedSelectItem } from "../common/GroupedSelect.tsx";
import { GroupedSelect } from "../common/GroupedSelect.tsx";
import { StatusMessage } from "../common/StatusMessage.tsx";
import { AppShell } from "../layout/AppShell.tsx";
import type { SidebarItem } from "../layout/Sidebar.tsx";
import { Sidebar } from "../layout/Sidebar.tsx";
import type { FlowMessage } from "../types.ts";

export type ManageInstallationsResult =
	| { type: "select-installation"; installationId: string; installationName: string }
	| { type: "add-installation" }
	| { type: "back" };

interface ManageInstallationsPageProps {
	onSelect: (result: ManageInstallationsResult) => void;
	onEscape: () => void;
	lastMessage?: FlowMessage | null;
}

export function ManageInstallationsPage({
	onSelect,
	onEscape,
	lastMessage,
}: ManageInstallationsPageProps) {
	const { t } = useTranslation();
	const [installations, setInstallations] = useState<Installation[]>([]);
	const [highlightedValue, setHighlightedValue] = useState<string | null>(null);

	useEffect(() => {
		loadConfig().then((config) => {
			setInstallations(config.installations);
		});
	}, []);

	const groups = useMemo(() => {
		// The default ~/.claude entry is always listed (status line install only).
		const installationItems: GroupedSelectItem[] = [
			{
				label: t("installations.defaultName"),
				value: `installation:${DEFAULT_INSTALLATION_ID}`,
				icon: "🏠",
			},
			...installations.map((inst) => ({
				label: inst.name,
				value: `installation:${inst.id}`,
				icon: "📁",
			})),
		];

		const installationGroup = { label: t("installations.title"), items: installationItems };

		const actionsGroup = {
			label: t("mainMenu.options"),
			items: [
				{ label: t("installations.addInstallation"), value: "add-installation", icon: "➕" },
				{ label: t("installations.back"), value: "back", icon: "↩" },
			],
		};

		return [installationGroup, actionsGroup];
	}, [installations, t]);

	const handleSelect = (item: GroupedSelectItem) => {
		if (item.value.startsWith("installation:")) {
			const installationId = item.value.replace("installation:", "");
			const installation = installations.find((i) => i.id === installationId);
			onSelect({
				type: "select-installation",
				installationId,
				installationName:
					installationId === DEFAULT_INSTALLATION_ID
						? t("installations.defaultName")
						: (installation?.name ?? ""),
			});
		} else if (item.value === "add-installation") {
			onSelect({ type: "add-installation" });
		} else if (item.value === "back") {
			onSelect({ type: "back" });
		}
	};

	const handleHighlight = (item: GroupedSelectItem) => {
		setHighlightedValue(item.value);
	};

	const sidebarContent = useMemo(() => {
		if (!highlightedValue) return null;

		if (highlightedValue.startsWith("installation:")) {
			const installationId = highlightedValue.replace("installation:", "");
			if (installationId === DEFAULT_INSTALLATION_ID) {
				const items: SidebarItem[] = [
					{ label: t("sidebar.name"), value: t("installations.defaultName") },
					{ label: t("sidebar.installationPath"), value: dirname(getClaudeSettingsPath()) },
				];
				return <Sidebar title={t("sidebar.installationInfo")} items={items} />;
			}
			const installation = installations.find((i) => i.id === installationId);
			if (!installation) return null;
			const items: SidebarItem[] = [
				{ label: t("sidebar.name"), value: installation.name },
				{ label: t("sidebar.installationPath"), value: getInstallationPath(installation.dirName) },
			];
			return <Sidebar title={t("sidebar.installationInfo")} items={items} />;
		}

		let description = "";
		if (highlightedValue === "add-installation") description = t("sidebar.manageInstallationsDesc");
		else if (highlightedValue === "back") description = t("footer.back");

		if (description) {
			return <Sidebar items={[{ label: "", value: description }]} />;
		}

		return null;
	}, [highlightedValue, installations, t]);

	const footerItems = [
		{ key: "↑↓", label: t("footer.navigate") },
		{ key: "⏎", label: t("footer.select") },
		{ key: "esc", label: t("footer.back") },
	];

	return (
		<AppShell sidebar={sidebarContent} footerItems={footerItems}>
			{lastMessage && (
				<StatusMessage variant={lastMessage.variant}>{lastMessage.text}</StatusMessage>
			)}
			<GroupedSelect
				groups={groups}
				onSelect={handleSelect}
				onHighlight={handleHighlight}
				onEscape={onEscape}
			/>
		</AppShell>
	);
}
