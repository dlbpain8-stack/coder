import { ChevronDownIcon } from "lucide-react";
import { type FC, type ReactNode, memo, useEffect, useState } from "react";
import { cn } from "utils/cn";
import { ConversationItem } from "./conversation";
import { Message, MessageContent } from "./message";
import { Response } from "./response";
import { Shimmer } from "./shimmer";

interface WorkingBlockProps {
	startedAt: string;
	endedAt?: string | null;
	isActive: boolean;
	/** Content to render when the block is expanded (e.g. tool calls). */
	children?: ReactNode;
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
 * or a clickable "Worked for 4m 36s" disclosure (complete) that can
 * expand to reveal collapsed tool calls.
 */
export const WorkingBlock: FC<WorkingBlockProps> = memo(
	function WorkingBlock({ startedAt, endedAt, isActive, children }) {
		const [expanded, setExpanded] = useState(false);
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

		const hasExpandableContent = !isActive && children != null;

		return (
			<ConversationItem role="assistant">
				<Message className="w-full">
					<MessageContent className="whitespace-normal">
						<div>
							{hasExpandableContent ? (
								<button
									type="button"
									aria-expanded={expanded}
									onClick={() => setExpanded(!expanded)}
									className={cn(
										"border-0 bg-transparent p-0 m-0 font-[inherit] text-[inherit] text-left",
										"flex w-full items-center gap-2 cursor-pointer",
									)}
								>
									<span className="text-[13px] leading-relaxed text-content-secondary">
										{label}
									</span>
									<ChevronDownIcon
										className={cn(
											"h-3 w-3 shrink-0 text-content-secondary transition-transform",
											expanded ? "rotate-0" : "-rotate-90",
										)}
									/>
								</button>
							) : (
								<div className="relative">
									{/* Invisible Response for consistent line-height. */}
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
							)}
							{expanded && hasExpandableContent && (
								<div className="mt-3 space-y-3">{children}</div>
							)}
						</div>
					</MessageContent>
				</Message>
			</ConversationItem>
		);
	},
);
