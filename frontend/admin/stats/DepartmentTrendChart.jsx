import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";

export default function DepartmentTrendChart({ data, department }) {
  return (
    <div className="bg-base shadow rounded-2xl p-4">
      <h2 className="text-lg font-semibold mb-2">{department} Trend (Monthly)</h2>
      <LineChart width={600} height={300} data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="avg_marks" stroke="#8884d8" name="Avg Marks" />
        <Line type="monotone" dataKey="active_percentage" stroke="#82ca9d" name="Active %" />
      </LineChart>
    </div>
  );
}
