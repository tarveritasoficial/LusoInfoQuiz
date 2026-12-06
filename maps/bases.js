// Principais instalações militares públicas de Portugal continental e ilhas.
// Inclui bases, campos militares, unidades e centros de formação dos três ramos.
// [id, designação, longitude, latitude, nota, xInset?, yInset?]
window.BASES = [
 ['ba1','Base Aérea n.º 1 — Sintra',-9.38,38.84,'Instalação da Força Aérea Portuguesa, em Sintra.'],
 ['ba4','Base Aérea n.º 4 — Lajes',null,null,'Base Aérea na ilha Terceira, Açores.',83,82],
 ['ba5','Base Aérea n.º 5 — Monte Real',-8.87,39.85,'Base Aérea da Força Aérea, em Monte Real.'],
 ['ba6','Base Aérea n.º 6 — Montijo',-8.97,38.70,'Base Aérea da Força Aérea, na margem sul do Tejo.'],
 ['ba8','Base Aérea n.º 8 — Ovar',-8.64,40.91,'Base Aérea da Força Aérea, em Ovar.'],
 ['ba11','Base Aérea n.º 11 — Beja',-7.93,38.08,'Base Aérea da Força Aérea, em Beja.'],
 ['am3','Aeródromo de Manobra n.º 3 — Porto Santo',null,null,'Aeródromo de Manobra da Força Aérea, na ilha de Porto Santo.',101,216],

 ['cmsm','Campo Militar de Santa Margarida',-8.30,39.45,'Grande complexo do Exército associado à Brigada Mecanizada.'],
 ['tancos','Área Militar de Tancos',-8.43,39.48,'Área militar que acolhe unidades como Paraquedistas e Engenharia.'],
 ['mafra','Escola das Armas — Mafra',-9.33,38.94,'Estabelecimento de formação do Exército, em Mafra.'],
 ['lamego','Centro de Tropas de Operações Especiais — Lamego',-7.81,41.10,'Unidade do Exército ligada às Operações Especiais.'],
 ['vendasnovas','Regimento de Artilharia n.º 5 — Vendas Novas',-8.46,38.68,'Unidade de Artilharia do Exército, em Vendas Novas.'],
 ['queluz','Regimento de Artilharia Antiaérea n.º 1 — Queluz',-9.26,38.75,'Unidade de Artilharia Antiaérea do Exército.'],
 ['estremoz','Regimento de Cavalaria n.º 3 — Estremoz',-7.59,38.84,'Unidade de Cavalaria do Exército, em Estremoz.'],
 ['braga','Regimento de Cavalaria n.º 6 — Braga',-8.43,41.55,'Unidade de Cavalaria do Exército, em Braga.'],
 ['viseu','Regimento de Infantaria n.º 14 — Viseu',-7.91,40.66,'Unidade de Infantaria do Exército, em Viseu.'],
 ['vreal','Regimento de Infantaria n.º 13 — Vila Real',-7.74,41.30,'Unidade de Infantaria do Exército, em Vila Real.'],
 ['chaves','Regimento de Infantaria n.º 19 — Chaves',-7.47,41.74,'Unidade de Infantaria do Exército, em Chaves.'],
 ['saojacinto','Regimento de Infantaria n.º 10 — São Jacinto',-8.73,40.66,'Unidade do Exército em São Jacinto, Aveiro.'],
 ['tomar','Regimento de Infantaria n.º 15 — Tomar',-8.41,39.60,'Unidade de Infantaria do Exército, em Tomar.'],
 ['beja-ri','Regimento de Infantaria n.º 1 — Beja',-7.87,38.02,'Unidade de Infantaria do Exército, em Beja.'],
 ['tavira','Destacamento de Tavira — Exército',-7.65,37.13,'Presença/unidade do Exército na cidade de Tavira.'],
 ['abrantes','Regimento de Apoio Militar de Emergência — Abrantes',-8.20,39.46,'Unidade do Exército dedicada ao apoio militar de emergência.'],
 ['caldas','Escola de Sargentos do Exército — Caldas da Rainha',-9.14,39.40,'Estabelecimento de formação de sargentos do Exército.'],
 ['amadora','Regimento de Lanceiros n.º 2 — Amadora',-9.23,38.75,'Unidade do Exército sediada na Amadora.'],
 ['carregueira','Regimento de Comandos — Serra da Carregueira',-9.26,38.79,'Unidade de tropas especiais do Exército, na Serra da Carregueira.'],

 ['alfeite','Base Naval de Lisboa — Alfeite',-9.14,38.67,'Principal base naval da Marinha Portuguesa, no Alfeite.'],
 ['fuzileiros','Escola de Fuzileiros — Vale do Zebro',-9.04,38.66,'Estabelecimento de formação do Corpo de Fuzileiros.'],
 ['marinha','Sede da Marinha — Rua do Arsenal, Lisboa',-9.1385,38.7062,'Edifício Marinha, na Rua do Arsenal, junto ao Tejo, em Lisboa.'],
 ['hidrografico','Instituto Hidrográfico — Lisboa',-9.1585,38.7075,'Órgão da Marinha ligado à hidrografia e à oceanografia, na Rua das Trinas, em Lisboa.'],
 ['museumarinha','Museu de Marinha — Belém',-9.2080,38.6975,'Museu da Marinha Portuguesa, na Praça do Império, em Belém.'],
 ['pdelgada','Comando da Zona Militar dos Açores — Ponta Delgada',null,null,'Comando territorial do Exército nos Açores.',62,93],
 ['arrifes','Regimento de Guarnição n.º 2 — Arrifes',null,null,'Unidade do Exército na ilha de São Miguel, Açores.',55,108],
 ['angra','Regimento de Guarnição n.º 1 — Terceira',null,null,'Unidade do Exército na ilha Terceira, Açores.',91,105],
 ['funchal','Regimento de Guarnição n.º 3 — Funchal',null,null,'Unidade do Exército na Madeira.',102,229]
];

// Ramo das Forças Armadas a que pertence cada instalação (ids de BASES).
window.BASES_BRANCHES = {
 army: ["cmsm", "tancos", "mafra", "lamego", "vendasnovas", "queluz", "estremoz", "braga", "viseu", "vreal", "chaves", "saojacinto", "tomar", "beja-ri", "tavira", "abrantes", "caldas", "amadora", "carregueira", "pdelgada", "arrifes", "angra", "funchal"],
 navy: ["alfeite", "fuzileiros", "marinha", "hidrografico", "museumarinha"],
 air: ["ba1", "ba4", "ba5", "ba6", "ba8", "ba11", "am3"]
};
