from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Sample Data
jobs = [
    {
        "id": 1,
        "title": "Backend Developer",
        "company": "TechCorp India",
        "location": "Pune, Maharashtra",
        "type": "Full-time",
        "salary": "₹8-12 LPA",
        "skills": ["Python", "Flask", "PostgreSQL"],
        "posted": "2026-03-20",
        "description": "We are looking for a skilled backend developer to build scalable APIs."
    },
    {
        "id": 2,
        "title": "Frontend Engineer",
        "company": "StartupHub",
        "location": "Mumbai, Maharashtra",
        "type": "Remote",
        "salary": "₹6-10 LPA",
        "skills": ["React", "Node.js", "CSS"],
        "posted": "2026-03-21",
        "description": "Join our team to build beautiful, responsive web applications."
    },
    {
        "id": 3,
        "title": "DevOps Engineer",
        "company": "CloudSystems",
        "location": "Bangalore, Karnataka",
        "type": "Full-time",
        "salary": "₹12-18 LPA",
        "skills": ["AWS", "Docker", "Kubernetes"],
        "posted": "2026-03-22",
        "description": "Manage cloud infrastructure and CI/CD pipelines for our platform."
    },
    {
        "id": 4,
        "title": "Full Stack Developer",
        "company": "Innovatech",
        "location": "Hyderabad, Telangana",
        "type": "Hybrid",
        "salary": "₹10-15 LPA",
        "skills": ["Python", "React", "MongoDB"],
        "posted": "2026-03-23",
        "description": "Build end-to-end features for our SaaS product used by 50k+ users."
    },
    {
        "id": 5,
        "title": "Data Engineer",
        "company": "DataMinds",
        "location": "Chennai, Tamil Nadu",
        "type": "Full-time",
        "salary": "₹9-14 LPA",
        "skills": ["Python", "Spark", "Airflow", "AWS"],
        "posted": "2026-03-24",
        "description": "Design and maintain data pipelines for analytics and ML workloads."
    }
]

@app.route('/')
def home():
    return jsonify({
        "app": "JobBoard API",
        "version": "1.0.0",
        "status": "running",
        "timestamp": datetime.now().isoformat(),
        "endpoints": ["/api/jobs", "/api/jobs/<id>", "/api/jobs/search?q="]
    })

@app.route('/api/jobs', methods=['GET'])
def get_jobs():
    return jsonify({
        "total": len(jobs),
        "jobs": jobs
    })

@app.route('/api/jobs/<int:job_id>', methods=['GET'])
def get_job(job_id):
    job = next((j for j in jobs if j["id"] == job_id), None)
    if not job:
        return jsonify({"error": "Job not found"}), 404
    return jsonify(job)

@app.route('/api/jobs/search', methods=['GET'])
def search_jobs():
    query = request.args.get('q', '').lower()
    location = request.args.get('location', '').lower()
    job_type = request.args.get('type', '').lower()

    results = jobs
    if query:
        results = [j for j in results if
                   query in j['title'].lower() or
                   query in j['company'].lower() or
                   any(query in s.lower() for s in j['skills'])]
    if location:
        results = [j for j in results if location in j['location'].lower()]
    if job_type:
        results = [j for j in results if job_type in j['type'].lower()]

    return jsonify({"total": len(results), "jobs": results})

@app.route('/api/apply', methods=['POST'])
def apply_job():
    data = request.get_json()
    if not data or not data.get('job_id') or not data.get('name') or not data.get('email'):
        return jsonify({"error": "job_id, name and email are required"}), 400
    return jsonify({
        "success": True,
        "message": f"Application submitted for job #{data['job_id']}",
        "applicant": data['name'],
        "timestamp": datetime.now().isoformat()
    }), 201

@app.route('/api/stats', methods=['GET'])
def stats():
    types = {}
    locations = {}
    for job in jobs:
        types[job['type']] = types.get(job['type'], 0) + 1
        city = job['location'].split(',')[0]
        locations[city] = locations.get(city, 0) + 1
    return jsonify({
        "total_jobs": len(jobs),
        "by_type": types,
        "by_city": locations
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)


