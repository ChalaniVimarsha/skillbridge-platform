# SkillBridge 🇱🇰
### SE3090 · Software Engineering Frameworks — Assignment 2 (Mini Hackathon)

**Repository:** [https://github.com/ChalaniVimarsha/skillbridge-platform](https://github.com/ChalaniVimarsha/skillbridge-platform)  
**Original team repository:** [https://github.com/mrbhanukab/SkillBridge](https://github.com/mrbhanukab/SkillBridge)  
**Deployed Application:** [https://skillbridge-lk.vercel.app](https://skillbridge-lk.vercel.app)

---

## 1. Project Overview & Sri Lankan Problem Statement
In Sri Lanka's tech ecosystem, job seekers and fresh graduates struggle with fragmented job listings across disparate platforms. HR teams at leading software firms (e.g. WSO2, Sysco LABS, Virtusa) spend countless hours manually evaluating un-targeted resumes.

**SkillBridge** provides an automated AI-powered solution:
1. **Automated AI Job Scraper & Aggregator:** Normalizes tech job openings across Sri Lanka (Colombo, Kandy, Galle, Remote LK) with salary benchmarks in LKR/USD.
2. **OpenRouter & AIML API CV Matcher:** Evaluates candidate CV text against Sri Lankan industry expectations, outputting a match score, key strengths, and missing skill gaps.
3. **Validated Application Engine:** Ensures applicant details (LK phone formats `+94`, valid emails, experience levels) are sanitized and delivered smoothly.

---

## 2. Team Members & Contributions

| Member | Role | Main Responsibilities & Deliverables |
| :--- | :--- | :--- |
| **Ahamed AAH** | AI Engine & API Specialist | Built OpenRouter & AIML API integration (`/lib/openrouter.js`), CV analysis endpoint (`/api/analyze-cv`), job scraper engine (`/api/jobs/scrape`), and application handler (`/api/applications`). |
| **Gamage MGCV** | UI & Frontend Architect | Built the responsive main interface (`app/page.js`), Sri Lanka Problem Hub, glassmorphic layout, global dark theme styles, and navigation bar. |
| **Premaratne BB** | Database & Backend Engineer | Created the cached MongoDB connection (`lib/mongodb.js`), Job & Application Mongoose schemas (`models/`), data seeder, and search/filter API (`/api/jobs`). |
| **Kajananan K** | Forms, Validation & Deployment | Created the CV upload form (`components/CvUploadForm.js`), job apply modal with Sri Lanka phone/email validation (`components/JobApplyModal.js`), and Vercel deployment setup. |

---

## 3. Technologies Used

- **Framework:** Next.js 14 (App Router, Serverless API Routes)
- **Language & Styling:** JavaScript (ES6+), Vanilla CSS (Flexbox / Grid)
- **Database:** MongoDB & Mongoose (with in-memory fallback for local demonstration)
- **AI APIs:** AIML API / OpenRouter API (`meta-llama/llama-3-70b-instruct` / `Mistral-7B`) for CV evaluation and job parsing
- **Icons:** Lucide React
- **Deployment:** Vercel

---

## 4. Local Installation & Execution

```bash
# 1. Clone the repository
git clone https://github.com/ChalaniVimarsha/skillbridge-platform.git
cd skillbridge-platform

# 2. Install dependencies
npm install

# 3. Create a .env.local file with your own MongoDB and AI API keys
#    (see lib/mongodb.js and lib/openrouter.js for the variable names)

# 4. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> API keys and database credentials are not included in this repository. Use your own.

---

## 5. Academic Context
Year 3 Semester 1 – SLIIT university team project (SE3090 Software Engineering Frameworks, Assignment 2 – Mini Hackathon).