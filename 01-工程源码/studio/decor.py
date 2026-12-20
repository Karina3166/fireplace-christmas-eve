tag='Winter lights'
random.seed(78)
tag='Carved fireplace'
for x,z in [(2.343,3.686),(2.014,3.277),(4.76,3.445),(5.22,3.89)]:
 line(gold,[(x,2.692,4.769),(x,2.692,z)],.005)
 star(gold,x,2.684,z,.142)
 star(bulb,x,2.638,z,.076)
tag='Nordic carpet'
# Snow crystals on folded invitations and knitted rugs
for k in range(30):
 a=k*tau/30
 for j in [-1,1]:
  x,y=2.073*cos(a+.035*j),.22+2.073*sin(a+.035*j)
  orb(paper,(x,y,.032),.018,.019,.006)
tag='Carved fireplace'
# Winter berry accents
for k in range(67):
 a=U(0,tau);r=U(.513,.683)
 orb(merlot,(fx+cos(a)*r,2.434,3.542+r*sin(a)),U(.022,.037))
