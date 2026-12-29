import csv, io, json, re, zipfile
from pathlib import Path
from functools import lru_cache
import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer
import pymupdf
from docx import Document

ROOT = Path(__file__).parent
DEMO = json.loads((ROOT / "candidates.json").read_text())
SKILLS = sorted(
    {s for c in DEMO for s in c["skills"]}
    | set(
        "Angular,Next.js,Express.js,Django,Flask,LLM,RAG,LangChain,LangGraph,OpenCV,Generative AI,Data Analysis,Data Science,GitHub,PowerPoint,Sales,Marketing,Recruiting,CRM,Communication,Leadership,Accounting,Product Management,UI,UX,Kotlin,Swift,Rust,Ruby,PHP,Flutter,Android,React Native,C,Oracle,Jenkins,DevOps,GitLab,Shell,Bash,Data Structures,Algorithms,Selenium,QA,Prompt Engineering".split(
            ","
        )
    )
)
ALIASES = {
    "JavaScript": ["JS"],
    "React": ["React.js", "ReactJS"],
    "Node.js": ["NodeJS", "Node JS"],
    "PostgreSQL": ["Postgres"],
    "Machine Learning": ["ML"],
    "AWS": ["Amazon Web Services"],
    "REST APIs": ["REST API", "RESTful"],
    "Kubernetes": ["K8s"],
    "Scikit-learn": ["sklearn"],
    "C++": ["CPP"],
    "LLM": ["LLMs", "large language models"],
    "NLP": ["natural language processing"],
}


def hit(text, s):
    words = [s] + ALIASES.get(s, [])
    return re.search(
        r"(?<![\w+#])(?:" + "|".join(re.escape(x) for x in words) + r")(?![\w+#])",
        text,
        0 if s in ("R", "Go", "C") else re.I,
    )


def detect(text):
    return [s for s in SKILLS if hit(text, s)]


def demo(i):
    d = DEMO[i]
    return d["name"], "\n".join(
        [
            d["name"],
            d["current_role"] + " at " + d["current_company"],
            d["location"],
            str(d["experience_years"]) + " years of experience",
            d["summary"],
            ", ".join(d["skills"]),
            d["education"],
            d["availability"],
        ]
    )


def read_file(name, raw):
    if len(raw) > 5000000:
        raise ValueError("Maximum 5 MB per file")
    ext = Path(name).suffix.lower()
    if ext == ".pdf":
        with pymupdf.open(stream=raw, filetype="pdf") as doc:
            if doc.needs_pass or len(doc) > 25:
                raise ValueError("Use an unlocked PDF up to 25 pages")
            text = "\n".join(p.get_text() for p in doc)
    elif ext == ".docx":
        with zipfile.ZipFile(io.BytesIO(raw)) as z:
            if sum(i.file_size for i in z.infolist()) > 30000000:
                raise ValueError("Document too large")
        d = Document(io.BytesIO(raw))
        text = "\n".join(
            [p.text for p in d.paragraphs]
            + [cell.text for t in d.tables for row in t.rows for cell in row.cells]
        )
    elif ext == ".txt":
        text = raw.decode("utf-8-sig")
    elif ext == ".csv":
        entries = []
        for row in csv.DictReader(io.StringIO(raw.decode("utf-8-sig"))):
            if len(entries) >= 100:
                raise ValueError("Maximum 100 rows")
            if not row.get("name") or not (row.get("skills") or row.get("resume")):
                raise ValueError("CSV needs name and skills or resume")
            entries.append(
                (
                    row["name"][:100],
                    "\n".join(
                        row.get(k) or ""
                        for k in ["name", "email", "role", "skills", "resume"]
                    ),
                )
            )
        if not entries:
            raise ValueError("CSV is empty")
        return entries
    else:
        raise ValueError("Choose PDF, DOCX, TXT or CSV")
    text = text.strip()
    if len(text) < 15 or "\x00" in text:
        raise ValueError("No readable text. Run OCR for scans.")
    first = text.splitlines()[0].strip()
    return [
        (
            first
            if 1 < len(first) < 48
            and not re.search(r"@|resume|curriculum vitae", first, re.I)
            else Path(name).stem[:100],
            text,
        )
    ]


def clean(text, name):
    lines = [x.strip() for x in text.splitlines() if x.strip()]
    if lines and (
        lines[0].casefold() == name.casefold()
        or re.fullmatch(r"[A-Za-z .-]{2,40}", lines[0])
        and not detect(lines[0])
    ):
        lines = lines[1:]
    s = "\n".join(lines)
    s = re.sub(re.escape(name), "", s, flags=re.I) if name else s
    return re.sub(
        r"\S+@\S+|https?://\S+|www\.\S+|\+?\d[\d ()-]{8,}\d", "", s, flags=re.I
    )


@lru_cache(maxsize=1)
def model():
    tok = Tokenizer.from_file(str(ROOT / "model/tokenizer.json"))
    tok.enable_padding()
    tok.enable_truncation(max_length=256)
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 2
    return tok, ort.InferenceSession(
        str(ROOT / "model/model_quantized.onnx"),
        opts,
        providers=["CPUExecutionProvider"],
    )


def embed(strings):
    tok, net = model()
    vectors = []
    for i in range(0, len(strings), 8):
        tokens = tok.encode_batch(strings[i : i + 8])
        ids = np.array([e.ids for e in tokens], dtype=np.int64)
        mask = np.array([e.attention_mask for e in tokens], dtype=np.int64)
        hidden = net.run(
            None,
            dict(input_ids=ids, attention_mask=mask, token_type_ids=np.zeros_like(ids)),
        )[0]
        vec = (hidden * mask[:, :, None]).sum(1) / mask.sum(1, keepdims=True).clip(1)
        vectors.extend(
            vec / np.maximum(np.linalg.norm(vec, axis=1, keepdims=True), 1e-8)
        )
    return np.array(vectors)


def vector(text):
    words = text.split()
    parts = [
        " ".join(words[i : i + 135]) for i in range(0, min(len(words), 2160), 135)
    ] or [""]
    v = embed(parts).mean(axis=0)
    return np.round(v / max(np.linalg.norm(v), 1e-8), 7).tolist()


def assess(text, skills, similarity):
    evidence = {}
    for s in skills:
        m = hit(text, s)
        if m:
            start = text.rfind("\n", 0, m.start()) + 1
            end = text.find("\n", m.end())
            evidence[s] = text[
                max(start, m.start() - 110) : min(
                    end if end != -1 else len(text), m.end() + 130
                )
            ].strip()
    yes = list(evidence)
    no = [s for s in skills if s not in evidence]
    coverage = round(len(yes) * 100 / len(skills)) if skills else None
    semantic = round(100 * max(0, min(1, similarity)))
    score = round(0.65 * coverage + 0.35 * semantic) if skills else semantic
    questions = [
        "Describe a project where you used "
        + (yes or skills or ["your core skills"])[0]
        + ". What did you own?",
        "What experience do you have with " + no[0] + "?"
        if no
        else "What trade-off did you make in that project?",
        "How did you measure whether your solution worked?",
    ]
    return dict(
        yes=yes,
        no=no,
        evidence=evidence,
        coverage=coverage,
        semantic=semantic,
        score=score,
        questions=questions,
    )
