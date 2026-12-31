import { Download } from "lucide-react";
import { Icon } from "../../types/icons";

interface PreviewTabProps {
	icon: Icon;
	onDownload: () => void;
}

export function PreviewTab({ icon, onDownload }: PreviewTabProps) {
	return (
		<div className="preview">
			<span className="chip">
				<img src={icon.path} alt="" />
			</span>

			<button onClick={onDownload} className="button">
				<Download size={18} aria-hidden="true" />
				Download SVG
			</button>
		</div>
	);
}
