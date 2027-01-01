ROLE_COURSES = {
"AI Engineer":[
("Python for Everybody","Python","Beginner","Free / Paid","https://www.coursera.org/specializations/python"),
("Machine Learning Specialization","Machine Learning","Intermediate","Paid / audit options","https://www.coursera.org/specializations/machine-learning-introduction"),
("Generative AI learning resources","Generative AI","Intermediate","Free resources","https://www.youtube.com/results?search_query=generative+AI+course+for+beginners")],
"Data Analyst":[
("Google Data Analytics Certificate","SQL, spreadsheets, analytics","Beginner","Paid / financial aid","https://www.coursera.org/professional-certificates/google-data-analytics"),
("SQL learning resources","SQL","Beginner","Free resources","https://www.youtube.com/results?search_query=SQL+course+for+beginners"),
("Microsoft Power BI Learning","Power BI, dashboards","Beginner","Free","https://learn.microsoft.com/en-us/training/powerplatform/power-bi/")],
"Data Scientist":[
("Python for Everybody","Python","Beginner","Free / Paid","https://www.coursera.org/specializations/python"),
("Machine Learning Specialization","Machine Learning","Intermediate","Paid / audit options","https://www.coursera.org/specializations/machine-learning-introduction"),
("Statistics learning resources","Statistics, probability","Beginner","Free resources","https://www.youtube.com/results?search_query=statistics+for+data+science")],
"Full-Stack Developer":[
("The Odin Project","HTML, CSS, JavaScript","Beginner","Free","https://www.theodinproject.com/"),
("Full Stack Open","React, Node.js, APIs","Intermediate","Free","https://fullstackopen.com/en/"),
("SQL learning resources","SQL, databases","Beginner","Free resources","https://www.youtube.com/results?search_query=SQL+full+course")],
"Frontend Developer":[
("Meta Front-End Developer","HTML, CSS, JavaScript, React","Beginner","Paid / financial aid","https://www.coursera.org/professional-certificates/meta-front-end-developer"),
("The Odin Project","HTML, CSS, JavaScript","Beginner","Free","https://www.theodinproject.com/"),
("React Learn","React","Intermediate","Free","https://react.dev/learn")],
"Backend Developer":[
("FastAPI Tutorial","Python, REST APIs","Intermediate","Free","https://fastapi.tiangolo.com/tutorial/"),
("IBM Back-End Development","Python, APIs, databases","Beginner","Paid / financial aid","https://www.coursera.org/professional-certificates/ibm-backend-development"),
("SQL learning resources","SQL, databases","Beginner","Free resources","https://www.youtube.com/results?search_query=SQL+full+course")],
"Python Developer":[
("Python Official Tutorial","Python","Beginner","Free","https://docs.python.org/3/tutorial/"),
("Python for Everybody","Python, programming","Beginner","Free / Paid","https://www.coursera.org/specializations/python"),
("Python project tutorials","Python projects","Intermediate","Free resources","https://www.youtube.com/results?search_query=python+projects+course")],
"Java Developer":[
("Dev.java Learn","Java","Beginner","Free","https://dev.java/learn/"),
("Spring Guides","Java, Spring Boot","Intermediate","Free","https://spring.io/guides"),
("Java programming course","Java, OOP","Beginner","Free resources","https://www.youtube.com/results?search_query=java+programming+full+course")],
"Software Engineer":[
("CS50 Introduction to Computer Science","Programming, algorithms","Beginner","Free","https://cs50.harvard.edu/x/"),
("GitHub Skills","Git, GitHub","Beginner","Free","https://skills.github.com/"),
("Data Structures and Algorithms","DSA, problem solving","Intermediate","Free resources","https://www.youtube.com/results?search_query=data+structures+algorithms+course")],
"Cloud Engineer":[
("AWS Skill Builder","AWS, cloud computing","Beginner","Free / Paid","https://skillbuilder.aws/"),
("Microsoft Learn Azure","Azure, cloud","Beginner","Free","https://learn.microsoft.com/en-us/training/azure/"),
("Google Cloud Skills Boost","Google Cloud","Beginner","Free / Paid","https://www.cloudskillsboost.google/")],
"DevOps Engineer":[
("Docker Getting Started","Docker, containers","Beginner","Free","https://docs.docker.com/get-started/"),
("Kubernetes Basics","Kubernetes","Intermediate","Free","https://kubernetes.io/docs/tutorials/kubernetes-basics/"),
("GitHub Actions","CI/CD, automation","Intermediate","Free","https://docs.github.com/en/actions")],
"Cybersecurity Analyst":[
("Cisco Networking Academy","Networking, security","Beginner","Free courses available","https://www.netacad.com/"),
("Google Cybersecurity Certificate","Cybersecurity, Linux, networks","Beginner","Paid / financial aid","https://www.coursera.org/professional-certificates/google-cybersecurity"),
("TryHackMe","Security fundamentals","Beginner","Free / Paid","https://tryhackme.com/")]
}

def all_courses():
    out=[]
    for role, items in ROLE_COURSES.items():
        for idx,(title,skills,level,price,url) in enumerate(items,1):
            out.append({"id":role.lower().replace(" ","-")+f"-{idx}",
                        "role":role,"title":title,"skills":skills,
                        "level":level,"price":price,"url":url,
                        "provider":url.split("/")[2].replace("www.","")})
    return out
