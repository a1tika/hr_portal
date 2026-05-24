from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.job import Job
from app.models.user import User
from app.utils.security import hash_password

SEED_USERS = [
    {
        "email": "admin@test.com",
        "password": "Admin@1234",
        "full_name": "HR Admin",
        "role": "hr",
        "phone": "+1234567890",
    },
    {
        "email": "user@test.com",
        "password": "User@1234",
        "full_name": "Test Candidate",
        "role": "candidate",
        "phone": "+0987654321",
    },
]

SEED_JOBS = [
    {
        "title": "Senior Software Engineer",
        "description": "We are looking for an experienced software engineer to join our backend team. You will design and build scalable APIs, mentor junior developers, and contribute to architectural decisions. Requirements: 5+ years of experience with Python or Go, strong understanding of distributed systems, and experience with cloud platforms (AWS/GCP).",
        "department": "Engineering",
        "location": "San Francisco, CA",
        "employment_type": "full_time",
        "salary_min": 150000,
        "salary_max": 200000,
    },
    {
        "title": "Product Designer",
        "description": "Join our design team to create intuitive and beautiful user experiences. You will work closely with product managers and engineers to ship features that delight users. Requirements: 3+ years of product design experience, proficiency in Figma, and a strong portfolio demonstrating user-centered design.",
        "department": "Design",
        "location": "New York, NY",
        "employment_type": "full_time",
        "salary_min": 120000,
        "salary_max": 160000,
    },
    {
        "title": "Data Analyst Intern",
        "description": "A 6-month internship opportunity in our data analytics team. You will assist in building dashboards, running SQL queries, and presenting insights to stakeholders. Requirements: currently pursuing a degree in Statistics, Computer Science, or related field. Familiarity with SQL and Python is a plus.",
        "department": "Data",
        "location": "Remote",
        "employment_type": "internship",
        "salary_min": 30000,
        "salary_max": 40000,
    },
    {
        "title": "DevOps Engineer",
        "description": "We need a DevOps engineer to manage our cloud infrastructure and CI/CD pipelines. You will work on automating deployments, improving monitoring, and ensuring high availability. Requirements: experience with Docker, Kubernetes, Terraform, and at least one major cloud provider.",
        "department": "Engineering",
        "location": "Austin, TX",
        "employment_type": "full_time",
        "salary_min": 130000,
        "salary_max": 180000,
    },
    {
        "title": "Marketing Coordinator",
        "description": "Support the marketing team with campaign planning, social media management, and content creation. This is a part-time role ideal for someone looking to grow their marketing career. Requirements: strong writing skills, familiarity with social media platforms, and basic knowledge of marketing analytics tools.",
        "department": "Marketing",
        "location": "Chicago, IL",
        "employment_type": "part_time",
        "salary_min": 35000,
        "salary_max": 50000,
    },
]


def seed_database():
    db: Session = SessionLocal()
    try:
        existing = db.query(User).filter(User.email == "admin@test.com").first()
        if existing:
            print("Database already seeded, skipping.")
            return

        hr_user = None
        for user_data in SEED_USERS:
            user = User(
                email=user_data["email"],
                password_hash=hash_password(user_data["password"]),
                full_name=user_data["full_name"],
                role=user_data["role"],
                phone=user_data["phone"],
            )
            db.add(user)
            db.flush()
            if user_data["role"] == "hr":
                hr_user = user

        for job_data in SEED_JOBS:
            job = Job(**job_data, created_by=hr_user.id)
            db.add(job)

        db.commit()
        print("Database seeded successfully.")
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
