import type React from "react";
import { useTranslation } from "react-i18next";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { colors } from "../../styles";
import { useFormatters } from "./use-formatters";

// Only the first rows are charted so the chart stays readable; the tables show everything.
const MAX_BARS = 15;
const BAR_HEIGHT = 36;

interface InsightsBarChartProps {
	data: { name: string; value: number }[];
	label: string;
}

export const InsightsBarChart: React.FC<InsightsBarChartProps> = ({ data, label }) => {
	const { i18n } = useTranslation();
	const { formatNumber } = useFormatters();
	const isRtl = i18n.dir() === "rtl";
	const rows = data.slice(0, MAX_BARS);

	return (
		// Axes are mirrored by hand for RTL, so the SVG text direction must stay ltr.
		<ResponsiveContainer width="100%" height={rows.length * BAR_HEIGHT + 40}>
			<BarChart data={rows} layout="vertical" style={{ direction: "ltr" }}>
				<CartesianGrid stroke="#f0f0f0" horizontal={false} />
				<XAxis
					type="number"
					reversed={isRtl}
					allowDecimals={false}
					tickFormatter={formatNumber}
					tick={{ fontSize: 12 }}
				/>
				<YAxis
					type="category"
					dataKey="name"
					orientation={isRtl ? "right" : "left"}
					width={120}
					tick={{ fontSize: 12 }}
				/>
				<Tooltip
					isAnimationActive={false}
					cursor={{ fill: "#f5f5f5" }}
					formatter={(value) => [formatNumber(Number(value)), label]}
				/>
				<Bar dataKey="value" name={label} fill={colors.orange} radius={4} />
			</BarChart>
		</ResponsiveContainer>
	);
};
