cd /home/claude/nc && python3 -W ignore build.py && cp new.html ver.txt site/ && cp sim.js link.js maps.js track.js demo.json site/nc/ && cp ../xin/road.js ../xin/city.js m_*.jpg m_*.webp conf.js ../srv/web/zz.js site/nc/; curl -s -m 2 -o /dev/null localhost:8791/ || (cd site; setsid nohup python3 -m http.server 8791 >/dev/null 2>&1 &)
python3 chk.py
