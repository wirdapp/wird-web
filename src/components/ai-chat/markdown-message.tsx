import type React from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

// `dir="auto"` lets Arabic text flow right-to-left inside the English UI and the other way round
const components = Object.fromEntries(
	(["p", "ul", "ol", "li", "h1", "h2", "h3", "th", "td"] as const).map((Tag) => [
		Tag,
		({ node: _node, ...props }: { node?: unknown }) => <Tag dir="auto" {...props} />,
	]),
) as Components;

// Code reads left-to-right in every language, and a long line scrolls inside its block
components.pre = ({ node: _node, ...props }) => (
	<pre dir="ltr" className="overflow-x-auto" {...props} />
);

// Raw HTML is not rendered (react-markdown's default). Links and images are dropped too: an address
// made up by the model could leak data or lead elsewhere.
export const MarkdownMessage: React.FC<{ content: string }> = ({ content }) => (
	<div className="min-w-0 space-y-2 wrap-anywhere [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:ps-6 [&_table]:block [&_table]:overflow-x-auto [&_table]:wrap-normal [&_td]:border [&_td]:px-2 [&_th]:border [&_th]:px-2 [&_ul]:list-disc [&_ul]:ps-6">
		<ReactMarkdown
			remarkPlugins={[remarkGfm]}
			components={components}
			disallowedElements={["a", "img"]}
			unwrapDisallowed
		>
			{content}
		</ReactMarkdown>
	</div>
);
