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
	/**
	 * Called when the user first expands the block. The callback
	 * should return the React content to display (e.g. fetched
	 * tool call messages). Subsequent toggles reuse the result.
	 */
	onExpand?: () => Promise<ReactNode> | ReactNode;
	/** Pre-loaded content to render immediately without fetching. */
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
	function WorkingBlock({ startedAt, endedAt, isActive, onExpand, children }) {
		const [expanded, setExpanded] = useState(false);
		const [loadedContent, setLoadedContent] = useState<ReactNode>(null);
		const [loading, setLoading] = useState(false);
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

		const canExpand = !isActive;

		const handleToggle = async () => {
			const next = !expanded;
			setExpanded(next);
			// Lazy-load content on first expand if onExpand is provided
			// and we don't already have children or loaded content.
			if (next && !loadedContent && !children && onExpand) {
				setLoading(true);
				try {
					const content = await onExpand();
					setLoadedContent(content);
				} finally {
					setLoading(false);
				}
			}
		};

		const expandedContent = children ?? loadedContent;

		return (
			<ConversationItem role="assistant">
				<Message className="w-full">
					<MessageContent className="whitespace-normal">
						<div>
							{canExpand ? (
								<button
									type="button"
									aria-expanded={expanded}
									onClick={handleToggle}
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
									<Response aria-hidden className="invisible">
										{label}
									</Response>
									<div className="pointer-events-none absolute inset-0 flex items-baseline gap-2">
										<Shimmer
											as="div"
											className="text-[13px] leading-relaxed"
										>
											{label}
										</Shimmer>
									</div>
								</div>
							)}
							{expanded && loading && (
								<div className="mt-3 text-xs text-content-secondary">
									Loading...
								</div>
							)}
							{expanded && expandedContent && (
								<div className="mt-3 space-y-3">
									{expandedContent}
								</div>
							)}
						</div>
					</MessageContent>
				</Message>
			</ConversationItem>
		);
	},
);
