// File name -> subject and type. Returns "" when unsure.
const norm = (s) => " " + s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").replace(/\blab\b/g, "laboratory").trim() + " ";
const short = (n) => norm(n).trim().split(" ").filter((w) => !["and", "of", "to", "in", "laboratory"].includes(w)).map((w) => w[0]).join("") + (/laboratory/i.test(n) ? "l" : "");

export function guessSubject(file, names) {
  const f = norm(file.replace(/\.[^.]+$/, ""));
  const full = names.filter((n) => f.includes(norm(n))).sort((a, b) => b.length - a.length);
  if (full.length) return full[0];
  const lab = f.includes(" laboratory ");
  const hit = names.filter((n) => !lab || /laboratory/i.test(n)).filter((n) => {
    const s = short(n), base = s.replace(/l$/, ""), isLab = /laboratory/i.test(n);
    const keys = [s, ...(/database/i.test(n) ? [...(isLab ? ["dbmsl", ...(lab ? ["dbms"] : [])] : ["dbms"])] : [])];
    return keys.some((k) => k.length > 1 && f.includes(" " + k + " ")) || (lab && isLab && base.length > 1 && f.includes(" " + base + " "));
  });
  return hit.length === 1 ? hit[0] : "";
}

export function guessType(file) {
  const f = norm(file);
  if (/ syllabus /.test(f)) return "Syllabus";
  if (/ (imp|important) /.test(f)) return "Important Questions";
  if (/ (pyq|pyqs|qp|question paper|question papers|insem|endsem) /.test(f)) return "Question Papers";
  if (/ notes? /.test(f)) return "Notes";
  return "";
}
