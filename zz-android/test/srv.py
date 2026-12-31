import http.server,os,time,json
D=os.path.dirname(os.path.abspath(__file__))
CUT=[]
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(s):
        s.close_connection=True;m,v=open('/tmp/mode').read().split();p=s.path.split('?')[0];print(time.time(),m,v,p,flush=True)
        if m=='hang':time.sleep(60);return
        n=p.rsplit('/',1)[-1];f=D+('/'+n if n.startswith('p') else '/v'+v+'/'+n)
        if not os.path.exists(f):s.send_error(404);return
        b=open(f,'rb').read();s.send_response(200);s.send_header('Content-Length',str(len(b)));s.end_headers()
        if m=='stall' and n=='game.zip':s.wfile.write(b[:len(b)//3]);s.wfile.flush();time.sleep(100);return
        if m=='cut' and n=='game.zip' and not CUT:CUT.append(1);s.wfile.write(b[:len(b)//3]);s.wfile.flush();s.connection.close();return
        for i in range(0,len(b),65536):
            s.wfile.write(b[i:i+65536])
            if m=='slow':time.sleep(.3)
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer(('0.0.0.0',8088),H).serve_forever()
