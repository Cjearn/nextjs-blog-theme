import math, json, os
D=os.path.dirname(os.path.abspath(__file__))
I=json.load(open(f"{D}/data/info.json")); Z=I["Z"]; N=2**Z
def ll2px(lon,lat):
    r=math.radians(lat)
    x=((lon+180)/360*N-I["X0"])*256
    y=((1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*N-I["Y0"])*256
    return x,y
def px2ll(x,y):
    lon=(I["X0"]+x/256)/N*360-180
    lat=math.degrees(math.atan(math.sinh(math.pi*(1-2*(I["Y0"]+y/256)/N)))); return lon,lat
