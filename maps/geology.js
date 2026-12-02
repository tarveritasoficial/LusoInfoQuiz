// Tipos de rocha de Portugal: manchas SIMPLIFICADAS (esquemáticas), desenhadas à mão para o quiz.
// Não substituem a Carta Geológica de Portugal 1:1 000 000 do LNEG.
// polys: listas de [longitude, latitude] (recortadas pelo contorno do continente).
// A ordem conta: as manchas seguintes ficam por cima. base:true cobre o resto do continente.
window.GEOLOGY = [
 {id:'xisto',name:'Xistos e grauvaques',color:'#8f9e76',base:true,tip:'Rochas metassedimentares antigas: dominam grande parte do Maciço Ibérico.'},
 {id:'areia',name:'Areias, argilas e cascalheiras',color:'#f2e394',tip:'Sedimentos recentes, sobretudo nas bacias do Tejo e do Sado.',polys:[
  [[-9.00,39.00],[-8.75,39.30],[-8.45,39.50],[-8.10,39.48],[-7.95,39.30],[-8.15,39.05],[-8.20,38.75],[-8.40,38.50],[-8.35,38.20],[-8.55,37.98],[-8.90,37.95],[-8.95,38.35],[-8.85,38.50],[-9.25,38.43],[-9.30,38.68],[-9.05,38.75]],
  [[-7.55,40.05],[-7.25,40.08],[-6.95,39.95],[-7.05,39.80],[-7.40,39.85]]]},
 {id:'calcario',name:'Calcários, margas e arenitos',color:'#6fb7d6',tip:'Rochas sedimentares mesozoicas das orlas Ocidental e Algarvia.',polys:[
  [[-8.70,40.75],[-8.45,40.60],[-8.40,40.30],[-8.35,39.90],[-8.40,39.65],[-8.45,39.50],[-8.75,39.30],[-9.00,39.00],[-9.15,38.90],[-9.60,38.90],[-9.60,39.45],[-9.20,39.60],[-9.05,40.10],[-8.95,40.45]],
  [[-9.30,38.50],[-9.00,38.55],[-8.90,38.50],[-9.00,38.40],[-9.30,38.38]],
  [[-9.10,37.05],[-8.80,37.20],[-8.30,37.25],[-7.90,37.25],[-7.35,37.30],[-7.30,36.90],[-9.10,36.90]]]},
 {id:'granito',name:'Granitos',color:'#e8877f',tip:'Rochas ígneas intrusivas, muito comuns no Norte e no Centro.',polys:[
  [[-8.95,42.20],[-8.00,42.20],[-8.05,41.75],[-7.90,41.55],[-8.15,41.30],[-8.45,41.10],[-8.70,41.15],[-8.90,41.60]],
  [[-7.85,41.65],[-7.50,41.70],[-7.40,41.45],[-7.70,41.35]],
  [[-8.25,40.90],[-7.80,41.05],[-7.30,40.95],[-6.90,40.85],[-6.80,40.35],[-7.15,40.20],[-7.60,40.25],[-7.90,40.15],[-8.20,40.40],[-7.95,40.65]],
  [[-7.85,39.45],[-7.45,39.35],[-7.25,39.15],[-7.50,39.10],[-7.80,39.25]],
  [[-8.35,38.75],[-8.00,38.80],[-7.65,38.55],[-7.75,38.35],[-8.10,38.50]]]},
 {id:'basico',name:'Gabros e rochas ultrabásicas',color:'#3f7a57',tip:'Rochas escuras ricas em ferro e magnésio: maciços de Bragança, de Morais e de Beja.',polys:[
  [[-6.98,41.92],[-6.70,41.92],[-6.65,41.76],[-6.90,41.74]],
  [[-7.02,41.57],[-6.78,41.58],[-6.76,41.43],[-6.98,41.42]],
  [[-8.30,38.15],[-7.95,38.15],[-7.60,38.02],[-7.45,37.92],[-7.70,37.87],[-8.00,37.98],[-8.30,38.03]]]},
 {id:'marmore',name:'Mármores',color:'#ffffff',tip:'O anticlinal de Estremoz, Borba e Vila Viçosa.',polys:[
  [[-7.72,38.93],[-7.55,38.90],[-7.33,38.74],[-7.40,38.69],[-7.62,38.81],[-7.74,38.88]]]},
 {id:'sienito',name:'Sienitos',color:'#a8559c',tip:'O maciço alcalino de Monchique, com sienitos nefelínicos.',polys:[
  [[-8.72,37.34],[-8.60,37.39],[-8.45,37.35],[-8.52,37.28],[-8.68,37.28]]]},
 {id:'basalto',name:'Basaltos e rochas vulcânicas',color:'#6b4a63',islands:true,tip:'Complexo Vulcânico de Lisboa e arquipélagos dos Açores e da Madeira.',polys:[
  [[-9.40,38.90],[-9.25,39.00],[-9.10,38.95],[-9.15,38.80],[-9.12,38.70],[-9.30,38.68],[-9.28,38.82]]]}
];
