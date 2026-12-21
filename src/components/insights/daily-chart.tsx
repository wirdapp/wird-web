import type React from "react";
import { useTranslation } from "react-i18next";
import {
	Area,
	AreaChart,
	CartesianGrid,
	Legend,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";
import { useFormatters } from "./use-formatters";

interface Series {
	key: string;
	label: string;
	color: string;
}

interface DailyChartProps {
	data: { date: string }[];
	series: Series[];
	height?: number;
}

export const DailyChart: React.FC<DailyChartProps> = ({ data, series, height = 280 }) => {
	const { i18n } = useTranslation();
	const { formatNumber, formatDate, formatShortDate } = useFormatters();
	const isRtl = i18n.dir() === "rtl";

	return (
		// Axes are mirrored by hand for RTL, so the SVG text direction must stay ltr.
		<ResponsiveContainer width="100%" height={height}>
			<AreaChart data={data} style={{ direction: "ltr" }}>
				<CartesianGrid stroke="#f0f0f0" vertical={false} />
				<XAxis
					dataKey="date"
					reversed={isRtl}
					tickFormatter={formatShortDate}
					minTickGap={24}
					tick={{ fontSize: 12 }}
				/>
				<YAxis
					orientation={isRtl ? "right" : "left"}
					allowDecimals={false}
					tickFormatter={formatNumber}
					tick={{ fontSize: 12 }}
					width={48}
				/>
				<Tooltip
					isAnimationActive={false}
					labelFormatter={formatDate}
					formatter={(value) => formatNumber(Number(value))}
				/>
				{series.length > 1 && <Legend />}
				{series.map((s) => (
					<Area
						key={s.key}
						type="monotone"
						dataKey={s.key}
						name={s.label}
						stroke={s.color}
						fill={s.color}
						fillOpacity={0.15}
					/>
				))}
			</AreaChart>
		</ResponsiveContainer>
	);
};
