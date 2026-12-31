interface TabsProps {
	activeTab: string;
	onTabChange: (tab: string) => void;
}

export function Tabs({ activeTab, onTabChange }: TabsProps) {
	return (
		<div className="tabs" role="tablist">
			{["Preview", "Code", "React"].map((tab) => (
				<button
					key={tab}
					role="tab"
					className="tab"
					aria-selected={activeTab === tab}
					onClick={() => onTabChange(tab)}
				>
					{tab}
				</button>
			))}
		</div>
	);
}
