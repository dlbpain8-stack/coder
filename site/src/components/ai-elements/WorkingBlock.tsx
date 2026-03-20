import { type FC, memo, useEffect, useState } from "react";
import { Shimmer } from "./shimmer";

interface WorkingBlockProps {
	startedAt: string;
	endedAt?: string | null;
	isActive: boolean;
}

function formatElapsed(ms: number): string {
	const totalSeconds = Math.floor(ms / 1000);
	const minutes = Math.floor(totalSeconds / 60);
	const seconds = totalSeconds % 60;
	if (minutes === 0) {
		return `${seconds}s`;
	}
	return `${minutes}m ${seconds}s`;
}

export const WorkingBlock: FC<WorkingBlockProps> = memo(
	function WorkingBlock({ startedAt, endedAt, isActive }) {
		const [elapsed, setElapsed] = useState(() => {
			const start = new Date(startedAt).getTime();
			const end = endedAt ? new Date(endedAt).getTime() : Date.now();
			return end - start;
		});

		useEffect(() => {
			if (!isActive) return;
			const start = new Date(startedAt).getTime();
			const interval = setInterval(() => {
				setElapsed(Date.now() - start);
			}, 1000);
			return () => clearInterval(interval);
		}, [isActive, startedAt]);

		if (isActive) {
			return (
				<div className="flex items-center gap-2 py-2 px-3">
					<Shimmer as="p" className="text-sm text-content-secondary">
						{`Working... ${formatElapsed(elapsed)}`}
					</Shimmer>
				</div>
			);
		}

		return (
			<div className="flex items-center gap-2 py-2 px-3">
				<p className="text-sm text-content-secondary">
					{`Worked for ${formatElapsed(elapsed)}`}
				</p>
			</div>
		);
	},
);
