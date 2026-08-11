export type MessierObject = { id: string; number: number; name: string; type: string; constellation?: string; description: string };

const KNOWN: Record<number, [string, string, string?]> = {
  1:["Nebulosa do Caranguejo","Remanescente de supernova","Touro"], 2:["","Aglomerado globular","Aquário"],
  3:["","Aglomerado globular","Cães de Caça"], 4:["","Aglomerado globular","Escorpião"], 5:["","Aglomerado globular","Serpente"],
  6:["Aglomerado da Borboleta","Aglomerado aberto","Escorpião"], 7:["Aglomerado de Ptolomeu","Aglomerado aberto","Escorpião"],
  8:["Nebulosa da Lagoa","Nebulosa de emissão","Sagitário"], 9:["","Aglomerado globular","Ofiúco"], 10:["","Aglomerado globular","Ofiúco"],
  11:["Aglomerado do Pato Selvagem","Aglomerado aberto","Escudo"], 13:["Grande Aglomerado de Hércules","Aglomerado globular","Hércules"],
  16:["Nebulosa da Águia","Nebulosa de emissão","Serpente"], 17:["Nebulosa Ômega","Nebulosa de emissão","Sagitário"],
  20:["Nebulosa Trífida","Nebulosa de emissão","Sagitário"], 27:["Nebulosa do Haltere","Nebulosa planetária","Raposa"],
  31:["Galáxia de Andrômeda","Galáxia espiral","Andrômeda"], 33:["Galáxia do Triângulo","Galáxia espiral","Triângulo"],
  40:["Winnecke 4","Estrela dupla","Ursa Maior"], 42:["Grande Nebulosa de Órion","Nebulosa de emissão","Órion"],
  44:["Aglomerado da Colmeia","Aglomerado aberto","Câncer"], 45:["Plêiades","Aglomerado aberto","Touro"],
  51:["Galáxia do Redemoinho","Galáxia espiral","Cães de Caça"], 57:["Nebulosa do Anel","Nebulosa planetária","Lira"],
  63:["Galáxia do Girassol","Galáxia espiral","Cães de Caça"], 64:["Galáxia do Olho Negro","Galáxia espiral","Cabeleira de Berenice"],
  81:["Galáxia de Bode","Galáxia espiral","Ursa Maior"], 82:["Galáxia do Charuto","Galáxia irregular","Ursa Maior"],
  87:["Virgo A","Galáxia elíptica","Virgem"], 97:["Nebulosa da Coruja","Nebulosa planetária","Ursa Maior"],
  101:["Galáxia do Cata-vento","Galáxia espiral","Ursa Maior"], 104:["Galáxia do Sombreiro","Galáxia espiral","Virgem"],
  110:["Galáxia satélite de Andrômeda","Galáxia elíptica","Andrômeda"],
};

export const MESSIER_CATALOG: MessierObject[] = Array.from({ length: 110 }, (_, index) => {
  const number = index + 1;
  const known = KNOWN[number];
  const name = known?.[0] || `Messier ${number}`;
  const type = known?.[1] || "Objeto de céu profundo";
  return { id: `M${number}`, number, name, type, constellation: known?.[2], description: `${name} integra o catálogo de 110 objetos de céu profundo compilado por Charles Messier.` };
});

