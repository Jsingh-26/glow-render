// relief.c: landscape tools for the map kit. Built as a shared library, called from bake.py.
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <omp.h>
#define IX(x,y) ((size_t)(y)*w+(x))
static inline float clampf(float a,float l,float h){return a<l?l:a>h?h:a;}
static inline uint32_t hh(int x,int y,int s){uint32_t n=(uint32_t)x*374761393u+(uint32_t)y*668265263u+(uint32_t)s*2246822519u;n=(n^(n>>13))*1274126177u;return n^(n>>16);}
static float gn(float x,float y,int s){int xi=(int)floorf(x),yi=(int)floorf(y);float fx=x-xi,fy=y-yi;
 float u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10);float r[4];
 for(int j=0;j<2;j++)for(int i=0;i<2;i++){float a=(hh(xi+i,yi+j,s)&65535)*(6.2831853f/65536);r[j*2+i]=cosf(a)*(fx-i)+sinf(a)*(fy-j);}
 return 1.5f*((r[0]*(1-u)+r[1]*u)*(1-v)+(r[2]*(1-u)+r[3]*u)*v);}
// fbm over world coordinates: x0,y0 origin km, dx km per cell, s0 first wavelength km. mode 0 fbm, 1 ridged(0..1)
void fbm(float*o,int w,int h,float x0,float y0,float dx,float s0,int oct,float gain,int seed,int mode){
 #pragma omp parallel for schedule(dynamic,16)
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){float X=(x0+x*dx)/s0,Y=(y0+y*dx)/s0,a=1,t=0,n=0;
  for(int k=0;k<oct;k++){float g=gn(X,Y,seed+k*17);t+=a*(mode?1-fabsf(g)*1.6f:g);n+=a;float X2=X*1.6f+Y*1.2f+13.7f;Y=Y*1.6f-X*1.2f+7.1f;X=X2;a*=gain;}
  o[IX(x,y)]=t/n;}}
static void edt1(const float*f,int n,float*d,int*v,float*z){int k=0;v[0]=0;z[0]=-1e20f;z[1]=1e20f;
 for(int q=1;q<n;q++){float s;for(;;){s=((f[q]+(float)q*q)-(f[v[k]]+(float)v[k]*v[k]))/(2.f*q-2.f*v[k]);if(s<=z[k]&&k>0)k--;else break;}
  k++;v[k]=q;z[k]=s;z[k+1]=1e20f;}k=0;for(int q=0;q<n;q++){while(z[k+1]<q)k++;float e=(float)(q-v[k]);d[q]=e*e+f[v[k]];}}
// signed distance in cells: positive on land
void sdf(const uint8_t*m,int w,int h,float*o){size_t N=(size_t)w*h;float*t=malloc(N*4);
 for(int pass=0;pass<2;pass++){
  #pragma omp parallel
  {int M=w>h?w:h;float*f=malloc(M*4),*d=malloc(M*4),*z=malloc((M+1)*4);int*v=malloc(M*4);
  #pragma omp for
  for(int x=0;x<w;x++){for(int y=0;y<h;y++)f[y]=(!!m[IX(x,y)]==pass)?0:1e12f;edt1(f,h,d,v,z);for(int y=0;y<h;y++)t[IX(x,y)]=d[y]<1e12f?d[y]:1e12f;}
  #pragma omp for
  for(int y=0;y<h;y++){edt1(t+IX(0,y),w,d,v,z);for(int x=0;x<w;x++){float q=sqrtf(d[x]);if(pass==0){if(m[IX(x,y)])o[IX(x,y)]=q-.5f;}else if(!m[IX(x,y)])o[IX(x,y)]=.5f-q;}}
  free(f);free(d);free(z);free(v);}}
 free(t);}
void blur(float*a,int w,int h,int r,int it){float*t=malloc((size_t)w*h*4);
 for(int k=0;k<it;k++){
 #pragma omp parallel for
 for(int y=0;y<h;y++){double s=0;float*p=a+IX(0,y),*q=t+IX(0,y);for(int i=-r;i<=r;i++)s+=p[i<0?0:i>=w?w-1:i];for(int x=0;x<w;x++){q[x]=s/(2*r+1);int b=x+r+1,c=x-r;s+=p[b>=w?w-1:b]-p[c<0?0:c];}}
 #pragma omp parallel for
 for(int x=0;x<w;x++){double s=0;for(int i=-r;i<=r;i++)s+=t[IX(x,i<0?0:i>=h?h-1:i)];for(int y=0;y<h;y++){a[IX(x,y)]=s/(2*r+1);int b=y+r+1,c=y-r;s+=t[IX(x,b>=h?h-1:b)]-t[IX(x,c<0?0:c)];}}}
 free(t);}
typedef struct{float h;uint32_t i;}Q;
static void push(Q*q,size_t*n,float h,uint32_t i){size_t k=(*n)++;while(k){size_t p=(k-1)>>2;if(q[p].h<=h)break;q[k]=q[p];k=p;}q[k].h=h;q[k].i=i;}
static Q pop(Q*q,size_t*n){Q r=q[0],l=q[--(*n)];size_t k=0;for(;;){size_t c=k*4+1,b=c;if(c>=*n)break;for(size_t j=c+1;j<c+4&&j<*n;j++)if(q[j].h<q[b].h)b=j;if(q[b].h>=l.h)break;q[k]=q[b];k=b;}q[k]=l;return r;}
// stream-power landscape evolution on land cells (mask 1), sea is base level. dx in m.
void evolve(float*h,const float*U,const uint8_t*m,int w,int H,float dx,float K,float dt,int steps,float a0,float smax,float*Aout){
 size_t N=(size_t)w*H,L=0;for(size_t i=0;i<N;i++)L+=m[i]!=0;
 uint32_t*ord=malloc(L*4),*rec=malloc(N*4);uint8_t*vis=malloc(N);Q*q=malloc((L+16)*sizeof(Q));float*A=Aout;
 int dxs[8]={-1,1,0,0,-1,1,-1,1},dys[8]={0,0,-1,1,-1,-1,1,1};
 for(int st=0;st<steps;st++){size_t n=0,c=0;memset(vis,0,N);
  for(int y=0;y<H;y++)for(int x=0;x<w;x++){size_t i=IX(x,y);if(!m[i]){vis[i]=1;continue;}
   int edge=x==0||y==0||x==w-1||y==H-1;if(!edge)for(int k=0;k<8;k++)if(!m[IX(x+dxs[k],y+dys[k])]){edge=1;break;}
   if(edge){vis[i]=1;rec[i]=i;push(q,&n,h[i],i);}}
  while(n){Q e=pop(q,&n);uint32_t i=e.i;ord[c++]=i;int x=i%w,y=i/w;
   // steepest already-popped lower neighbour as receiver
   if(rec[i]!=i){float bs=0;uint32_t br=rec[i];for(int k=0;k<8;k++){int X=x+dxs[k],Y=y+dys[k];if(X<0||Y<0||X>=w||Y>=H)continue;size_t j=IX(X,Y);if(!m[j]||vis[j]!=2)continue;float s=(h[i]-h[j])/(k<4?1:1.41421f);if(s>bs){bs=s;br=j;}}rec[i]=br;}
   vis[i]=2;
   for(int k=0;k<8;k++){int X=x+dxs[k],Y=y+dys[k];if(X<0||Y<0||X>=w||Y>=H)continue;size_t j=IX(X,Y);if(vis[j])continue;vis[j]=1;rec[j]=i;push(q,&n,h[j]>e.h?h[j]:e.h+1e-3f,j);}}
  for(size_t k=0;k<c;k++)A[ord[k]]=dx*dx;
  for(size_t k=c;k-->0;){uint32_t i=ord[k];if(rec[i]!=i)A[rec[i]]+=A[i];}
  for(size_t k=0;k<c;k++){uint32_t i=ord[k],r=rec[i];float hr=r==i?0:h[r];int dg=(abs((int)(i%w)-(int)(r%w))+abs((int)(i/w)-(int)(r/w)))==2;float d=dx*(dg?1.41421f:1);
   float F=K*dt*sqrtf(A[i]+a0)/d;float v=(h[i]+dt*U[i]+F*hr)/(1+F);if(v>hr+smax*d)v=hr+smax*d;h[i]=v;}
 }
 free(ord);free(rec);free(vis);free(q);}
void diffuse(float*h,const uint8_t*m,int w,int H,float k,int it){float*t=malloc((size_t)w*H*4);
 for(int s=0;s<it;s++){memcpy(t,h,(size_t)w*H*4);
 #pragma omp parallel for
 for(int y=1;y<H-1;y++)for(int x=1;x<w-1;x++){size_t i=IX(x,y);if(!m[i])continue;h[i]=t[i]+k*(.25f*(t[i-1]+t[i+1]+t[i-w]+t[i+w])-t[i]);}}
 free(t);}
static inline float samp(const float*h,int w,int H,float x,float y){if(x<0||y<0||x>=w-1.001f||y>=H-1.001f)return 0;int a=x,b=y;float u=x-a,v=y-b;size_t i=IX(a,b);return (h[i]*(1-u)+h[i+1]*u)*(1-v)+(h[i+w]*(1-u)+h[i+w+1]*u)*v;}
// tangent of the horizon seen from each cell towards direction (ux,uy). reach in cells, softened over +-spread rad
void horizon(const float*h,const float*sd,int w,int H,float dx,float ux,float uy,float spread,float reach,float*o){
 #pragma omp parallel for schedule(dynamic,8)
 for(int y=0;y<H;y++)for(int x=0;x<w;x++){size_t i=IX(x,y);if(sd[i]*-1.f>reach){o[i]=0;continue;}
  float acc=0;for(int k=-1;k<=1;k++){float c=cosf(k*spread),s=sinf(k*spread),vx=ux*c-uy*s,vy=ux*s+uy*c,b=0;
   float d=1.2f+.3f*k;while(d<reach){float g=(samp(h,w,H,x+vx*d,y+vy*d)-h[i])/(d*dx);if(g>b)b=g;d=d*1.12f+.6f;}acc+=b;}
  o[i]=acc/3;}}
void aoc(const float*h,const float*sd,int w,int H,float dx,float ex,float reach,int dirs,float*o){
 #pragma omp parallel for schedule(dynamic,8)
 for(int y=0;y<H;y++)for(int x=0;x<w;x++){size_t i=IX(x,y);if(sd[i]<-reach){o[i]=1;continue;}
  float acc=0;for(int k=0;k<dirs;k++){float a=(k+.35f)*6.2831853f/dirs,vx=cosf(a),vy=sinf(a),b=0,d=1.1f;while(d<reach){float g=(samp(h,w,H,x+vx*d,y+vy*d)-h[i])*ex/(d*dx);if(g>b)b=g;d=d*1.3f+.5f;}acc+=1/(1+b*b);}
  o[i]=acc/dirs;}}
// wind shelter over sea: how much land lies upwind (towards ux,uy), 0..1
void shelter(const float*sd,const float*warp,int w,int H,float ux,float uy,float reach,float*o){
 #pragma omp parallel for schedule(dynamic,8)
 for(int y=0;y<H;y++)for(int x=0;x<w;x++){float t=0,q=warp[IX(x,y)]*.35f,c=cosf(q),s=sinf(q),vx=ux*c-uy*s,vy=ux*s+uy*c;
  for(float d=1;d<reach;d=d*1.04f+1){float X=x+vx*d,Y=y+vy*d;if(X<0||Y<0||X>=w||Y>=H)break;float v=sd[IX((int)X,(int)Y)];if(v>0){float k=expf(-2.6f*d/reach);if(k>t)t=k;}}
  o[IX(x,y)]=t;}}
