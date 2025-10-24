export default function DepartmentSummaryTable({ data }) {
  return (
    <div className="bg-base shadow rounded-2xl p-4 overflow-x-auto">
      <h2 className="text-lg font-semibold mb-2">Department Summary</h2>
      <table className="min-w-full text-sm text-left border">
        <thead className="bg-gray-100 text-gray-700">
          <tr>
            <th className="p-2 border">Department</th>
            <th className="p-2 border">Students</th>
            <th className="p-2 border">Avg Marks</th>
            <th className="p-2 border">Active %</th>
          </tr>
        </thead>
        <tbody>
          {data?.map((d, i) => (
            <tr key={i} className="hover:bg-gray-50 hover:text-black">
              <td className="p-2 border">{d.department}</td>
              <td className="p-2 border">{d.total_students}</td>
              <td className="p-2 border">{d.avg_marks === null ? 0 : d.avg_marks}</td>
              <td className="p-2 border">{d.active_percentage}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
