"""形（shapes.py の SPEC_）を、吹きガラスのようにふくらませて光を計算し、3枚の濃淡（縁・色・光）に焼く"""
import numpy as np, math
from PIL import Image, ImageDraw
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
from scipy.ndimage import gaussian_filter as G, map_coordinates
N=288;S=N/24
over=lambda A,B:1-(1-A)*(1-B)
SMALL=False # 小さい表示（32px 未満）用：細い所を太く、縁を濃く焼く
def craft(g):
  if g.buffer(-1.5).is_empty: g=g.buffer(.55 if SMALL else .32,join_style=1)  # 細い棒は、ふくらみが見える太さにする
  r=.8
  while r>.1 and (g.buffer(-r).is_empty or g.buffer(-r).area<g.area*.12): r-=.1
  g=g.buffer(-r).buffer(r)          # 外の角をほんの少し丸く
  return g.buffer(.45).buffer(-.45) # 内の角も溶けたようにつながる
def raster(g,k=4):
  im=Image.new('L',(N*k,N*k),0);d=ImageDraw.Draw(im)
  for p in (getattr(g,'geoms',None) or [g]):
    if p.is_empty: continue
    d.polygon([(x*S*k,y*S*k) for x,y in p.exterior.coords],fill=255)
    for q in p.interiors: d.polygon([(x*S*k,y*S*k) for x,y in q.coords],fill=0)
  return np.asarray(im.resize((N,N),Image.BOX),float)/255
def inflate(m):
  """石けん膜の式（∇²u=-1）で面をふくらませる。円なら半球になる"""
  M=m>.5;idx=-np.ones(M.shape,int);n=M.sum();idx[M]=np.arange(n);y,x=np.nonzero(M);I=idx[y,x]
  r=[I];c=[I];v=[np.full(n,4.)]
  for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
    j=idx[np.clip(y+dy,0,N-1),np.clip(x+dx,0,N-1)];k=j>=0;r.append(I[k]);c.append(j[k]);v.append(np.full(k.sum(),-1.))
  u=np.zeros(M.shape);u[M]=spsolve(coo_matrix((np.concatenate(v),(np.concatenate(r),np.concatenate(c))),shape=(n,n)).tocsc(),np.full(n,1/S**2))
  return u
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def glass(g):
  m=raster(g);u=inflate(m);R=2*np.sqrt(u.max())
  # 大きい面ほど平たく、縁はいつも丸く落ちる
  h=2*np.sqrt(u+1e-6)*(.62+.5*math.exp(-R/3.2))
  h=G(h,.9);gy,gx=np.gradient(h,1/S)
  nz=1/np.sqrt(1+gx**2+gy**2);nx=-gx*nz;ny=-gy*nz
  a=G(m,1.8);line=np.clip(1-np.abs(a-.62)/.38,0,1)                               # 輪郭をわずかにぼかす
  # 反射：左上の窓（桟のある四角い光）
  rx=2*nz*nx;ry=2*nz*ny;w_=.045
  box=ss(-.98,-.98+4*w_,rx)*ss(-.30,-.30-4*w_,rx)*ss(-1.0,-1.0+4*w_,ry)*ss(-.42,-.42-4*w_,ry)
  bar=1-.75*np.exp(-((rx+.64)/.05)**2)
  win=box*bar
  slope=1-nz;lit=-(nx*.6+ny*.8)
  rim=ss(.16,.62,slope)
  # 抜けた光は、反対側（右下）の内側に集まる
  caus=ss(.18,.5,-lit)*(1-ss(.62,.95,-lit))
  edge_l=ss(.55,.85,lit)*.55
  W=np.clip(.95*win+.55*caus*(1-.4*rim)+edge_l*.5,0,1)*a
  E=np.clip(.80*rim*(.72+.28*ss(-.4,.6,-lit))+.03,0,1)*a;thin=math.exp(-(R/3.4)**2);E=over(np.clip(E*(1.15+.45*thin),0,1),(.62+.33*thin)*line)
  E*=1-.55*np.clip(win+edge_l*.5,0,1)
  P=np.clip(.10+.55*ss(.02,.45,slope)*(.55+.45*ss(-.3,.5,-lit)),0,1)*a
  if SMALL: E=over(E,E*(.55+.45*thin));P=np.clip(P*1.25,0,1);E=np.clip(E+.30*thin*a,0,1);W=W*(1-.35*thin)
  return dict(E=E,P=P,W=W,a=a,nx=nx,ny=ny,s=slope)
def icon(s,see):
  thin=s.get('thin',.0)
  L=dict(E=np.zeros((N,N)),P=np.zeros((N,N)),W=np.zeros((N,N)))
  for g in s.get('b',[]):
    q=glass(g)
    for k in L:L[k]=over(L[k],q[k])
  yy,xx=np.mgrid[0:N,0:N].astype(float)
  for grp in('f','t'):
    for g in s.get(grp,[]):
      q=glass(g);d=2.2*S*q['s']
      for k in L:
        under=map_coordinates(L[k],[yy-q['ny']*d,xx-q['nx']*d],order=1)  # 曲がって見える
        L[k]=over(L[k]*(1-q['a'])+q['a']*under*(.55 if (see and grp=='f') else 0 if grp=='f' else .7),q[k])
  if s.get('m'):
    from shapely.ops import unary_union
    m=G(raster(unary_union([g.buffer(-.34).buffer(.42) for g in s['m']])),1.7)
    sh=lambda o:np.roll(m,(o,o),(0,1))
    L['W']=np.clip(L['W']*(1-m)+.75*np.clip(sh(4)-m,0,1),0,1)
    L['E']=over(L['E']*(1-m),m*.84);L['P']=over(L['P'],m*.5)
  return L
