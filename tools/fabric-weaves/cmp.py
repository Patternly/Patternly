from PIL import Image
a=Image.open('/mnt/user-data/uploads/5d060984-image.png').convert('RGB').crop((20,10,340,172));b=Image.open('/mnt/user-data/uploads/73dec9a3-image.png').convert('RGB').crop((20,30,340,270))
W=Image.new('RGB',(1950,990),'red')
S=lambda im:im.resize((im.width*2,im.height*2),0)
for i,im in enumerate([a,Image.open('wv/c-e18.png'),Image.open('wv/c-l18.png'),b,Image.open('wv/c-m18.png'),Image.open('wv/c-m9.png')]): W.paste(S(im.convert('RGB')),((i%3)*650,(i//3)*490))
W.save('/tmp/C.png')
import numpy as np
for n,im in [('his e',a),('our e',Image.open('wv/c-e18.png').convert('L')),('his m',b),('our m',Image.open('wv/c-m18.png').convert('L'))]:
    g=np.asarray(im.convert('L')).astype(float);print(n,'mean %.0f sd %.0f rows sd %.0f cols sd %.0f dark%% %.0f'%(g.mean(),g.std(),g.mean(1).std(),g.mean(0).std(),100*(g<70).mean()))
