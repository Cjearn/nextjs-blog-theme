"""Registre unique : une ligne par preuve. Relancer après toute modification des .jsonl."""
import json,csv,re,os,collections
H=os.path.dirname(os.path.abspath(__file__)); L=lambda f:[json.loads(l) for l in open(f"{H}/{f}") if l.strip()]
IDX="Résultat indexé non vérifié directement"; N={'resume_cv','budget_spreadsheet','meal_planner','funeral_memorial','wedding_event'}
REPRISE={"W005":"K013, M025","W013":"M038, M039","W041":"R012"}
R=[]
X={}
def add(id,p,n,pl,u,dc,dp,pb,ex,kind,cl,role,sp,key,cnt,why): R.append([id,p,n,pl,u or "non identifiée",dc,dp or "non relevée",pb or "",ex or "",kind,cl,role,sp,key,cnt,why])
seen=set()
for f in ('reviews_A','reviews_B','reviews_C'):
    for d in L(f+'.jsonl'): X[d['id']]=(d['explicit_request'] or '','')
for d in L('competitors.jsonl'): X[d['id']]=('',d['equivalent_solution'])
for f,p in (("reviews_A.jsonl","P1"),("reviews_B.jsonl","P1"),("reviews_C.jsonl","P2")):
    for d in L(f):
        m=re.search(r'listing/(\d+)',d['url'] or ''); k="fiche-"+m.group(1) if m else ""
        neg=d['sentiment']!='positive'; buyer=d['speaker']=='buyer'
        role=("plainte" if neg else "contre_preuve") if buyer else "contexte"
        if not buyer: c,w="non","propos non client"
        elif not k: c,w="non","fiche non identifiée : doublon impossible à exclure"
        elif (k,role) in seen: c,w="non","fiche déjà comptée"
        else: c,w="oui","première preuve de ce type pour cette fiche"; seen.add((k,role))
        ex=d['verbatim'] or d['paraphrase_fr']; add(d['id'],p,d['niche'],d.get('provenance') or d['source_type'],d['url'],d['date_consulted'],"",d['observed_problem'],ex,"citation" if d['verbatim'] else "paraphrase",IDX,role,d['speaker'],k or "inconnu",c,w)
for d in L("sources_hors_etsy.jsonl"):
    k=(d['person_key'],d['role']); c="oui" if d['speaker'] in('client','utilisateur') and k not in seen else "non"; seen.add(k)
    add(d['id'],"P3",d['niche'],d['platform'],d['url'],d['date_consulted'],d['date_published'],d['problem'],d['verbatim'],"citation vérifiée dans la page",d['proof_class'],d['role'],d['speaker'],d['person_key'],c,d['note'])
for d in L("willingness_to_pay.jsonl"):
    r=REPRISE.get(d['id'],""); add(d['id'],"P1",d['niche'],d['provenance'],d['url'],d['date_consulted'],"",d['paraphrase_fr'],d['verbatim'] or d['paraphrase_fr'],"citation" if d['verbatim'] else "paraphrase",IDX,"volonte_de_payer",d['speaker'],"inconnu","non","reprise de "+r if r else "indice, jamais compté comme plainte")
for d in L("reddit.jsonl"):
    add(d['id'],"RETIRÉ",d['niche'],"Discussion Reddit",d['url'],d['date_consulted'],"",d['observed_problem'],(d['verbatim'] or d['paraphrase_fr'] or "")[:200],"citation" if d['verbatim'] else "paraphrase",IDX,"hors_score",d['speaker'],"inconnu","non",d['verification_status'])
for f in ("competitors.jsonl","market_signals.jsonl","policy.jsonl"):
    for d in L(f):
        t=" ; ".join(f"{k}={v}" for k,v in d.items() if v not in(None,"",[]) and k not in('id','niche','url','date_consulted','evidence_label','provenance'))[:400]
        add(d['id'],"P1",d.get('niche') or "marché",d.get('provenance') or d.get('source') or "voir fichier",d.get('url'),d.get('date_consulted') or "2027-01-01","","",t,"données",("Fait directement vérifié" if f[0]=="p" else IDX),"contexte","","inconnu","non",f)
with open(f"{H}/REGISTRE.csv","w",newline="") as o:
    w=csv.writer(o); w.writerow("id,passe,niche,plateforme,url,date_consultation,date_publication,probleme_observe,extrait,type_extrait,classe_preuve,role,locuteur,cle_personne_ou_fiche,compte,motif,demande_explicite,solution_concurrente".split(",")); w.writerows(r+list(X.get(r[0],('',''))) for r in R)
print(len(R),"lignes; ids uniques:",len({r[0] for r in R})==len(R)); print(collections.Counter(r[10] for r in R))
for n in sorted(N):
    for role in("plainte","contre_preuve"): print(n,role,{p:sum(r[2]==n and r[11]==role and r[14]=="oui" and r[1]==p for r in R) for p in("P1","P2","P3")})
