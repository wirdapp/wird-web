import dayjs from "dayjs";

export function debounce<T extends (...args: Parameters<T>) => void>(
	fn: T,
	wait = 1,
): (...args: Parameters<T>) => void {
	let timeout: ReturnType<typeof setTimeout> | undefined;
	return function (this: ThisParameterType<T>, ...args: Parameters<T>) {
		clearTimeout(timeout);
		timeout = setTimeout(() => fn.apply(this, args), wait);
	};
}

export function formatDate(date: string, language: string, format = "D MMM YYYY"): string {
	return dayjs(date).locale(language).format(format);
}
