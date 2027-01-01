"""Usage : python3 outil.py import | synthese   (--dir pour un autre dossier)"""
import json, re, sys, hashlib, pathlib, collections, datetime
D = pathlib.Path(sys.argv[sys.argv.index("--dir")+1]) if "--dir" in sys.argv else pathlib.Path(__file__).parent
CODES = "mise_en_page zones_de_texte polices compatibilite formules verrouillage categories_lignes complexite instructions acces_fichier apercu_trompeur support autre".split()
NATURES = {"citation", "deduit", "non_precise"}
norm = lambda s: re.sub(r"\s+", " ", (s or "")).strip()
def load(f):
    p = D/f
    return [json.loads(l) for l in p.read_text(encoding="utf-8").splitlines() if l.strip()] if p.exists() else []
def dump(f, rows): (D/f).write_text("".join(json.dumps(r, ensure_ascii=False)+"\n" for r in rows), encoding="utf-8")

def champs(bloc):
    out, cle = {}, None
    for l in bloc.splitlines():
        m = re.match(r"\s*(FICHE|NICHE|BOUTIQUE|NOTE_FICHE|NOMBRE_AVIS|SELECTION|NOTE|DATE|TEXTE|REPONSE|REMARQUE)\s*:\s?(.*)", l)
        if m:
            cle = m[1]
            if cle in out: raise ValueError(f"champ {cle} en double : séparateur --- manquant ?")
            out[cle] = m[2]
        elif cle: out[cle] += "\n"+l
    return {k: v.strip() for k, v in out.items()}

def importer():
    avis, err, vus = load("avis.jsonl"), [], {}
    for a in avis: vus[(a["fiche"], a["sha"], a["date_avis"])] = a["id"]
    nouveaux = doublons = 0
    for f in sorted((D/"collecte").glob("*.txt")):
        tete = None
        for n, bloc in enumerate(re.split(r"(?m)^\s*-{3,}\s*$", f.read_text(encoding="utf-8")), 1):
            if not bloc.strip(): continue
            try:
                c = champs(bloc)
                if "FICHE" in c:
                    m = re.match(r"https://(?:www\.)?etsy\.com/(?:[\w-]+/)?listing/(\d+)", c["FICHE"])
                    tete = None
                    if not m: raise ValueError("URL de fiche Etsy invalide")
                    if c.get("NICHE") not in ("cv", "budget"): raise ValueError("NICHE doit être cv ou budget")
                    if not c.get("BOUTIQUE"): raise ValueError("BOUTIQUE manquante : indépendance non vérifiable")
                    tete = dict(c, id=m[1]); 
                    if "TEXTE" not in c: continue
                if not tete: raise ValueError("avis sans fiche valide au-dessus")
                t = c.get("TEXTE", "")
                if not t: raise ValueError("TEXTE vide")
                if c.get("NOTE") not in list("12345"): raise ValueError("NOTE absente ou hors de 1 à 5")
                if c.get("SELECTION") not in ("recent", "faible_note"): raise ValueError("SELECTION doit être recent ou faible_note")
                sha = hashlib.sha256(norm(t).lower().encode()).hexdigest()[:16]
                cle = (tete["id"], sha, c.get("DATE") or "non relevée")
                if cle in vus: doublons += 1; continue
                i = f"D{len(avis)+1:03}"; vus[cle] = i; nouveaux += 1
                avis.append(dict(id=i, niche=tete["NICHE"], fiche=tete["id"], url=tete["FICHE"].split("?")[0], boutique=tete["BOUTIQUE"],
                    note_fiche=tete.get("NOTE_FICHE"), nombre_avis=tete.get("NOMBRE_AVIS"), selection=c["SELECTION"], note=int(c["NOTE"]),
                    date_avis=c.get("DATE") or "non relevée", texte=t, reponse_vendeur=c.get("REPONSE", ""), remarque=c.get("REMARQUE", ""), sha=sha,
                    date_import=datetime.date.today().isoformat(), provenance="Avis Etsy consulté directement par l'utilisateur", fichier=f.name))
            except ValueError as e: err.append(f"{f.name}, bloc {n} : {e}")
    dump("avis.jsonl", avis)
    print(f"{nouveaux} ajoutés, {doublons} doublons ignorés, {len(err)} refusés"); print("\n".join(err)); return bool(err)

def controler(avis, ana):
    A, e, vus = {a["id"]: a for a in avis}, [], set()
    for x in ana:
        i = x.get("id"); a = A.get(i)
        if not a: e.append(f"{i} : avis inconnu"); continue
        if i in vus: e.append(f"{i} : analysé deux fois")
        vus.add(i)
        src = norm(a["texte"]); rep = norm(a["reponse_vendeur"])
        ok = lambda q, s: bool(norm(q)) and norm(q) in s
        if x.get("sentiment") not in ("positif", "mitige", "negatif"): e.append(f"{i} : sentiment invalide")
        for p in x.get("problemes", []):
            if p.get("code") not in CODES: e.append(f"{i} : code inconnu {p.get('code')}")
            if not ok(p.get("citation"), src): e.append(f"{i} : problème sans citation exacte")
            if p.get("gravite") not in (0, 1, 2, 3): e.append(f"{i} : gravité invalide")
        for k in ("attendu", "recu", "correction_vendeur"):
            v = x.get(k) or {}
            if v.get("nature") not in NATURES: e.append(f"{i} : {k} sans nature")
            elif v["nature"] == "citation" and not (ok(v.get("texte"), src) or (k == "correction_vendeur" and ok(v.get("texte"), rep))): e.append(f"{i} : {k} n'est pas une citation exacte")
        for k in ("demande_explicite", "achat_meilleur"):
            if x.get(k) and not ok(x[k], src): e.append(f"{i} : {k} n'est pas une citation exacte")
    return e + [f"{i} : pas encore analysé" for i in A if i not in vus]

def synthese():
    avis, ana = load("avis.jsonl"), load("analyses.jsonl")
    o = ["# Synthèse — phase 2", "", "Générée par `outil.py`. Chaque identifiant D renvoie au texte original dans `avis.jsonl`.", ""]
    if not avis:
        o += ["**Aucun avis collecté. Aucune conclusion possible.**"]; (D/"SYNTHESE.md").write_text("\n".join(o)+"\n", encoding="utf-8"); print("aucun avis"); return 0
    e = controler(avis, ana)
    if e: print("SYNTHÈSE BLOQUÉE\n"+"\n".join(e)); return 1
    X = {x["id"]: x for x in ana}
    cel = lambda s: norm(s).replace("|", "/")
    boutique = lambda a: norm(a["boutique"]).lower()
    for n, nom in (("cv", "CV Word"), ("budget", "Budget")):
        L = [a for a in avis if a["niche"] == n]; o += [f"## {nom}", ""]
        if not L: o += ["Aucun avis.", ""]; continue
        rec = [a for a in L if a["selection"] == "recent"]; pb = [a for a in rec if X[a["id"]]["problemes"]]
        o += [f"{len(L)} avis, {len({a['fiche'] for a in L})} fiches, {len({boutique(a) for a in L})} boutiques. "
              f"Parmi les {len(rec)} avis récents, {len(pb)} signalent un problème.", ""]
        o += ["### Plaintes directement vérifiées", "", "| Problème | Boutiques | Avis distincts | Gravité max. | Statut | Preuves |", "|---|---|---|---|---|---|"]
        g = collections.defaultdict(list)
        for a in L:
            for p in X[a["id"]]["problemes"]: g[p["code"]].append((a, p))
        for c, v in sorted(g.items(), key=lambda t: (-len({boutique(a) for a, _ in t[1]}), t[0])):
            # un même texte ou un même acheteur signalé ne crée pas une boutique de plus
            vu, uniq = set(), []
            for a, p in v:
                k = X[a["id"]].get("meme_acheteur_que") or a["sha"]
                cles = {a["sha"], a["id"], k}
                if cles & vu: continue
                vu |= cles; uniq.append(a)
            b = len({boutique(a) for a in uniq}); s = "récurrent" if b >= 5 else "à confirmer" if b >= 3 else "isolé"
            o.append(f"| {c} | {b} | {len(uniq)} | {max(p['gravite'] for _, p in v)} | {s} | {', '.join(dict.fromkeys(a['id'] for a, _ in v))} |")
        o += ["", "### Détail des plaintes", "", "| Avis | Code | Citation | Attendu | Reçu | Correction du vendeur | Solutions annoncées |", "|---|---|---|---|---|---|---|"]
        f = lambda v: "non précisé" if v["nature"] == "non_precise" else f"« {cel(v['texte'])} »" if v["nature"] == "citation" else f"{cel(v['texte'])} (déduit)"
        for a in L:
            x = X[a["id"]]
            for p in x["problemes"]:
                o.append(f"| [{a['id']}]({a['url']}) | {p['code']} | « {cel(p['citation'])} » | {f(x['attendu'])} | {f(x['recu'])} | {f(x['correction_vendeur'])} | {', '.join(x.get('solutions', [])) or 'aucune connue'} |")
        def liste(titre, lignes): o.extend(["", f"### {titre}", ""] + (lignes or ["Aucun."]))
        liste("Avis positifs", [f"- {a['id']} ({a['note']}/5, {cel(a['boutique'])})" for a in L if X[a["id"]]["sentiment"] == "positif"])
        liste("Demandes explicites", [f"- {a['id']} : « {cel(X[a['id']]['demande_explicite'])} »" for a in L if X[a["id"]].get("demande_explicite")])
        liste("Souhait explicite d'acheter mieux", [f"- {a['id']} : « {cel(X[a['id']]['achat_meilleur'])} »" for a in L if X[a["id"]].get("achat_meilleur")])
        liste("Besoins déduits (interprétation)", [f"- {a['id']} : {cel(X[a['id']]['besoin_deduit'])}" for a in L if X[a["id"]].get("besoin_deduit")])
        liste("Hypothèses commerciales (non prouvées)", [f"- {a['id']} : {cel(X[a['id']]['differenciation'])}" for a in L if X[a["id"]].get("differenciation")]); o.append("")
    (D/"SYNTHESE.md").write_text("\n".join(o)+"\n", encoding="utf-8"); print("SYNTHESE.md écrite"); return 0

if __name__ == "__main__":
    c = sys.argv[1] if len(sys.argv) > 1 else ""
    if c not in ("import", "synthese"): sys.exit(__doc__)
    sys.exit(importer() if c == "import" else synthese())
