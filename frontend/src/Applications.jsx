
import { useEffect, useState } from "react";
import { API_URL } from "./config";

function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchApplications() {
    try {
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please log in first.");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/applications`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load applications");
      }

      setApplications(data.applications || []);

    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchApplications();
  }, []);

  async function updateStatus(id, status) {
    try {
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/api/applications/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update status");
      }

      setApplications((previous) =>
        previous.map((app) =>
          app._id === id ? data.application : app
        )
      );

    } catch (err) {
      setError(err.message || "Unable to update application.");
    }
  }

  async function deleteApplication(id) {
    if (!window.confirm("Delete this job application?")) return;

    try {
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/api/applications/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete application");
      }

      setApplications((previous) =>
        previous.filter((app) => app._id !== id)
      );

    } catch (err) {
      setError(err.message || "Unable to delete application.");
    }
  }

  const statusColors = {
    Applied: "bg-blue-100 text-blue-700",
    "In Progress": "bg-yellow-100 text-yellow-700",
    Interview: "bg-purple-100 text-purple-700",
    Offer: "bg-green-100 text-green-700",
    Rejected: "bg-red-100 text-red-700"
  };

  return (
    <div className="w-full">

      <h1 className="text-3xl font-bold mb-2">
        My Applications
      </h1>

      <p className="text-gray-600 mb-6">
        Track and manage your job applications.
      </p>

      {loading && (
        <p className="text-gray-500">
          Loading applications...
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="bg-red-100 text-red-700 p-3 rounded-lg mb-4"
        >
          {error}
        </p>
      )}

      {!loading && !error && applications.length === 0 && (
        <div className="bg-white p-8 rounded-xl text-center shadow-sm">
          <p className="text-gray-500">
            No applications found. Apply to a job to get started.
          </p>
        </div>
      )}

      {!loading && applications.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {applications.map((app) => (
            <section
              key={app._id}
              className="bg-white p-6 rounded-xl shadow-sm"
            >

              <div className="flex flex-wrap justify-between items-start gap-3 mb-4">

                <div>
                  <h3 className="text-xl font-semibold">
                    {app.role}
                  </h3>

                  <p className="text-gray-600">
                    {app.company}
                  </p>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    statusColors[app.status] ||
                    "bg-gray-100 text-gray-700"
                  }`}
                >
                  {app.status}
                </span>

              </div>

              <p className="text-gray-500 mb-4">
                Location: {app.location || "Not specified"}
              </p>

              <label className="block mb-5">

                <span className="block text-sm font-medium mb-2">
                  Application Status
                </span>

                <select
                  value={app.status}
                  onChange={(e) =>
                    updateStatus(app._id, e.target.value)
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white"
                >
                  <option value="Applied">Applied</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Interview">Interview</option>
                  <option value="Offer">Offer</option>
                  <option value="Rejected">Rejected</option>
                </select>

              </label>

              <div className="flex flex-wrap gap-3">

                {app.jobUrl && (
                  <a
                    href={app.jobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                  >
                    View Job
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => deleteApplication(app._id)}
                  className="bg-red-100 hover:bg-red-200 text-red-700 px-4 py-2 rounded-lg"
                >
                  Delete
                </button>

              </div>

            </section>
          ))}

        </div>
      )}

    </div>
  );
}

export default Applications;
