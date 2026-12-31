import os, tempfile, unittest, io
from unittest.mock import patch
import pymupdf, docx
from fastapi.testclient import TestClient

tmp = tempfile.TemporaryDirectory()
os.environ.update(
    SQLITE_PATH=tmp.name + "/test.db",
    DATABASE_URL="",
    SUPABASE_URL="",
    GROQ_API_KEY="",
    SMTP_HOST="",
    RENDER="",
)
from backend.main import app


class Workflow(unittest.TestCase):
    def test_flow(self):
        with TestClient(app) as c:

            def login(name, action="signup"):
                return {
                    "Authorization": "Bearer "
                    + c.post(
                        "/api/auth/" + action,
                        json=dict(
                            email=name + "@example.org", password="local-test-account"
                        ),
                    ).json()["token"]
                }

            self.assertEqual(c.get("/api/jobs").status_code, 401)
            a = login("first")
            b = login("second")
            j = (
                "/api/jobs/"
                + c.post(
                    "/api/jobs",
                    headers=a,
                    json=dict(title="Data analyst", jd="SQL Excel Tableau"),
                ).json()["id"]
            )
            self.assertEqual(c.post(j + "/review", headers=b, json={}).status_code, 404)
            self.assertEqual(
                c.post(j + "/demo", headers=a, json=list(range(20))).json()["added"], 20
            )
            self.assertEqual(
                c.post(j + "/demo", headers=a, json=[0]).json()["added"], 0
            )
            doc = docx.Document()
            doc.add_paragraph("Sample Two")
            doc.add_paragraph("SQL Excel")
            buf = io.BytesIO()
            doc.save(buf)
            pdf = pymupdf.open()
            pdf.new_page().insert_text((50, 50), "Sample One\nPython SQL Excel")
            files = [
                ("a.pdf", pdf.tobytes()),
                ("b.docx", buf.getvalue()),
                ("c.csv", b"name,skills\nSample Three,Python"),
                ("d.txt", b"Sample Four\nReact JavaScript"),
                ("bad.txt", b""),
            ]
            r = c.post(
                j + "/upload", headers=a, files=[("files", x) for x in files]
            ).json()
            self.assertEqual(r["added"], 4, r)
            self.assertTrue(r["errors"])

            def review(**kw):
                return c.post(j + "/review", headers=a, json=kw).json()["people"]

            rows = review()
            self.assertEqual(len(rows), 24)
            for mode, key in [({}, "combined"), ({"match_only": True}, "match"), ({"semantic": True}, "semantic")]:
                ranked = review(**mode)
                self.assertEqual([x["score"] for x in ranked], sorted((x[key] for x in ranked), reverse=True))
                for x in ranked:
                    self.assertEqual(len(x["messages"]), 6)
                    self.assertAlmostEqual(x["combined"], 0.6*x["match"] + 0.4*x["interest"])
            self.assertIn("SQL", rows[0]["yes"])
            blind = review(blind=True)
            self.assertTrue(
                all(
                    not (p["resume"] or p["email"] or p["notes"])
                    and p["name"].startswith("Applicant")
                    for p in blind
                )
            )
            result = c.post(
                j + "/ask",
                headers=a,
                json={"query": "Top 3 with Python and SQL", "blind": True},
            ).json()
            self.assertEqual(len(result["items"]), 3)
            self.assertTrue(
                all(
                    set(r["skills"]) == {"Python", "SQL"}
                    and r["name"].startswith("Applicant")
                    for r in result["items"]
                )
            )
            p = j + "/people/" + rows[0]["id"]
            interview = p + "/interview"
            self.assertEqual(c.get(interview,headers=b).status_code,404)
            record = c.get(interview,headers=a).json()
            self.assertEqual(len(record["guide"]),13)
            self.assertEqual(len(set(q["question"] for q in record["guide"])),13)
            probe=c.post(p+"/follow-up",headers=a,json=dict(question=record["guide"][0]["question"],answer="I fixed slow SQL queries using a database index")).json()["question"]
            self.assertIn("query plan",probe)
            record["answers"][0]="Optimized SQL <query> & measured latency."
            record["probes"][0]=probe
            record.update(index=2,elapsed=78,notes="Ask about testing",ratings=[4,0,3,0,0],link="https://meet.google.com/abc-defg-hij",meeting="2027-02-01T12:00:00Z")
            self.assertEqual(c.put(interview,headers=b,json=record).status_code,404)
            self.assertEqual(c.put(interview,headers=a,json={**record,"link":"javascript:void(0)"}).status_code,400)
            before_scores=[x["score"] for x in review()]
            self.assertEqual(c.put(interview,headers=a,json=record).json()["version"],1)
            self.assertEqual(c.put(interview,headers=a,json=record).status_code,409)
            stored=c.get(interview,headers=a).json()
            self.assertEqual(stored["answers"],record["answers"])
            self.assertEqual(stored["ratings"],record["ratings"])
            self.assertEqual(stored["elapsed"],78)
            self.assertEqual(review()[0]["interview"]["answered"],1)
            self.assertIsNone(review(blind=True)[0]["interview"])
            self.assertEqual(c.get(interview+"/report",headers=b).status_code,404)
            import base64
            self.assertIn("Optimized SQL",c.get(interview+"/summary",headers=a).json()["highlights"][0]["excerpt"])
            raw_pdf=base64.b64decode(c.get(interview+"/report",headers=a).json()["pdf"])
            with pymupdf.open(stream=raw_pdf,filetype="pdf") as report:
                content=" ".join(page.get_text() for page in report)
                self.assertIn("Optimized SQL",content)
                self.assertIn("Ask about testing",content)
                self.assertIn("13.",content)
            self.assertEqual(before_scores,[x["score"] for x in review()])
            stored.update(meeting="",complete=True)
            self.assertEqual(c.put(interview,headers=a,json=stored).json()["version"],2)
            self.assertEqual(c.get(interview,headers=a).json()["meeting"],"")
            with (
                patch.dict(os.environ, {"GROQ_API_KEY": "mock-test-only"}),
                patch("backend.main.httpx.post") as post,
            ):
                import json

                response = dict(
                    summary="Evidence",
                    skills=["SQL"],
                    questions=["a", "b", "c"],
                    messages=["one", "two", "three", "four", "five", "six"],
                )
                post.return_value.json.return_value = {
                    "usage": {"prompt_tokens": 100, "completion_tokens": 50},
                    "choices": [{"message": {"content": json.dumps(response)}}],
                }
                self.assertEqual(
                    c.post(p + "/insights", headers=a, json=dict(approved=True)).json()[
                        "messages"
                    ],
                    response["messages"],
                )
                self.assertEqual(
                    c.post(j + "/review", headers=a, json={}).json()["usage"]["calls"],
                    1,
                )
                post.return_value.json.return_value = {}
                self.assertEqual(
                    c.post(
                        p + "/insights", headers=a, json=dict(approved=True)
                    ).status_code,
                    502,
                )
            self.assertEqual(
                c.patch(
                    p,
                    headers=a,
                    json=dict(
                        stage="Interview", meeting="2027-02-01T12:00:00Z", saved=True
                    ),
                ).status_code,
                200,
            )
            self.assertEqual(review()[0]["stage"], "Interview")
            self.assertEqual(
                c.post(
                    p + "/insights", headers=a, json={"approved": False}
                ).status_code,
                403,
            )
            self.assertEqual(
                c.post(
                    p + "/email",
                    headers=a,
                    json=dict(
                        to="x@example.org", subject="Hi", message="Hi", approved=False
                    ),
                ).status_code,
                403,
            )
            self.assertEqual(c.delete(p, headers=b).status_code, 404)
            self.assertEqual(c.delete(p, headers=a).status_code, 200)
            self.assertEqual(len(review(query="Find Python engineers")), 23)
            c.post("/api/logout", headers=a)
            self.assertEqual(c.get("/api/jobs", headers=a).status_code, 401)
            a = login("first", "login")
            self.assertEqual(len(review()), 23)
            self.assertEqual(c.delete(j, headers=a).status_code, 200)
            self.assertEqual(c.get("/api/jobs", headers=a).json(), [])


from backend.main import rank_profile, assess, DEMO, demo, clean, vector, np

class TestRanking(unittest.TestCase):
    job = dict(title='Data Analyst',jd="Required: SQL\nPreferred: Python\nExperience: 4–7 years\nBachelor's degree")
    def evaluate(self, text, d=None, blind=False, similarity=0.72):
        a = assess(text,['SQL','Python'],similarity)
        return rank_profile(self.job,'',['SQL','Python'],text,d or {},a,blind)

    def test_weights_and_missing(self):
        x=self.evaluate("SQL analyst with 2 years of experience. B.Tech")
        self.assertEqual(x['match_parts'],{'Skills':67,'Role & background':72,'Experience':50,'Education':100})
        self.assertEqual(x['match'],69)
        y=self.evaluate('Python')
        self.assertEqual(y['match_parts']['Skills'],33)
        self.assertIsNone(y['match_parts']['Education'])
        self.assertIsNone(y['match_parts']['Experience'])
        self.assertEqual(y['signals']['Pay & location'],50)

    def test_simulation(self):
        x=self.evaluate("SQL",{"open_to_work":False})
        y=self.evaluate("SQL",{"availability":"Immediate","open_to_work":True})
        self.assertLess(x['interest'],y['interest'])
        self.assertEqual(len(x['messages']),6)
        self.assertIn('not considering',x['messages'][1])
        self.assertEqual(y['notice'],'Immediate')
        self.assertEqual(x['interest'],0)
        self.assertEqual(self.evaluate("SQL",blind=True)['messages'],[])

    def test_rounds(self):
        job=dict(title="Analyst",jd="Salary: 15–20 LPA\nLocation: Bangalore (Hybrid)")
        a=assess("SQL",["SQL"],0.75)
        for salary, expected in [("18 LPA",75),("25 LPA",25)]:
            x=rank_profile(job,"",["SQL"],"SQL",dict(expected_salary=salary,availability="1 month notice"),a,False)
            self.assertEqual(x["signals"]["Pay & location"],expected)
            self.assertEqual(len(x["messages"]),6)
            self.assertTrue(all(m.endswith("?") for m in x["messages"][::2]))
            self.assertIn(salary,x["messages"][3])
            self.assertIn("1 month",x["messages"][5])
            r,s,t=x["signals"].values()
            self.assertAlmostEqual(x["interest"],.4*r+.3*s+.3*t)
        x=self.evaluate("SQL")
        self.assertEqual(list(x["signals"].values())[1:],[50,50])
        self.assertNotIn("LPA",x["messages"][3])

    def test_demo_preferences(self):
        a=assess("SQL",["SQL"],0.75)
        job=dict(title="Analyst",jd="Location: Remote")
        remote=rank_profile(job,"",["SQL"],"SQL",DEMO[1],a,False)
        hybrid=rank_profile(job,"",["SQL"],"SQL",DEMO[0],a,False)
        self.assertIn("remote work",remote["messages"][3])
        self.assertGreater(remote["signals"]["Pay & location"],hybrid["signals"]["Pay & location"])
        self.assertIn("clarify",hybrid["messages"][5])

    def test_pool(self):
        scores=set()
        jd=vector(self.job['title']+'\n'+self.job['jd'])
        for i,d in enumerate(DEMO):
            name,text=demo(i)
            text=clean(text,name)
            x=self.evaluate(text,d,similarity=np.dot(vector(text),jd))
            for key in ['match','interest','combined']:
                self.assertTrue(0<=x[key]<=100)
            self.assertAlmostEqual(x['combined'],.6*x['match']+.4*x['interest'])
            scores.add(x['interest'])
        self.assertGreater(len(scores),2)


if __name__ == "__main__":
    unittest.main()
