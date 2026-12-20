
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "./config";

function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    skills: "",
    preferredRole: "",
    preferredLocation: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(
        `${API_URL}/api/users/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            skills: form.skills
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          })
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Registration failed");
      }

      navigate("/login");

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    ["name", "Full Name", "text", "Your name", true],
    ["email", "Email", "email", "you@example.com", true],
    ["password", "Password (min 8 chars)", "password", "Enter password", true],
    ["skills", "Skills (comma-separated)", "text", "React, Node.js, MongoDB", false],
    ["preferredRole", "Preferred Role", "text", "Full Stack Developer", false],
    ["preferredLocation", "Preferred Location", "text", "India or Remote", false]
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 py-8">

      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">

        <h1 className="text-2xl font-bold text-center text-gray-900 mb-2">
          Create Account
        </h1>

        <p className="text-center text-gray-500 text-sm mb-6">
          Get started with Job Agent
        </p>

        {error && (
          <p role="alert" className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          {fields.map(([key, label, type, placeholder, required]) => (
            <div key={key}>

              <label
                htmlFor={key}
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                {label}
              </label>

              <input
                id={key}
                type={type}
                required={required}
                minLength={key === "password" ? 8 : undefined}
                value={form[key]}
                placeholder={placeholder}
                onChange={(e) =>
                  setForm({ ...form, [key]: e.target.value })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              />

            </div>
          ))}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Register"}
          </button>

        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-blue-600 font-semibold hover:underline"
          >
            Log in
          </Link>
        </p>

      </div>

    </div>
  );
}

export default Register;
