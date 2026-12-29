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
            with (
                patch.dict(os.environ, {"GROQ_API_KEY": "mock-test-only"}),
                patch("backend.main.httpx.post") as post,
            ):
                import json

                response = dict(
                    summary="Evidence",
                    skills=["SQL"],
                    questions=["a", "b", "c"],
                    messages=["one", "two", "three"],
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


if __name__ == "__main__":
    unittest.main()
