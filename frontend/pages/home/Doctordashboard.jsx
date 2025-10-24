import { useEffect, useState } from "react";
import axios from "axios";
import {
  CheckCircleIcon,
  XCircleIcon,
  ClipboardListIcon,
  LogOutIcon,
  RefreshCwIcon,
} from "lucide-react";
import { baseurl } from "../../constants/Url.jsx";
import { useNavigate } from "react-router-dom";

export default function Dashboard({ doctorId }) {
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false); 
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, [doctorId]);

  const fetchData = async () => {
    const resStats = await axios.get(
      `http://localhost:5000/api/doctor/${doctorId}/dashboard`
    );
    setStats(resStats.data);

    const resAppointments = await axios.get(
      `http://localhost:5000/api/doctor/${doctorId}/appointments`
    );
    setAppointments(resAppointments.data);
  };

  const updateStatus = async (id, status) => {
    await fetch(`http://localhost:5000/api/doctor/${id}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    setSelected(null); 
    fetchData(); 
  };

  const logout = async() => {
    await fetch(`${baseurl}/api/auth/logout`,{
        method : "GET",
        credentials : "include",
        headers : {
        "Content-Type" : "application/json"
        },
    })
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-base-100">
      
      <header className="flex justify-between items-center px-6 py-4 bg-base-100 shadow">
        <h1 className="text-2xl font-bold text-indigo-600">
          Counsellor Dashboard
        </h1>
        {stats && (
          <div className="relative">
            {/* Avatar */}
            <div
              onClick={() => setMenuOpen(!menuOpen)}
              className="w-12 h-12 rounded-full bg-indigo-500 flex items-center justify-center text-white text-lg font-bold cursor-pointer hover:scale-105 transition"
            >
              {stats.doctor_name.charAt(0).toUpperCase()}
            </div>

            {/* Dropdown */}
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-lg">
                <button
                  onClick={logout}
                  className="flex items-center gap-2 px-4 py-2 w-full text-left text-red-600 hover:bg-gray-100 rounded-lg"
                >
                  <LogOutIcon className="w-4 h-4" />
                  Logout
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      <main className="p-6 space-y-6">
        
        {stats && (
          <h2 className="text-xl font-semibold">
            Welcome,{" "}
            <span className="text-indigo-600">{stats.doctor_name}</span>
          </h2>
        )}

        
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center bg-indigo-100 p-4 rounded-xl shadow hover:shadow-lg transition">
              <ClipboardListIcon className="w-10 h-10 text-indigo-600 mr-4" />
              <div>
                <p className="text-gray-600">Total Appointments</p>
                <p className="text-xl text-black font-bold">
                  {stats.total_appointments}
                </p>
              </div>
            </div>
            <div className="flex items-center bg-green-100 p-4 rounded-xl shadow hover:shadow-lg transition">
              <CheckCircleIcon className="w-10 h-10 text-green-600 mr-4" />
              <div>
                <p className="text-gray-600">Attended</p>
                <p className="text-xl font-bold text-black">
                  {stats.completed_appointments}
                </p>
              </div>
            </div>
            <div className="flex items-center bg-red-100 p-4 rounded-xl shadow hover:shadow-lg transition">
              <XCircleIcon className="w-10 h-10 text-red-600 mr-4" />
              <div>
                <p className="text-gray-600">Cancelled</p>
                <p className="text-xl font-bold text-black">
                  {stats.cancelled_appointments}
                </p>
              </div>
            </div>
          </div>
        )}

        
        <div className="overflow-x-auto bg-base-100 rounded-xl shadow">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-base-100 border-b border-black">
                <th className="py-4 px-6 text-left ">Student</th>
                <th className="py-4 px-6 text-left ">Reason</th>
                <th className="py-4 px-6 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((app) => (
                <tr
                  key={app.id}
                  className={`border-b border-gray-200 hover:bg-indigo-50 transition hover:text-black`}
                >
                  <td className="py-4 px-6 font-medium">
                    {app.student_name}
                  </td>
                  <td className="py-4 px-6">{app.appointment_reason}</td>
                  <td className="py-4 px-6">
                    {app.appointment_status === "completed" && (
                      <span className="px-3 py-1 text-sm bg-green-500 text-white rounded-full">
                        Approved
                      </span>
                    )}
                    {app.appointment_status === "cancelled" && (
                      <button
                        onClick={() => updateStatus(app.id, "pending")}
                        className="flex items-center gap-2 px-3 py-1 text-sm bg-red-500 text-white rounded-full hover:bg-red-600 transition"
                      >
                        Cancelled
                        <RefreshCwIcon className="w-4 h-4" />
                      </button>
                    )}
                    {app.appointment_status === "pending" && (
                      <button
                        onClick={() => setSelected(app)}
                        className="px-3 py-1 text-sm bg-yellow-500 text-white rounded-full hover:bg-yellow-600 transition"
                      >
                        Pending
                      </button>
                    )}
                  </td>
                  
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Modal */}
        {selected && (
          <div className="fixed inset-0 bg-black/30 flex justify-center items-center">
            <div className="bg-base-100 p-6 rounded-xl shadow-xl w-96">
              <h2 className="text-lg font-bold mb-4">Update Appointment</h2>
              <p className="mb-6">
                Appointment for{" "}
                <span className="font-semibold">{selected.student_name}</span>{" "}
                <br />
                Reason: {selected.appointment_reason}
              </p>
              <div className="flex justify-end gap-4">
                <button
                  onClick={() => updateStatus(selected.id, "completed")}
                  className="px-4 py-2 bg-green-500 rounded-lg hover:bg-green-600"
                >
                  Accept
                </button>
                <button
                  onClick={() => updateStatus(selected.id, "cancelled")}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 bg-secondary rounded-lg hover:bg-gray-300"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
