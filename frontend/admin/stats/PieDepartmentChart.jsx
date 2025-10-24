import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff7f50", "#00c49f"];

export default function PieDepartmentChart({ data }) {
  const pieData = (data?.map((d) => ({
    name: d.department,
    value: Number(d.avg_marks) || 0,
  })) || []).filter(d => d.value > 0); // remove zero values

  if (pieData.length === 0) return <p className="text-center">No data to display</p>;

  return (
    <div className="bg-base shadow rounded-2xl p-4 flex justify-center">
      <div>
        <h2 className="text-lg font-semibold mb-2 text-center">Department Avg Marks</h2>
        <PieChart width={300} height={250}>
          <Pie
            data={pieData}
            cx="50%"
            cy="50%"
            outerRadius={80}
            dataKey="value"
            label
          >
            {pieData.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </div>
    </div>
  );
}
