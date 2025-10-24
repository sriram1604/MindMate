import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";

export default function DepartmentAvgMarksChart({ summary }) {
  if (!summary) {
    return <p className="text-center p-4">No data available to display.</p>;
  }

  
  const allDepartments = ["AIML", "CSE", "ECE", "MECH", "BME"];

  
  const summaryMap = new Map(summary.map((s) => [s.department, parseFloat(s.avg_marks) || 0]));

 
  const chartData = allDepartments.map((dept) => ({
    department: dept,
    avg_marks: summaryMap.get(dept) ?? 0,
  }));
  console.log(chartData);
 
  const getBarColor = (value) => {
    if (value <= 10) return "#A5D6A7";
    if (value <= 19) return "#FFE082";
    return "#E53935";
  };

  return (
    <div className="bg-white shadow rounded-2xl p-4">
      <h2 className="text-lg font-semibold mb-2 text-center">
        Department Avg Marks
      </h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <XAxis dataKey="department" />
          <YAxis domain={[0, 24]} />
          <Tooltip formatter={(value) => value.toFixed(2)} />
          <Legend />
          <Bar dataKey="avg_marks">
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={getBarColor(entry.avg_marks)}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
