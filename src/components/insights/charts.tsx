import dayjs from "dayjs";
import type React from "react";
import { useTranslation } from "react-i18next";
import {
	Area,
	AreaChart,
	Bar,
	BarChart,
	CartesianGrid,
	Legend,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";
import { colors } from "../../styles";

// Axes are mirrored by hand for RTL, so the SVG text direction must stay ltr.

export const DailyChart: React.FC<{
	data: { date: string }[];
	series: { key: string; label: string; color: string }[];
	height?: number;
}> = ({ data, series, height = 280 }) => {
	const { i18n } = useTranslation();
	const isRtl = i18n.dir() === "rtl";
	const formatDate = (date: string, format: string) =>
		dayjs(date).locale(i18n.language).format(format);

	return (
		<ResponsiveContainer width="100%" height={height}>
			<AreaChart data={data} style={{ direction: "ltr" }}>
				<CartesianGrid stroke="#f0f0f0" vertical={false} />
				<XAxis
					dataKey="date"
					reversed={isRtl}
					tickFormatter={(date) => formatDate(date, "D MMM")}
					minTickGap={24}
					tick={{ fontSize: 12 }}
				/>
				<YAxis
					orientation={isRtl ? "right" : "left"}
					allowDecimals={false}
					tick={{ fontSize: 12 }}
					width={48}
				/>
				<Tooltip
					isAnimationActive={false}
					labelFormatter={(date) => formatDate(date, "D MMM YYYY")}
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

export const InsightsBarChart: React.FC<{
	data: { name: string; value: number }[];
	label: string;
}> = ({ data, label }) => {
	const { i18n } = useTranslation();
	const isRtl = i18n.dir() === "rtl";
	// Only the first rows are charted so the chart stays readable; the tables show everything.
	const rows = data.slice(0, 15);

	return (
		<ResponsiveContainer width="100%" height={rows.length * 36 + 40}>
			<BarChart data={rows} layout="vertical" style={{ direction: "ltr" }}>
				<CartesianGrid stroke="#f0f0f0" horizontal={false} />
				<XAxis type="number" reversed={isRtl} allowDecimals={false} tick={{ fontSize: 12 }} />
				<YAxis
					type="category"
					dataKey="name"
					orientation={isRtl ? "right" : "left"}
					width={120}
					tick={{ fontSize: 12 }}
				/>
				<Tooltip isAnimationActive={false} cursor={{ fill: "#f5f5f5" }} />
				<Bar dataKey="value" name={label} fill={colors.orange} radius={4} />
			</BarChart>
		</ResponsiveContainer>
	);
};
