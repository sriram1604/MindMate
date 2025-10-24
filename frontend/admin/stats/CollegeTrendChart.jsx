import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from "recharts";

export default function CollegeTrendChart({ data }) {
  return (
    <div className="bg-base shadow rounded-2xl p-4">
      <h2 className="text-lg font-semibold mb-2">College Trend (Monthly)</h2>
      <BarChart width={600} height={300} data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="avg_marks" fill="#8884d8" name="Avg Marks" />
        <Bar dataKey="active_percentage" fill="#82ca9d" name="Active %" />
      </BarChart>
    </div>
  );
}
