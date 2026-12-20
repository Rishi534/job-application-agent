
const express = require("express");
const axios = require("axios");
const User = require("../models/User");
const verifyUserToken = require("../middleware/authMiddleware");

const router = express.Router();

// Cache external job results for 6 hours
const jobCache = new Map();
const CACHE_DURATION = 6 * 60 * 60 * 1000;
const MAX_CACHE_ENTRIES = 200;

// Match individual skills
function matchesSkill(text, skill) {
  const escapedSkill = skill.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );

  const pattern = new RegExp(
    `(^|[^a-z0-9])${escapedSkill}(?=$|[^a-z0-9])`,
    "i"
  );

  return pattern.test(text);
}

// Calculate preference-based match score
function calculateMatchScore(job, user) {
  const userSkills = [
    ...new Set(
      (user.skills || [])
        .map(skill => skill.toLowerCase().trim())
        .filter(Boolean)
    )
  ];

  const jobText = `
    ${job.role}
    ${job.description}
  `.toLowerCase();

  const matchedSkills = userSkills.filter(skill =>
    matchesSkill(jobText, skill)
  );

  let score = 0;

  // Skills: 70%
  if (userSkills.length > 0) {
    score += Math.round(
      (matchedSkills.length / userSkills.length) * 70
    );
  }

  // Preferred role: 20%
  const preferredRole = (user.preferredRole || "")
    .toLowerCase()
    .trim();

  if (
    preferredRole &&
    job.role.toLowerCase().includes(preferredRole)
  ) {
    score += 20;
  }

  // Preferred location: 10%
  const preferredLocation = (user.preferredLocation || "")
    .toLowerCase()
    .trim();

  if (
    preferredLocation &&
    job.location.toLowerCase().includes(preferredLocation)
  ) {
    score += 10;
  }

  return {
    matchScore: Math.min(score, 100),
    matchedSkills
  };
}

// Fetch jobs from JSearch
async function fetchExternalJobs(query, country) {
  const cacheKey = JSON.stringify([
    query.toLowerCase().trim(),
    country
  ]);

  const cached = jobCache.get(cacheKey);

  // Return cached results if still valid
  if (
    cached &&
    Date.now() - cached.timestamp < CACHE_DURATION
  ) {
    console.log("Returning cached jobs");
    return cached.jobs;
  }

  if (!process.env.JSEARCH_API_KEY) {
    throw new Error("JSEARCH_API_KEY is not configured");
  }

  const response = await axios.get(
    "https://api.openwebninja.com/jsearch/search-v2",
    {
      params: {
        query,
        country,
        num_pages: 1
      },
      headers: {
        "X-API-Key": process.env.JSEARCH_API_KEY
      },
      timeout: 15000
    }
  );

  const jobs = response.data?.data?.jobs;

  if (!Array.isArray(jobs)) {
    throw new Error("Unexpected JSearch response");
  }

  // Limit memory usage
  if (jobCache.size >= MAX_CACHE_ENTRIES) {
    jobCache.delete(jobCache.keys().next().value);
  }

  jobCache.set(cacheKey, {
    jobs,
    timestamp: Date.now()
  });

  console.log("Fetched new jobs from JSearch");

  return jobs;
}

// Get job listings
router.get("/", verifyUserToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    const searchQuery =
      typeof req.query.search === "string"
        ? req.query.search.trim()
        : "";

    const locationQuery =
      typeof req.query.location === "string"
        ? req.query.location.trim()
        : "";

    const role =
      searchQuery ||
      user.preferredRole ||
      "jobs";

    const location =
      locationQuery ||
      user.preferredLocation ||
      "";

    // Default market, not a restriction on job professions
    const country =
      typeof req.query.country === "string" &&
      /^[a-z]{2}$/i.test(req.query.country)
        ? req.query.country.toLowerCase()
        : "in";

    const query = location
      ? `${role} in ${location}`
      : role;

    const externalJobs = await fetchExternalJobs(
      query,
      country
    );

    const jobs = externalJobs.map(item => {
      const fullDescription = (
        item.job_description || ""
      )
        .replace(/\s+/g, " ")
        .trim();

      const jobLocation =
        item.job_location ||
        [
          item.job_city,
          item.job_state,
          item.job_country
        ].filter(Boolean).join(", ") ||
        "Not specified";

      const normalizedJob = {
        externalId: item.job_id,
        company: item.employer_name || "Unknown",
        role: item.job_title || "Not specified",
        location: jobLocation,
        jobUrl: item.job_apply_link || "",
        description: fullDescription,
        employmentType: item.job_employment_type || "",
        publisher: item.job_publisher || "",
        isRemote: item.job_is_remote === true
      };

      const matchResult = calculateMatchScore(
        normalizedJob,
        user
      );

      return {
        ...normalizedJob,
        ...matchResult,
        skills: matchResult.matchedSkills.join(", "),
        description:
          fullDescription.length > 220
            ? fullDescription.slice(0, 220) + "..."
            : fullDescription
      };
    });

    // Highest matching jobs first
    jobs.sort((a, b) => b.matchScore - a.matchScore);

    return res.status(200).json(jobs);

  } catch (error) {
    const status = error.response?.status;

    console.error(
      "Fetching jobs failed:",
      status || error.message
    );

    if (status === 429) {
      return res.status(429).json({
        message: "Job API limit reached. Please try again later."
      });
    }

    return res.status(502).json({
      message: "Unable to fetch job listings. Please try again."
    });
  }
});

module.exports = router;
