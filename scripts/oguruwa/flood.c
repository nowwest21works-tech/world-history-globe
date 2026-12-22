// 海とつながる最小の海面高さ（minimax）を、0.05m刻みのバケツで求める
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#define NB 240
int main(int c,char**v){int w=atoi(v[1]),h=atoi(v[2]);long n=(long)w*h;float*d=malloc(n*4);unsigned char*o=malloc(n);fread(d,4,n,stdin);
int**b=calloc(NB+1,sizeof(int*));int cap[NB+1],cnt[NB+1];for(int i=0;i<=NB;i++){cap[i]=1024;cnt[i]=0;b[i]=malloc(4096);}
#define P(k,x) {if(cnt[k]==cap[k]){cap[k]*=2;b[k]=realloc(b[k],4L*cap[k]);}b[k][cnt[k]++]=x;}
for(long i=0;i<n;i++)o[i]=255;
// 南端につながる海（NaN）だけを種にする
for(int x=0;x<w;x++){long i=(long)(h-1)*w+x;if(isnan(d[i])){o[i]=0;P(0,i)}}
for(int k=0;k<=NB;k++)for(int j=0;j<cnt[k];j++){int i=b[k][j];if(o[i]!=k)continue;int x=i%w,y=i/w;int dx[4]={1,-1,0,0},dy[4]={0,0,1,-1};
for(int q=0;q<4;q++){int X=x+dx[q],Y=y+dy[q];if(X<0||Y<0||X>=w||Y>=h)continue;long J=(long)Y*w+X;int l=isnan(d[J])?0:(int)ceil(fmax(d[J],-1e9)/0.05);if(!isnan(d[J])&&l<1)l=1;if(l<k)l=k;if(l<=NB&&l<o[J]){o[J]=l;P(l,J)}}}
fwrite(o,1,n,stdout);}
