const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

const html = (title, body) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${title} | JobBoard</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', sans-serif; background: #f0f4f8; color: #1a202c; }
    header { background: #2b6cb0; color: white; padding: 16px 40px; display: flex; justify-content: space-between; align-items: center; }
    header h1 { font-size: 24px; }
    header a { color: white; text-decoration: none; margin-left: 20px; font-size: 14px; }
    .container { max-width: 960px; margin: 30px auto; padding: 0 20px; }
    .search-bar { background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); margin-bottom: 24px; display: flex; gap: 10px; flex-wrap: wrap; }
    .search-bar input, .search-bar select { padding: 10px 14px; border: 1px solid #cbd5e0; border-radius: 6px; font-size: 14px; flex: 1; min-width: 150px; }
    .search-bar button { background: #2b6cb0; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-size: 14px; }
    .stats { display: flex; gap: 16px; margin-bottom: 24px; flex-wrap: wrap; }
    .stat-card { background: white; padding: 16px 24px; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); flex: 1; text-align: center; }
    .stat-card h3 { font-size: 28px; color: #2b6cb0; }
    .stat-card p { font-size: 13px; color: #718096; margin-top: 4px; }
    .job-card { background: white; padding: 20px 24px; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); margin-bottom: 16px; border-left: 4px solid #2b6cb0; }
    .job-card h2 { font-size: 18px; color: #2d3748; }
    .job-meta { display: flex; gap: 16px; margin: 8px 0; font-size: 13px; color: #718096; flex-wrap: wrap; }
    .badge { background: #ebf8ff; color: #2b6cb0; padding: 3px 10px; border-radius: 20px; font-size: 12px; display: inline-block; }
    .badge.remote { background: #f0fff4; color: #276749; }
    .badge.hybrid { background: #fffff0; color: #744210; }
    .skills { margin: 10px 0; display: flex; gap: 8px; flex-wrap: wrap; }
    .skill-tag { background: #edf2f7; padding: 3px 10px; border-radius: 4px; font-size: 12px; color: #4a5568; }
    .salary { font-weight: 600; color: #276749; font-size: 14px; }
    .actions { margin-top: 12px; display: flex; gap: 10px; }
    .btn { padding: 8px 18px; border-radius: 6px; border: none; cursor: pointer; font-size: 13px; text-decoration: none; display: inline-block; }
    .btn-primary { background: #2b6cb0; color: white; }
    .btn-outline { background: white; color: #2b6cb0; border: 1px solid #2b6cb0; }
    .apply-form { background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .apply-form h2 { margin-bottom: 20px; color: #2d3748; }
    .form-group { margin-bottom: 16px; }
    .form-group label { display: block; font-size: 13px; color: #4a5568; margin-bottom: 6px; font-weight: 600; }
    .form-group input, .form-group textarea { width: 100%; padding: 10px 14px; border: 1px solid #cbd5e0; border-radius: 6px; font-size: 14px; }
    .form-group textarea { height: 100px; resize: vertical; }
    .success { background: #f0fff4; border: 1px solid #9ae6b4; padding: 16px; border-radius: 8px; color: #276749; margin-bottom: 20px; }
    .error-msg { background: #fff5f5; border: 1px solid #feb2b2; padding: 16px; border-radius: 8px; color: #c53030; margin-bottom: 20px; }
    footer { text-align: center; padding: 30px; color: #a0aec0; font-size: 13px; margin-top: 40px; }
  </style>
</head>
<body>
  <header>
    <h1>💼 JobBoard</h1>
    <nav>
      <a href="/">Home</a>
      <a href="/jobs">All Jobs</a>
      <a href="/stats">Stats</a>
    </nav>
  </header>
  <div class="container">${body}</div>
  <footer>JobBoard © 2026 | Built with Flask + Express on AWS</footer>
</body>
</html>`;

// Home Page
app.get('/', async (req, res) => {
  try {
    const [jobsRes, statsRes] = await Promise.all([
      axios.get(`${BACKEND_URL}/api/jobs`),
      axios.get(`${BACKEND_URL}/api/stats`)
    ]);
    const { jobs } = jobsRes.data;
    const stats = statsRes.data;

    const statCards = `
      <div class="stats">
        <div class="stat-card"><h3>${stats.total_jobs}</h3><p>Total Jobs</p></div>
        ${Object.entries(stats.by_type).map(([k, v]) =>
          `<div class="stat-card"><h3>${v}</h3><p>${k}</p></div>`).join('')}
      </div>`;

    const searchBar = `
      <form class="search-bar" action="/jobs" method="get">
        <input name="q" placeholder="Search by title, company or skill..." />
        <input name="location" placeholder="Location..." />
        <select name="type">
          <option value="">All Types</option>
          <option>Full-time</option>
          <option>Remote</option>
          <option>Hybrid</option>
        </select>
        <button type="submit">🔍 Search</button>
      </form>`;

    const jobCards = jobs.slice(0, 3).map(j => jobCard(j)).join('');

    res.send(html('Home', `
      ${statCards}
      ${searchBar}
      <h2 style="margin-bottom:16px;">Latest Jobs</h2>
      ${jobCards}
      <div style="text-align:center;margin-top:20px;">
        <a href="/jobs" class="btn btn-primary">View All Jobs →</a>
      </div>`));
  } catch (err) {
    res.send(html('Error', `<div class="error-msg">Backend unavailable: ${err.message}</div>`));
  }
});

// All Jobs / Search
app.get('/jobs', async (req, res) => {
  try {
    const { q = '', location = '', type = '' } = req.query;
    const params = new URLSearchParams({ q, location, type }).toString();
    const response = await axios.get(`${BACKEND_URL}/api/jobs/search?${params}`);
    const { jobs, total } = response.data;

    const searchBar = `
      <form class="search-bar" action="/jobs" method="get">
        <input name="q" value="${q}" placeholder="Search title, company, skill..." />
        <input name="location" value="${location}" placeholder="Location..." />
        <select name="type">
          <option value="">All Types</option>
          <option ${type === 'Full-time' ? 'selected' : ''}>Full-time</option>
          <option ${type === 'Remote' ? 'selected' : ''}>Remote</option>
          <option ${type === 'Hybrid' ? 'selected' : ''}>Hybrid</option>
        </select>
        <button type="submit">🔍 Search</button>
      </form>`;

    res.send(html('Jobs', `
      ${searchBar}
      <p style="margin-bottom:16px;color:#718096;">${total} job(s) found</p>
      ${jobs.length ? jobs.map(j => jobCard(j)).join('') : '<p>No jobs found.</p>'}`));
  } catch (err) {
    res.send(html('Error', `<div class="error-msg">${err.message}</div>`));
  }
});

// Job Detail
app.get('/jobs/:id', async (req, res) => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/jobs/${req.params.id}`);
    const j = response.data;
    res.send(html(j.title, `
      <div class="job-card">
        <h2>${j.title}</h2>
        <div class="job-meta">
          <span>🏢 ${j.company}</span>
          <span>📍 ${j.location}</span>
          <span>📅 ${j.posted}</span>
        </div>
        <span class="badge ${j.type.toLowerCase()}">${j.type}</span>
        <p style="margin:14px 0;">${j.description}</p>
        <div class="skills">${j.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}</div>
        <p class="salary" style="margin-top:10px;">💰 ${j.salary}</p>
        <div class="actions">
          <a href="/apply/${j.id}" class="btn btn-primary">Apply Now</a>
          <a href="/jobs" class="btn btn-outline">← Back</a>
        </div>
      </div>`));
  } catch (err) {
    res.send(html('Not Found', `<div class="error-msg">Job not found.</div>`));
  }
});

// Apply Page
app.get('/apply/:id', async (req, res) => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/jobs/${req.params.id}`);
    const j = response.data;
    res.send(html('Apply', `
      <div class="apply-form">
        <h2>Apply for: ${j.title} @ ${j.company}</h2>
        <form action="/apply/${j.id}" method="post">
          <div class="form-group"><label>Full Name</label><input name="name" required/></div>
          <div class="form-group"><label>Email</label><input name="email" type="email" required/></div>
          <div class="form-group"><label>Phone</label><input name="phone"/></div>
          <div class="form-group"><label>Cover Letter</label><textarea name="cover"></textarea></div>
          <button type="submit" class="btn btn-primary">Submit Application</button>
        </form>
      </div>`));
  } catch (err) {
    res.send(html('Error', `<div class="error-msg">Job not found.</div>`));
  }
});

// Apply POST
app.post('/apply/:id', async (req, res) => {
  try {
    const { name, email, phone, cover } = req.body;
    await axios.post(`${BACKEND_URL}/api/apply`, {
      job_id: parseInt(req.params.id), name, email, phone, cover
    });
    res.send(html('Applied!', `
      <div class="success">✅ Application submitted successfully! We'll contact you at <strong>${email}</strong>.</div>
      <a href="/jobs" class="btn btn-primary">Browse More Jobs</a>`));
  } catch (err) {
    res.send(html('Error', `<div class="error-msg">Submission failed: ${err.message}</div>`));
  }
});

// Stats Page
app.get('/stats', async (req, res) => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/stats`);
    const s = response.data;
    res.send(html('Stats', `
      <h2 style="margin-bottom:20px;">📊 Job Market Stats</h2>
      <div class="stats">
        <div class="stat-card"><h3>${s.total_jobs}</h3><p>Total Listings</p></div>
        ${Object.entries(s.by_type).map(([k, v]) =>
          `<div class="stat-card"><h3>${v}</h3><p>${k}</p></div>`).join('')}
      </div>
      <h3 style="margin:24px 0 12px;">By City</h3>
      <div class="stats">
        ${Object.entries(s.by_city).map(([k, v]) =>
          `<div class="stat-card"><h3>${v}</h3><p>${k}</p></div>`).join('')}
      </div>`));
  } catch (err) {
    res.send(html('Error', `<div class="error-msg">${err.message}</div>`));
  }
});

function jobCard(j) {
  const badgeClass = j.type === 'Remote' ? 'remote' : j.type === 'Hybrid' ? 'hybrid' : '';
  return `
    <div class="job-card">
      <h2>${j.title}</h2>
      <div class="job-meta">
        <span>🏢 ${j.company}</span>
        <span>📍 ${j.location}</span>
        <span>📅 ${j.posted}</span>
      </div>
      <span class="badge ${badgeClass}">${j.type}</span>
      <div class="skills">${j.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}</div>
      <p class="salary">💰 ${j.salary}</p>
      <div class="actions">
        <a href="/jobs/${j.id}" class="btn btn-primary">View Details</a>
        <a href="/apply/${j.id}" class="btn btn-outline">Quick Apply</a>
      </div>
    </div>`;
}

app.listen(3000, () => console.log('Express frontend running on port 3000'));