import re
from .knowledge_base import ROLE_SKILLS

ALIASES = {
 "JavaScript":["javascript","java script"],
 "Machine Learning":["machine learning","ml"],
 "Deep Learning":["deep learning","neural network"],
 "Generative AI":["generative ai","gen ai","llm","large language model"],
 "REST API":["rest api","restful api","web api"],
 "Data Visualization":["data visualization","visualization","charts"],
 "Responsive Design":["responsive design","media query"],
 "OOP":["oop","object oriented","object-oriented"],
 "CI/CD":["ci/cd","continuous integration","continuous deployment"],
 "Cloud Computing":["cloud computing","cloud services"],
 "Security Fundamentals":["cyber security","cybersecurity","information security"]
}

def normalize(value):
    return re.sub(r"[^a-z0-9+#. ]+", " ", value.lower())

def analyze_syllabus(text, role):
    if role not in ROLE_SKILLS:
        raise ValueError("Unsupported career role")
    source = normalize(text)
    covered, partial, missing, details = [], [], [], []
    for skill in ROLE_SKILLS[role]:
        terms = ALIASES.get(skill, [skill.lower()])
        found = any(term in source for term in terms)
        if found:
            status = "Covered"; covered.append(skill)
        else:
            words = [w for w in re.findall(r"[a-z]+", skill.lower()) if len(w) > 3]
            if words and any(w in source for w in words):
                status = "Partial"; partial.append(skill)
            else:
                status = "Missing"; missing.append(skill)
        details.append({"skill":skill,"status":status})
    total = max(1, len(details))
    score = round((len(covered) + 0.5 * len(partial)) / total * 100)
    return {"role":role,"coverage":score,"total_skills":len(details),
            "covered_count":len(covered),"partial_count":len(partial),
            "missing_count":len(missing),"covered":covered,"partial":partial,
            "missing":missing,"skill_results":details,
            "note":"Keyword-based MVP analysis. Review results manually; this is not semantic RAG."}
