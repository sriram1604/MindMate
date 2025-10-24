import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import LoadingScreen from "../../../src/comps/Loadingscreen.jsx";
import LoadingSpinner from "../../../components/common/Loadspinner.jsx";
import { baseurl } from "../../../constants/Url.jsx";
import leftImage from "../../../src/assets/images/backjpg.jpg";
import logo from "../../../src/assets/images/logo.png";

export default function Login() {
  const [formData, setFormData] = useState({ email: "", password: "", role: "", accessKey: "" });
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { mutate: login, isPending, isError, error } = useMutation({
    mutationFn: async (data) => {
      const res = await fetch(`${baseurl}/api/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Something went wrong");
      return result;
    },
    onSuccess: async () => {
      toast.success("Login successful 🎉");
      localStorage.setItem("role",formData.role);
      if (formData.role === "student") {
        await queryClient.invalidateQueries({ queryKey: ["authUser"] });
        navigate("/");
      } else if (formData.role === "doctor") {
        await queryClient.invalidateQueries({ queryKey: ["authUser"] });
        navigate("/doctor");
      } else if (formData.role === "admin") {
        await queryClient.invalidateQueries({ queryKey: ["adminUser"] });
        navigate("/admin");
      }
      
    },

  });

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.role) {
      toast.error("Please select a role!");
      return;
    }

    // Admin requires only accessKey
    if (formData.role === "admin" && !formData.accessKey) {
      toast.error("Please enter admin access key!");
      return;
    }

    // Student/Doctor requires email & password
    if ((formData.role === "student" || formData.role === "doctor") &&
        (!formData.email || !formData.password)) {
      toast.error("Please enter email and password!");
      return;
    }

    // Prepare payload based on role
    const payload = formData.role === "admin"
      ? { accessKey: formData.accessKey, role: "admin" }
      : { email: formData.email, password: formData.password, role: formData.role };

    login(payload);
  };

  const handleInputChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  if (loading) return <LoadingScreen onFinish={() => setLoading(false)} />;

  return (
    <div className="min-h-screen flex">
      <div
        className="hidden md:flex w-1/2 bg-cover bg-center"
        style={{ backgroundImage: `url(${leftImage})` }}
      ></div>

      <div className="flex flex-1 justify-center items-center px-4 bg-base-100">
        <div className="card w-full max-w-md bg-base-200 shadow-2xl rounded-2xl">
          <div className="card-body">
            <div className="flex flex-col items-center mb-4 md:mb-6">
              <img src={logo} alt="MindMate" className="w-16 mb-2" />
              <h2 className="text-3xl font-extrabold text-center text-primary">MindMate</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Only show email/password for student/doctor */}
              {(formData.role === "student" || formData.role === "doctor") && (
                <>
                  <input
                    type="email"
                    placeholder="Email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="input input-bordered w-full focus:border-primary focus:ring-primary"
                  />
                  <input
                    type="password"
                    placeholder="Password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className="input input-bordered w-full focus:border-secondary focus:ring-secondary"
                  />
                </>
              )}

              {/* Only show accessKey input for admin */}
              {formData.role === "admin" && (
                <input
                  type="password"
                  placeholder="Admin Access Key"
                  name="accessKey"
                  value={formData.accessKey}
                  onChange={handleInputChange}
                  className="input input-bordered w-full focus:border-red-500 focus:ring-red-500"
                />
              )}

              {/* Role selection */}
              <div className="flex justify-between items-center gap-4 mt-2">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="role"
                    value="doctor"
                    checked={formData.role === "doctor"}
                    onChange={handleInputChange}
                    className="radio radio-primary"
                  />
                  <span>Counsellor</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="role"
                    value="student"
                    checked={formData.role === "student"}
                    onChange={handleInputChange}
                    className="radio radio-secondary"
                  />
                  <span>Student</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="role"
                    value="admin"
                    checked={formData.role === "admin"}
                    onChange={handleInputChange}
                    className="radio radio-accent"
                  />
                  <span>Admin</span>
                </label>
              </div>

              <button type="submit" className="btn btn-primary w-full mt-2">
                {isPending ? <LoadingSpinner /> : "Login"}
              </button>
              {isError && <p className="text-error text-center mt-2">{error.message}</p>}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
