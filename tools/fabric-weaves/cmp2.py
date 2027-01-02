from PIL import Image
import numpy as np
a=Image.open('/mnt/user-data/uploads/5d060984-image.png').convert('L');b=Image.open('/mnt/user-data/uploads/19547bfa-image.png').convert('L').crop((400,300,640,420));c=Image.open('wv/c-e18.png').convert('L')
g=np.asarray(a).astype(float)[10:165,5:445]
for ax,n in((1,'rows'),(0,'cols')):
    m=g.mean(ax)-g.mean(); f=np.abs(np.fft.rfft(m*np.hanning(len(m)),4096)); o=np.argsort(f[40:])[::-1][:1]+40; print(n,'period',4096/o)
print(np.round(g[:20,:20]).astype(int))
W=Image.new('L',(1940,860),0)
W.paste(a.crop((60,40,180,145)).resize((960,840),0),(0,0));W.paste(c.crop((60,40,180,145)).resize((960,840),0),(970,0));W.save('/tmp/E.png')
