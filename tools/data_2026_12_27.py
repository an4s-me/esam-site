# content update, 27 Dec 2026: YouTube numbers and course lists read from the channel itself; exam dates as announced by the Ministry
import json
p='site/src/data.json'; D=json.load(open(p)); s=D['site']
D['stats']=[{'id':'st0','value':'292 ألف','label':'مشترك باليوتيوب'},{'id':'st1','value':'11 مليون','label':'مشاهدة'},{'id':'st2','value':'656','label':'فيديو منشور'},{'id':'st3','value':'2017','label':'بداية القناة'}]
s['statsNote']='أرقام قناة اليوتيوب، كانون الأول 2026'
s['examApprox']=True
s['examNote']='موعد السادس بعده ما محدد رسميًا، وهذا التاريخ تقريبي على مواعيد السنين السابقة.'
s['examMid']={'from':'2027-01-27','to':'2027-02-07','label':'نصف السنة'}
s['ytGrades']=['الخامس العلمي','الثالث المتوسط']
if not any(l['kind']=='facebook' for l in D['links']):
    i=[l['kind'] for l in D['links']].index('whatsapp'); D['links'].insert(i,{'id':'l8','kind':'facebook','label':'فيسبوك','url':'https://www.facebook.com/esam.phy'})
AR=[('8vpqrq6FimM','1','المتسعات، ويا الخطة الزمنية لدفعة 2027','1:36:25'),('yfhpgYUolJM','2','المتسعة ذات الصفيحتين المتوازيتين','1:06:14'),('1U3nGKvQma4','3','السعة','28:45'),('v21Khp8zMxk','4','العازل الكهربائي','39:54'),('RWfs7CuAdSA','5','العازل غير القطبي','33:25'),('o2ur105g3n0','6','ثابت العزل وقوة العزل الكهربائي','45:25'),('xd6feoD2lfU','7','العوامل المؤثرة في سعة المتسعة','1:27:50'),('kYJ-gcMUEiE','8','ربط المتسعات والطاقة','1:47:12'),('UiwFhmiqodQ','9','أنواع المتسعات وتجربة الشحن','2:02:20'),('Hdz4HhVdatU','10','تجربة التفريغ وأسئلة الشحن والتفريغ','1:00:08'),('XjZbBIWRk-w','11','التطبيقات العملية وقوانين وملاحظات الفصل','1:48:12'),('FAnaAwot45Q','12','أسئلة الفصل: الاختيارات','1:27:27'),('Fis-7VhndJA','12','أسئلة الفصل، الجزء الثاني','1:19:46'),('8cUio5Iql_Y','13','مسائل المتسعة المنفردة','1:02:36'),('4xpNAi8QjV8','14','مسائل ربط التوالي والتوازي','47:55'),('Y_-fD8HORiA','15','مسائل ربط التوالي والتوازي','1:29:11'),('aidv4AEm7yc','16','مسائل ربط التوالي والتوازي، الجزء الثاني','1:20:06'),('HZqGqSgJWLA','17','مسائل الربط المختلط','1:04:33'),('1ZlF4j-K1Es','18','مسائل RC','1:13:14')]
EN=[('oXcJ4-LQBGc','1','المتسعات، ويا الخطة الزمنية لدفعة 2027','1:26:20'),('r4ZZyvEJfMY','2','Two parallel plates capacitor','35:53'),('g-NBFMHuAAI','3','The capacitance','35:34'),('JLuDXdpbgNc','4','The dielectric','36:00'),('QLQiryICQVA','5','Non-polar dielectric','37:48'),('lj8MVcEkQ0U','6','Dielectric constant and dielectric strength','42:57'),('0uDM_pLbrXM','7','Factors affecting capacitance','59:20'),('_wYbwkExDks','8','Combination of capacitors and potential energy','1:21:54'),('vtL05MaXCjo','9','Types of capacitors and the charging experiment','1:18:19'),('9Pr1N98CA6A','10','Discharge experiment and questions','41:18'),('hUMEzg6wAEw','11','Practical applications, laws and chapter notes','1:12:13'),('Ji3EZzEUx7Y','12','Multiple-choice questions','1:25:04'),('WBUmtKCKfds','12','Chapter questions, part 2','1:31:47'),('OHZcrewIQII','13','Single capacitor problems','1:07:50'),('HZg6YT0ujvc','14','Series and parallel problems','51:42'),('8Q__kRP5teI','15','Series and parallel problems','1:32:49'),('h7SAq9UNqS4','16','Series and parallel problems, part 2','1:24:23'),('KtTvANZQ4KQ','17','Mixed combination','1:06:38'),('Y_Wv5Pes-YI','18','RC problems','1:17:03')]
REV=[('AIHtFssJNUY','مراجعة شرحيات الفصل الأول','1:33:23'),('9YqJoe5Anug','مراجعة مسائل الفصل الأول','2:30:44'),('IcTqOCghabU','مراجعة مسائل الفصل الثاني','2:50:20'),('h5h7BIJO2WE','مراجعة شرحيات الفصل الثاني، للمتميزين','5:20:06')]
old={v['id']:v for v in D['videos']}
C='السادس العلمي 2027، الفصل الأول: المتسعات'
feat=old['v10']; feat['title']='مراجعة شرحيات الفصل الثاني، فيزياء السادس العلمي 2027'; feat['group']='مراجعات 2027'; feat['dur']='2:49:44'; feat['list']='PLHTrWhXvFdWQ'
new=[feat]+[{'id':f'rv{i+1}','url':u,'title':t,'group':'مراجعات 2027','dur':d,'list':'PLHTrWhXvFdWQ'} for i,(u,t,d) in enumerate(REV)]
new+=[{'id':f'a{i+1}','url':u,'no':n,'title':t,'group':C,'track':'ar','dur':d,'list':'PLP3wuocON5Rg'} for i,(u,n,t,d) in enumerate(AR)]
new+=[{'id':f'e{i+1}','url':u,'no':n,'title':t,'group':C,'track':'en','dur':d,'list':'PLI5i3VaO8gAU'} for i,(u,n,t,d) in enumerate(EN)]
v2=old['v2']; v2['dur']='1:29'; new.append(v2)
for k in ('v1','v3','v4','v5','v6','v7','v8','v9'):      # still in the data, now covered by the channel's own lists
    v=old[k]; v['hidden']=True; new.append(v)
D['videos']=new
PL=[('PLL3hntDjcuH8','المنهج الكامل 2026','السادس العلمي',137),('PLDab2x4J9BUQ','المنهج الكامل 2026، للمتميزين','السادس العلمي',119),('PLTpxfKU_OdmQ','مسائل وزارية، 2013 إلى 2027','السادس العلمي',27),('PLS7DXOg__5v8sDVaCh3taJNXLeDzevn12','المراجعة المركزة 2025','السادس العلمي',8),('PLctCe9SM-rOo','منهج 2027','الخامس العلمي',20),('PLS7DXOg__5v_hfU0-wIv2XKWbeqPZoxvw','التطبيقي والأحيائي','الخامس العلمي',64),('PLS7DXOg__5v_ir5ATeBKLSOJi-fZVuPjY','شرح المنهج','الثالث المتوسط',49)]
D['playlists']=[{'id':f'p{i+1}','url':'https://www.youtube.com/playlist?list='+u,'title':t,'grade':g,'count':n} for i,(u,t,g,n) in enumerate(PL)]
sec=lambda d:sum(int(x)*60**i for i,x in enumerate(reversed(d.split(':'))))
print('ar',len(AR),sum(sec(x[3]) for x in AR)/3600,'en',len(EN),sum(sec(x[3]) for x in EN)/3600)
json.dump(D,open(p,'w'),ensure_ascii=False,indent=1)
