import React, { useState, useEffect } from "react";
import { Icon } from "../../types/icons";
import { IconCredit } from "./IconCredit";
import { Tabs } from "./Tabs";
import { PreviewTab } from "./PreviewTab";
import { CodeTab } from "./CodeTab";
import { ReactTab } from "./ReactTab";
import { X } from "lucide-react";

interface IconDetailsProps {
	icon: Icon | null;
	onClose: () => void;
}

export function IconDetails({ icon, onClose }: IconDetailsProps) {
	const [activeTab, setActiveTab] = useState("Preview");
	const [startY, setStartY] = useState(0);
	const [currentY, setCurrentY] = useState(0);

	// Lock/unlock body scroll when bottom sheet is shown/hidden on mobile
	useEffect(() => {
		if (icon && window.innerWidth < 768) {
			document.body.style.overflow = "hidden";
			return () => {
				document.body.style.overflow = "auto";
			};
		}
	}, [icon]);

	const handleDownload = async () => {
		try {
			if (icon == null) return;
			const response = await fetch(icon.path);
			const blob = await response.blob();
			const url = window.URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = icon.path.split("/").pop() || "icon.svg";
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			window.URL.revokeObjectURL(url);
		} catch (error) {
			console.error("Error downloading icon:", error);
		}
	};

	const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
		const touch = e.touches[0];
		const target = e.target as HTMLElement;

		// Allow scrolling of content inside the bottom sheet
		const content = target.closest(".content-scroll");
		if (content) {
			const isScrollable =
				content.scrollHeight > content.clientHeight;
			if (isScrollable && content.scrollTop > 0) {
				return;
			}
		}

		setStartY(touch.clientY);
	};

	const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
		const touch = e.touches[0];
		const target = e.target as HTMLElement;

		// Check if we're scrolling inside content
		const content = target.closest(".content-scroll");
		if (content) {
			const isScrollable =
				content.scrollHeight > content.clientHeight;
			if (isScrollable && content.scrollTop > 0) {
				return;
			}
		}

		const deltaY = touch.clientY - startY;
		if (deltaY > 0) {
			e.preventDefault();
			setCurrentY(deltaY);
		}
	};

	const handleTouchEnd = () => {
		if (currentY > 150) {
			onClose();
		}
		setCurrentY(0);
	};

	return (
		<>
			{icon && <div className="scrim" onClick={onClose} />}

			<aside
				className={icon ? "details is-open" : "details"}
				aria-label="Icon details"
				style={{
					transform: currentY
						? `translateY(${currentY}px)`
						: undefined,
				}}
				onTouchStart={handleTouchStart}
				onTouchMove={handleTouchMove}
				onTouchEnd={handleTouchEnd}
			>
				<div className="sheet-handle" />

				<div className="details__head">
					<h2>
						{icon
							? icon.path.split("/").pop()!.replace(/\.svg$/, "")
							: "Icon details"}
					</h2>
					<button
						className="close"
						onClick={onClose}
						aria-label="Close details"
					>
						<X size={24} aria-hidden="true" />
					</button>
				</div>

				<div className="details__body content-scroll">
					{icon == null ? (
						<p className="details__empty">
							Pick an icon to download it or copy its code.
						</p>
					) : (
						<>
							<IconCredit iconPath={icon.path} />
							<Tabs
								activeTab={activeTab}
								onTabChange={setActiveTab}
							/>
							{activeTab === "Preview" && (
								<PreviewTab
									icon={icon}
									onDownload={handleDownload}
								/>
							)}
							{activeTab === "Code" && (
								<CodeTab iconPath={icon.path} />
							)}
							{activeTab === "React" && (
								<ReactTab iconPath={icon.path} />
							)}
						</>
					)}
				</div>
			</aside>
		</>
	);
}
