import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { baseurl } from "../../constants/Url";
import toast from "react-hot-toast";
import LoadingScreen from "../../src/comps/Loadingscreen";
import { useNavigate } from "react-router-dom";

export default function StudentAppointments({ studentId }) {
  const queryClient = useQueryClient();
  const [showPopup, setShowPopup] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [reason, setReason] = useState("");
  const navigate = useNavigate();

  // Fetch appointments
  const { data: appts, isLoading: loadingAppts } = useQuery({
    queryKey: ["appointments", studentId],
    queryFn: async () => {
      const res = await fetch(`${baseurl}/api/user/view`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch appointments");
      return res.json();
    },
  });

  
  const { data: doctorsData, isLoading: loadingDocs } = useQuery({
    queryKey: ["doctors"],
    queryFn: async () => {
      const res = await fetch(`${baseurl}/api/user/alldocs`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch doctors");
      return res.json();
    },
  });

 
  const mutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`${baseurl}/api/user/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          student_id: studentId,
          doctor_name: selectedDoctor,
          reason,
        }),
      });
      if (!res.ok) throw new Error("Booking failed");
      return res.json();
    },
    onSuccess: (data) => {
      toast.success(data.message || "Appointment booked!");
      setShowPopup(false);
      setReason("");
      setSelectedDoctor("");
      queryClient.invalidateQueries(["appointments", studentId]);
    },
    onError: () => {
      toast.error("Booking failed. Try again.");
    },
  });

  if (loadingAppts || loadingDocs) return <LoadingScreen />;

  return (
    <div className="p-6">
      <button
      onClick={() => navigate(-1)}
      className="px-4 py-2 bg-transparent hover:bg-gray-300 rounded"
    >
      &larr; Back
    </button>
      <h2 className="text-3xl font-bold text-blue-700 mb-6 mt-5">My Appointments</h2>

      
      <button
        className="px-6 py-3 mt-5 bg-blue-600 hover:bg-blue-700 transition text-white font-semibold rounded-xl shadow-lg"
        onClick={() => setShowPopup(true)}
      >
        + Book Appointment
      </button>
      

      {/* Appointment Cards */}
      <div className="mt-10 grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {appts?.data?.length === 0 && (
          <p className="text-gray-500 mt-4">No appointments yet.</p>
        )}
        {appts?.data?.map((a) => (
          <div
            key={a.id}
            className="p-5 bg-white rounded-2xl border border-gray-200 shadow-md hover:shadow-xl transition duration-300"
          >
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-xl font-semibold text-blue-700">{a.doctor_name}</h3>
              <span
                className={`px-3 py-1 text-xs font-semibold rounded-full ${
                  a.appointment_status === "pending"
                    ? "bg-yellow-100 text-yellow-800"
                    : a.appointment_status === "completed"
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {a.appointment_status === "completed" ? "APPROVED" : a.appointment_status.toUpperCase()}
              </span>
            </div>
            <p className="text-gray-800 mb-2">
              <strong className="text-blue-600">Reason:</strong> {a.appointment_reason}
            </p>
            <p className="text-sm text-gray-500">
              {new Date().toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      {/* Popup for Booking */}
      {showPopup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-96 shadow-2xl">
            <h3 className="text-2xl font-bold mb-4 text-blue-700">Book New Appointment</h3>

            <label className="block mb-2 font-medium text-gray-700">Choose Doctor</label>
            <select
              className="w-full p-2 border border-gray-300 rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              value={selectedDoctor}
              onChange={(e) => setSelectedDoctor(e.target.value)}
            >
              <option value="">-- Select --</option>
              {doctorsData?.doctors?.map((doc) => (
                <option key={doc.id} value={doc.doctor_name}>
                  {doc.doctor_name}
                </option>
              ))}
            </select>

            <label className="block mb-2 font-medium text-gray-700">Reason / Notes</label>
            <textarea
              className="w-full p-2 border border-gray-300 rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              rows="3"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowPopup(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => mutation.mutate()}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md transition disabled:opacity-50"
                disabled={mutation.isLoading}
              >
                {mutation.isLoading ? "Booking..." : "Book"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
