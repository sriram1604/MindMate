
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



export function DepartmentSeverityChart({ data, department }) {
  // data: array of student marks [{ marks: 12 }, { marks: 5 }, ...]
  
  const categories = { mild: 0, moderate: 0, severe: 0 };

  data.forEach((d) => {
    const m = Number(d.avg_marks);
    if (m >= 0 && m <= 10) categories.mild += 1;
    else if (m >= 11 && m <= 19) categories.moderate += 1;
    else if (m >= 20) categories.severe += 1;
  });

  const chartData = [
    {
      name: department,
      mild: categories.mild,
      moderate: categories.moderate,
      severe: categories.severe,
    },
  ];

  const colors = { mild: "green", moderate: "yellow", severe: "red" };

  return (
    <div className="bg-white shadow rounded-2xl p-4 mt-4">
      <h2 className="text-lg font-semibold mb-2 text-center">
        {department} Severity Distribution
      </h2>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={chartData}>
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          {["mild", "moderate", "severe"].map((key) => (
            <Bar key={key} dataKey={key} fill={colors[key]} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
