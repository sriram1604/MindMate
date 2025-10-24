export default function StudentList({ data, department }) {
  return (
    <div className="bg-base shadow rounded-2xl p-4">
      <h2 className="text-lg font-semibold mb-2">{department} Students</h2>
      <table className="min-w-full text-sm text-left border">
        <thead className="bg-gray-100 text-gray-700">
          <tr>
            <th className="p-2 border">Students

            </th>
            <th className="p-2 border">Latest Marks</th>
            <th className="p-2 border">Avg Marks</th>
            <th className="p-2 border">Risk %</th>
          </tr>
        </thead>
        <tbody>
          {data.length === 0 && <p className="text text-center">No Students attend test</p>}
          {data?.map((s, i) => (
            <tr key={i} className="hover:bg-gray-50 hover:text-black">
              <td className="p-2 border">{s.username}</td>
              <td className="p-2 border">{s.latest_marks}</td>
              <td className="p-2 border">{s.avg_marks}</td>
              <td className="p-2 border">{s.percentage}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
