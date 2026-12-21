import type React from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

// Raw HTML is not supported (react-markdown's default) and unsafe link addresses are dropped, so the
// content is always safe to render. Images are not rendered at all: a remote image address could
// leak data to another site, and the assistant never needs to show pictures.
// `dir="auto"` lets Arabic answers flow right-to-left inside the English UI and the other way round.
const components: Components = {
	// Links with an unsafe address (e.g. `javascript:`) arrive without an href: show plain text
	a: ({ node: _node, children, href, ...props }) =>
		href ? (
			<a
				{...props}
				href={href}
				target="_blank"
				rel="noopener noreferrer"
				className="wrap-anywhere text-primary underline underline-offset-2"
			>
				{children}
			</a>
		) : (
			<span>{children}</span>
		),
	p: ({ node: _node, ...props }) => (
		<p dir="auto" className="my-2 first:mt-0 last:mb-0" {...props} />
	),
	h1: ({ node: _node, ...props }) => (
		<h3 dir="auto" className="mt-4 mb-2 text-lg font-semibold first:mt-0" {...props} />
	),
	h2: ({ node: _node, ...props }) => (
		<h3 dir="auto" className="mt-4 mb-2 text-base font-semibold first:mt-0" {...props} />
	),
	h3: ({ node: _node, ...props }) => (
		<h4 dir="auto" className="mt-3 mb-1 font-semibold first:mt-0" {...props} />
	),
	h4: ({ node: _node, ...props }) => (
		<h4 dir="auto" className="mt-3 mb-1 font-semibold first:mt-0" {...props} />
	),
	ul: ({ node: _node, ...props }) => (
		<ul dir="auto" className="my-2 list-disc ps-6 space-y-1" {...props} />
	),
	ol: ({ node: _node, ...props }) => (
		<ol dir="auto" className="my-2 list-decimal ps-6 space-y-1" {...props} />
	),
	li: ({ node: _node, ...props }) => <li dir="auto" {...props} />,
	blockquote: ({ node: _node, ...props }) => (
		<blockquote
			dir="auto"
			className="my-2 border-s-4 border-border ps-3 text-muted-foreground"
			{...props}
		/>
	),
	hr: () => <hr className="my-3 border-border" />,
	code: ({ node: _node, ...props }) => (
		<code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]" dir="ltr" {...props} />
	),
	pre: ({ node: _node, ...props }) => (
		<pre
			dir="ltr"
			className="my-2 overflow-x-auto rounded-lg bg-muted p-3 text-sm [&_code]:bg-transparent [&_code]:p-0"
			{...props}
		/>
	),
	// The wrapper makes wide tables scroll sideways instead of stretching the page on mobile.
	// `wrap-normal` undoes the `wrap-anywhere` of the message, which would break numbers mid-digit.
	table: ({ node: _node, ...props }) => (
		<div className="my-2 max-w-full overflow-x-auto rounded-lg border">
			<table className="w-full border-collapse text-sm wrap-normal" {...props} />
		</div>
	),
	thead: ({ node: _node, ...props }) => <thead className="bg-muted" {...props} />,
	tr: ({ node: _node, ...props }) => <tr className="border-b last:border-b-0" {...props} />,
	th: ({ node: _node, ...props }) => (
		<th dir="auto" className="px-3 py-2 text-start font-semibold whitespace-nowrap" {...props} />
	),
	td: ({ node: _node, ...props }) => <td dir="auto" className="px-3 py-2 align-top" {...props} />,
};

export const MarkdownMessage: React.FC<{ content: string }> = ({ content }) => (
	<div className="min-w-0 wrap-anywhere">
		<ReactMarkdown remarkPlugins={[remarkGfm]} components={components} disallowedElements={["img"]}>
			{content}
		</ReactMarkdown>
	</div>
);
