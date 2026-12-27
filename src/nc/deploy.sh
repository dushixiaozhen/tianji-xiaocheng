# deploy.sh "说明"
cd /home/claude/tianji-xiaocheng && cp ../nc/new.html ../nc/ver.txt . && mkdir -p nc/snd && cp ../nc/snd/*.mp3 nc/snd/ && cp ../nc/gf.js ../nc/gf_*.webp nc/ && cp ../nc/{sim.js,link.js,maps.js,track.js,demo.json,big.json} ../nc/svpic.jpg ../nc/ownpic.jpg ../nc/m_*.jpg ../nc/m_*.webp ../nc/conf.js ../srv/web/zz.js ../xin/{road.js,city.js} nc/ && git add new.html ver.txt nc && git commit -qm "$1

Co-Authored-By: Claude <noreply@anthropic.com>" && git push -q origin main && git log --oneline -1
echo "$(cd ../nc; python3 -c "v=open(\"vnum\").read().strip().split(\".\");v[2]=str(int(v[2])+1);open(\"vnum\",\"w\").write(\".\".join(v));print(\"下一版 \"+\".\".join(v))")"
for i in $(seq 1 20); do sleep 12; s=$(gh run list -L1 --json status,conclusion -q '.[0].status+" "+.[0].conclusion'); echo "$s"; [ "$s" = "completed success" ] && break; done
