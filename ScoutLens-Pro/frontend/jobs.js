export const jobs = [
  [
    "Senior Machine Learning Engineer",
    "4–7 years",
    "Bangalore (Hybrid)",
    "Python, NLP, PyTorch, Transformers, FastAPI",
    "AWS, Docker, MLOps",
    "Build conversational models and deploy inference services.",
  ],
  [
    "Backend Engineer",
    "2–5 years",
    "Hyderabad",
    "Python, SQL, REST APIs",
    "Docker, AWS",
    "Build reliable services and improve query performance.",
  ],
  [
    "Frontend Developer",
    "1–3 years",
    "Remote",
    "React, JavaScript, HTML, CSS",
    "TypeScript, Git",
    "Build accessible interfaces and reusable components.",
  ],
  [
    "Data Analyst",
    "0–2 years",
    "Mumbai",
    "SQL, Excel, Python",
    "Power BI, Tableau",
    "Create weekly dashboards and investigate trends.",
  ],
  [
    "DevOps Engineer",
    "3–6 years",
    "Pune",
    "Linux, AWS, Docker, Kubernetes",
    "Terraform, CI/CD",
    "Manage cloud infrastructure and automate releases.",
  ],
  [
    "Product Designer",
    "2–4 years",
    "Remote",
    "Figma, Prototyping, User Research",
    "Design Systems, Adobe XD",
    "Test prototypes with users and refine product flows.",
  ],
];
export function job(j) {
  return (
    j[0] +
    "\n" +
    j[5] +
    "\nRequired: " +
    j[3] +
    "\nPreferred: " +
    j[4] +
    "\nExperience: " +
    j[1] +
    "   |   Location: " +
    j[2]
  );
}
