import { useQuery } from "@tanstack/react-query";
import { baseurl } from "../../constants/Url.jsx";
import { useNavigate } from "react-router-dom";
import { ArrowLeftIcon } from "lucide-react";

export default function MarksHistory() {
  const navigate = useNavigate();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["marksHistory"],
    queryFn: async () => {
      const res = await fetch(`${baseurl}/api/user/getallmarks`, {
        method: "GET",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch history");
      return res.json();
    },
  });

  if (isLoading)
    return (
      <div className="flex items-center justify-center min-h-screen bg-base-100">
        <p className="text-lg font-medium animate-pulse">Loading...</p>
      </div>
    );

  if (isError)
    return (
      <div className="flex items-center justify-center min-h-screen bg-base-100">
        <p className="text-red-500 text-lg font-medium">
          Error loading history
        </p>
      </div>
    );

  return (
    <div className="min-h-screen p-8 bg-base-100 text-base-content flex flex-col items-center">
      
      <div className="w-full max-w-4xl flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-primary">Your Marks History</h1>
        <button
          onClick={() => navigate("/")}
          className="btn btn-outline btn-primary flex items-center gap-2"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Back
        </button>
      </div>

      
      <div className="w-full max-w-4xl overflow-x-auto shadow-lg rounded-lg">
        <table className="table table-zebra w-full">
          <thead>
            <tr className="bg-primary text-white">
              <th>#</th>
              <th>Marks</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {data.history.map((item, index) => (
              <tr key={item.id} className="hover:bg-primary/10">
                <td>{index + 1}</td>
                <td>{item.marks}</td>
                <td>{new Date(item.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      
      {data.history.length === 0 && (
        <p className="mt-6 text-gray-500">No marks history available.</p>
      )}
    </div>
  );
}
