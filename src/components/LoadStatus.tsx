import { Logo } from "./Logo";

interface LoadStatusProps {
	failed: boolean;
	onRetry: () => void;
}

/** Page layout shown until the search index is ready. */
export function LoadStatus({ failed, onRetry }: LoadStatusProps) {
	return (
		<>
			<header className="top">
				<Logo />
				<input
					type="search"
					disabled
					aria-label="Search icons"
					placeholder="Search icons..."
					className="search"
				/>
			</header>
			<main className="status">
				{failed ? (
					<>
						<p role="alert">Could not load icons.</p>
						<button onClick={onRetry} className="button">
							Retry
						</button>
					</>
				) : (
					<p role="status">Loading icons…</p>
				)}
			</main>
		</>
	);
}
