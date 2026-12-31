interface LoadStatusProps {
	failed: boolean;
	onRetry: () => void;
}

/** Page layout shown until the search index is ready. */
export function LoadStatus({ failed, onRetry }: LoadStatusProps) {
	return (
		<div className="flex flex-col md:flex-row min-h-screen bg-gray-100">
			<aside className="bg-gray-900 p-4 md:p-6 text-white md:h-screen md:w-80">
				<h1 className="text-xl md:text-2xl font-light mb-4 md:mb-8">
					<span className="block text-3xl md:text-4xl bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 bg-clip-text text-transparent font-black">
						FASTEST
					</span>
					Icon Search Engine
				</h1>
				<input
					type="text"
					disabled
					placeholder="Search icons..."
					className="w-full bg-gray-800 rounded-lg py-2 px-4 placeholder-gray-500"
				/>
			</aside>
			<main className="flex-1 flex flex-col items-center justify-center gap-4 p-4 text-gray-600">
				{failed ? (
					<>
						<p role="alert">Could not load icons.</p>
						<button
							onClick={onRetry}
							className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
						>
							Retry
						</button>
					</>
				) : (
					<p role="status">Loading icons…</p>
				)}
			</main>
		</div>
	);
}
