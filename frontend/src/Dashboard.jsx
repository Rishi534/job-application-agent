
import { useEffect, useState } from "react";
import { API_URL } from "./config";

function Dashboard() {
  const [applications, setApplications] = useState([]);
  const [savedJobsCount, setSavedJobsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("Please log in to view your dashboard.");
          return;
        }

        const headers = {
          Authorization: `Bearer ${token}`
        };
        const [appsResponse, savedResponse] = await Promise.all([
        fetch(`${API_URL}/api/applications`, { headers }),
        fetch(`${API_URL}/api/saved-jobs`, { headers })
        ]);

        const appsData = await appsResponse.json();
        const savedData = await savedResponse.json();

        if (!appsResponse.ok) {
          throw new Error(appsData.message || "Failed to fetch applications");
        }

        if (!savedResponse.ok) {
          throw new Error(savedData.message || "Failed to fetch saved jobs");
        }

        setApplications(appsData.applications || []);

        setSavedJobsCount(
          typeof savedData.count === "number"
            ? savedData.count
            : (savedData.savedJobs || []).length
        );

      } catch (err) {
        setError(err.message || "Unable to connect to the server.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const interviewCount = applications.filter(
    (app) => app.status === "Interview"
  ).length;

  const recentApplications = applications.slice(0, 3);

  return (
    <div className="w-full">

      <h1 className="text-3xl font-bold mb-2">
        Dashboard
      </h1>

      <p className="text-gray-600 mb-6">
        Track your job applications in one place.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h3 className="text-gray-600 mb-2">Jobs Applied</h3>
          <strong className="text-3xl">
            {loading ? "..." : error ? "—" : applications.length}
          </strong>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h3 className="text-gray-600 mb-2">Interviews</h3>
          <strong className="text-3xl">
            {loading ? "..." : error ? "—" : interviewCount}
          </strong>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h3 className="text-gray-600 mb-2">Saved Jobs</h3>
          <strong className="text-3xl">
            {loading ? "..." : error ? "—" : savedJobsCount}
          </strong>
        </div>

      </div>

      <section className="bg-white p-6 rounded-xl shadow-sm">

        <h2 className="text-xl font-semibold mb-4">
          Recent Applications
        </h2>

        {loading && <p>Loading applications...</p>}

        {!loading && error && (
          <p className="text-red-600">{error}</p>
        )}

        {!loading && !error && applications.length === 0 && (
          <p className="text-gray-500">
            No applications yet. Add your first job application!
          </p>
        )}

        {!loading &&
          !error &&
          recentApplications.map((app) => (
            <div
              key={app._id}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 py-4 last:border-b-0"
            >
              <div>
                <h3 className="font-semibold">{app.role}</h3>
                <p className="text-gray-500 text-sm">
                  {app.company}
                </p>
              </div>

              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                {app.status}
              </span>
            </div>
          ))}

      </section>

    </div>
  );
}

export default Dashboard;
