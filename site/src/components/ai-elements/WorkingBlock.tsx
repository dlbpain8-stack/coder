import { type FC, memo, useEffect, useState } from "react";
import { ConversationItem } from "./conversation";
import { Message, MessageContent } from "./message";
import { Response } from "./response";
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

/**
 * WorkingBlock renders a "Working... 4m 36s" shimmer indicator (active)
 * or a static "Worked for 4m 36s" label (complete). Styled identically
 * to the "Thinking..." placeholder used by StreamingOutput.
 */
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

		const label = isActive
			? `Working... ${formatElapsed(elapsed)}`
			: `Worked for ${formatElapsed(elapsed)}`;

		return (
			<ConversationItem role="assistant">
				<Message className="w-full">
					<MessageContent className="whitespace-normal">
						<div className="relative">
							{/* Invisible Response for consistent line-height sizing. */}
							<Response aria-hidden className="invisible">
								{label}
							</Response>
							<div className="pointer-events-none absolute inset-0 flex items-baseline gap-2">
								{isActive ? (
									<Shimmer
										as="div"
										className="text-[13px] leading-relaxed"
									>
										{label}
									</Shimmer>
								) : (
									<span className="text-[13px] leading-relaxed text-content-secondary">
										{label}
									</span>
								)}
							</div>
						</div>
					</MessageContent>
				</Message>
			</ConversationItem>
		);
	},
);
