// Serras e picos de Portugal: [id, nome, longitude, latitude, curiosidade, xInset?, yInset?].
// Os dois últimos campos são usados apenas para os marcadores dos arquipélagos,
// que aparecem nos respetivos insets cartográficos do mapa.
window.PEAKS = [
 ['peneda','Serra da Peneda',-8.245,41.905,'No Alto Minho, integra o Parque Nacional da Peneda-Gerês.'],
 ['geres','Serra do Gerês',-8.020,41.790,'A paisagem granítica inclui alguns dos pontos mais elevados do continente.'],
 ['soajo','Serra do Soajo',-8.270,41.875,'Conhecida pelas aldeias de montanha e pelos espigueiros do Soajo.'],
 ['amarela','Serra Amarela',-8.190,41.790,'Entre os vales dos rios Lima e Homem.'],
 ['larouco','Serra do Larouco',-7.680,41.870,'O seu ponto mais alto atinge cerca de 1 525 metros.'],
 ['alvao','Serra do Alvão',-7.790,41.390,'Abriga as Fisgas de Ermelo, uma das maiores quedas de água de Portugal.'],
 ['marao','Serra do Marão',-7.920,41.255,'Marca a transição entre o litoral húmido e o interior transmontano.'],
 ['montemuro','Serra de Montemuro',-7.930,40.990,'Uma das serras mais altas do norte de Portugal.'],
 ['arada','Serra da Arada',-8.120,40.850,'Na região de Arouca, conhecida pelas paisagens de montanha.'],
 ['caramulo','Serra do Caramulo',-8.180,40.570,'Estende-se entre os distritos de Viseu e Aveiro.'],
 ['estrela','Serra da Estrela',-7.610,40.320,'A Torre, com cerca de 1 993 metros, é o ponto mais alto de Portugal continental.'],
 ['acor','Serra do Açor',-7.900,40.220,'Inclui a paisagem protegida da Mata da Margaraça e a aldeia do Piódão.'],
 ['lousa','Serra da Lousã',-8.220,40.090,'Famosa pelas aldeias do xisto e pelos percursos florestais.'],
 ['gardunha','Serra da Gardunha',-7.500,40.080,'Situa-se entre a Cova da Beira e o campo de Castelo Branco.'],
 ['malcata','Serra da Malcata',-7.100,40.270,'Área protegida associada à conservação do lince-ibérico.'],
 ['aire','Serra de Aire',-8.590,39.550,'Parte do Parque Natural das Serras de Aire e Candeeiros.'],
 ['candeeiros','Serra dos Candeeiros',-8.850,39.500,'Paisagem calcária com grutas, algares e formações cársicas.'],
 ['montejunto','Serra de Montejunto',-9.050,39.170,'O ponto mais alto da Estremadura, com cerca de 666 metros.'],
 ['sintra','Serra de Sintra',-9.400,38.790,'Paisagem cultural classificada como Património Mundial.'],
 ['saomamede','Serra de São Mamede',-7.360,39.300,'O ponto mais alto a sul do Tejo, com cerca de 1 025 metros.'],
 ['monchique','Serra de Monchique',-8.590,37.310,'A Foia, com cerca de 902 metros, é o ponto mais alto do Algarve.'],
 ['caldeirao','Serra do Caldeirão',-7.980,37.250,'Estende-se pelo interior algarvio, entre o barrocal e o Alentejo.'],

 // Açores — os marcadores estão posicionados no inset das ilhas.
 ['pico-acores','Montanha do Pico',null,null,'Com 2 351 metros, é o ponto mais alto de Portugal. Está na ilha do Pico.',63,88],
 ['pico-da-vara','Pico da Vara',null,null,'Com cerca de 1 103 metros, é o ponto mais alto da ilha de São Miguel.',113,101],
 ['santa-barbara','Serra de Santa Bárbara',null,null,'Com cerca de 1 021 metros, é o ponto mais alto da ilha Terceira.',91,82],
 ['pico-carvao','Pico do Carvão',null,null,'Miradouro vulcânico na ilha de São Miguel, a cerca de 826 metros.',118,103],
 ['caldeira-faial','Cabeço Gordo (Caldeira do Faial)',null,null,'Com cerca de 1 043 metros, é o ponto mais alto da ilha do Faial.',57,86],
 ['pico-esperanca','Pico da Esperança',null,null,'Com 1 053 metros, é o ponto mais alto da ilha de São Jorge.',68,83.6],
 ['morro-alto','Morro Alto',null,null,'Com cerca de 914 metros, é o ponto mais alto da ilha das Flores.',10.5,65],

 // Madeira e Porto Santo.
 ['pico-ruivo','Pico Ruivo',null,null,'Com 1 862 metros, é o ponto mais alto do arquipélago da Madeira.',51,241],
 ['pico-areeiro','Pico do Areeiro',null,null,'Com 1 818 metros, é um dos picos mais altos da ilha da Madeira.',59,245],
 ['pico-torres','Pico das Torres',null,null,'Com 1 851 metros, é o segundo ponto mais alto da ilha da Madeira.',55.5,238.7],
 ['pico-grande','Pico Grande',null,null,'Cume montanhoso com cerca de 1 654 metros, no interior da Madeira.',47,250],
 ['paul-serra','Paul da Serra',null,null,'Planalto de altitude da Madeira, situado a cerca de 1 500 metros.',38,244],
 ['pico-facho','Pico do Facho',null,null,'Elevação de cerca de 517 metros na ilha de Porto Santo.',101,216]
];