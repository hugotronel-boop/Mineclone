// ── Animals ─────────────────────────────────────────────────
var MOB_DEF={
  // Gibier
  rabbit:{color:0xc8a870,legColor:0xa08050,eyeColor:0xff6060,w:0.4,h:0.35,d:0.55,legH:0.2,label:'Lapin',hp:3,speed:3.5,drops:[{id:ITEM_RABBIT_MEAT,qty:1},{id:ITEM_FUR,qty:1}],tameable:false,hostile:false,flee:true},
  deer:{color:0xc07838,legColor:0x906028,eyeColor:0x201000,w:0.7,h:1.1,d:1.5,legH:0.65,label:'Cerf',hp:12,speed:3.0,drops:[{id:ITEM_VENISON,qty:2},{id:ITEM_LEATHER,qty:1}],tameable:false,hostile:false,flee:true},
  chicken:{color:0xf8f0d0,legColor:0xf0a020,eyeColor:0xff4000,w:0.35,h:0.5,d:0.5,legH:0.25,label:'Poule',hp:4,speed:2.0,drops:[{id:ITEM_CHICKEN_RAW,qty:1},{id:ITEM_FEATHER,qty:2}],tameable:false,hostile:false,flee:false},
  boar:{color:0x604838,legColor:0x402818,eyeColor:0xff2000,w:0.85,h:0.75,d:1.3,legH:0.4,label:'Sanglier',hp:18,speed:2.8,dmg:2,aggro:6,drops:[{id:ITEM_STEAK,qty:2},{id:ITEM_FAT,qty:1},{id:ITEM_LEATHER,qty:1}],tameable:false,hostile:false,aggressive:true},
  cow:{color:0x8B6914,legColor:0x5a4010,eyeColor:0x111111,w:0.9,h:1.0,d:1.6,legH:0.55,label:'Vache',hp:10,speed:1.8,drops:[{id:ITEM_STEAK,qty:2},{id:ITEM_LEATHER,qty:1}],tameable:false,hostile:false},
  wolf:{color:0x888888,legColor:0x555555,eyeColor:0xffdd00,w:0.7,h:0.75,d:1.2,legH:0.4,label:'Loup',hp:8,speed:2.8,drops:[],tameable:true,hostile:false},
  sheep:{color:0xdddddd,legColor:0x888855,eyeColor:0x111111,w:0.85,h:0.95,d:1.4,legH:0.5,label:'Mouton',hp:8,speed:2.0,drops:[{id:ITEM_WOOL,qty:1},{id:ITEM_STEAK,qty:1},{id:ITEM_LEATHER,qty:1}],tameable:false,hostile:false},
  // ── Rôdeur : mince, furtif, accroupi ──────────────────────
  rodeur:{color:0x2a2a3a,legColor:0x1a1a2a,eyeColor:0x00ffaa,
    w:0.65,h:0.85,d:0.65,legH:0.35,  // petit, bas sur pattes
    label:'Sauvage',hp:8,speed:3.6,dmg:1,aggro:16,
    drops:[{id:ITEM_FIBER,qty:2}],
    tameable:false,hostile:true,lightShy:true,groupSpawn:true},
  // ── Chasseur : grand, élancé, menaçant ─────────────────
  chasseur:{color:0x6a3a1a,legColor:0x3a1a08,eyeColor:0xff6600,
    w:0.85,h:1.4,d:0.85,legH:0.75,  // très grand, jambes longues
    label:'Chasseur pale',hp:20,speed:4.2,dmg:3,aggro:20,
    drops:[{id:ITEM_BONE,qty:1},{id:ITEM_LEATHER,qty:1}],
    tameable:false,hostile:true,lightAttracted:true,tracker:true},
  // ── Brute : massif, large, imposant ────────────────────
  brute:{color:0x1a1a1a,legColor:0x0a0a0a,eyeColor:0xff0000,
    w:1.6,h:1.7,d:1.6,legH:0.65,    // très large, trapu
    label:'Chef cannibale',hp:60,speed:1.6,dmg:5,aggro:12,
    drops:[{id:ITEM_IRON,qty:2},{id:ITEM_BONE,qty:2},{id:ITEM_FAT,qty:1}],
    tameable:false,hostile:true,unstoppable:true},
  // ── Mutant : difforme, asymétrique ─────────────────────
  mutant:{color:0x4a7a3a,legColor:0x2a5a1a,eyeColor:0xff2200,
    w:1.15,h:1.5,d:1.0,legH:0.65,   // corps asymétrique (large d'un côté)
    label:'Difforme',hp:24,speed:2.2,dmg:3,aggro:14,
    drops:[{id:ITEM_RESIN,qty:1}],tameable:false,hostile:true},
  // ── Guerrier : trapu, armé, compact ────────────────────
  guerrier:{color:0x8a4a2a,legColor:0x5a2a0a,eyeColor:0xff8800,
    w:1.0,h:1.1,d:1.0,legH:0.55,    // trapu, les bras larges
    label:'Guerrier tribal',hp:16,speed:3.2,dmg:2,aggro:10,
    drops:[{id:ITEM_BONE,qty:1}],tameable:false,hostile:true},
  // Serpent : neutre → attaque si on s'approche trop, venin
  snake:{color:0x2a6a18,legColor:0x1a4a08,eyeColor:0xff2200,w:0.25,h:0.2,d:0.7,legH:0.1,label:'Serpent',hp:5,speed:2.4,dmg:1,aggro:2.5,drops:[{id:ITEM_ANTIDOTE,qty:1,chance:0.4}],tameable:false,hostile:false,venomous:true,aggressive:true},
  // Loup agressif (la nuit) : attaque à vue dans un grand rayon
  wolfpack:{color:0x555555,legColor:0x333333,eyeColor:0xff4400,w:0.7,h:0.75,d:1.2,legH:0.4,label:'Loup sauvage',hp:10,speed:3.5,dmg:3,aggro:14,drops:[{id:ITEM_FUR,qty:1}],tameable:false,hostile:true,bleed:true}
};

// ── Textures animaux (canvas 16x16) ────────────────────────
var ANIMAL_TEX={};
function makeAnimalTex(drawFn){
  var cv=document.createElement('canvas');cv.width=cv.height=16;drawFn(cv.getContext('2d'));
  return new THREE.CanvasTexture(cv);
}
function getAnimalTex(type){
  if(ANIMAL_TEX[type])return ANIMAL_TEX[type];
  var t={};
  var fns={
    cow:function(ctx){
      // Corps : taches noires sur blanc/beige
      ctx.fillStyle='#e8d8a0';ctx.fillRect(0,0,16,16);
      ctx.fillStyle='#222';
      ctx.fillRect(0,0,7,6);ctx.fillRect(10,2,6,5);ctx.fillRect(3,10,5,6);ctx.fillRect(11,9,5,7);
      ctx.fillStyle='#f0e0b0';ctx.fillRect(1,1,5,4);ctx.fillRect(11,3,4,3);
    },
    cowLeg:function(ctx){ctx.fillStyle='#c8b888';ctx.fillRect(0,0,16,16);ctx.fillStyle='#222';ctx.fillRect(0,12,16,4);ctx.fillRect(6,0,4,16);},
    cowHead:function(ctx){
      ctx.fillStyle='#e8d8a0';ctx.fillRect(0,0,16,16);
      ctx.fillStyle='#222';ctx.fillRect(0,0,5,5);ctx.fillRect(11,2,5,4);
      // Museau rose
      ctx.fillStyle='#f0b0a0';ctx.fillRect(4,10,8,5);
      ctx.fillStyle='#cc8880';ctx.fillRect(5,12,2,2);ctx.fillRect(9,12,2,2);
    },
    sheep:function(ctx){
      // Laine blanche avec texture bouclée
      ctx.fillStyle='#e8e8e8';ctx.fillRect(0,0,16,16);
      for(var i=0;i<16;i+=4)for(var j=0;j<16;j+=4){
        ctx.fillStyle=((i+j)%8===0)?'#d0d0d0':'#f0f0f0';
        ctx.beginPath();ctx.arc(i+2,j+2,2,0,Math.PI*2);ctx.fill();
      }
    },
    sheepLeg:function(ctx){ctx.fillStyle='#888866';ctx.fillRect(0,0,16,16);ctx.fillStyle='#666644';ctx.fillRect(3,0,4,16);ctx.fillRect(9,0,4,16);},
    sheepHead:function(ctx){
      ctx.fillStyle='#ddd';ctx.fillRect(0,0,16,16);
      ctx.fillStyle='#aaa';ctx.fillRect(0,0,16,6);// museau
      ctx.fillStyle='#000';ctx.fillRect(3,2,3,3);ctx.fillRect(10,2,3,3);// yeux
      ctx.fillStyle='#e8c0b8';ctx.fillRect(5,9,6,5);// museau rose
      ctx.fillStyle='#c09090';ctx.fillRect(6,11,2,2);ctx.fillRect(9,11,2,2);
    },
    wolf:function(ctx){
      ctx.fillStyle='#888888';ctx.fillRect(0,0,16,16);
      // Motif pelage : variations grises
      ctx.fillStyle='#666';ctx.fillRect(0,0,8,4);ctx.fillRect(8,4,8,4);ctx.fillRect(0,8,8,4);ctx.fillRect(8,12,8,4);
      ctx.fillStyle='#aaa';ctx.fillRect(2,6,3,3);ctx.fillRect(10,2,3,3);ctx.fillRect(6,10,4,3);
      // Ventre clair
      ctx.fillStyle='#c0c0b0';ctx.fillRect(4,12,8,4);
    },
    wolfLeg:function(ctx){ctx.fillStyle='#666';ctx.fillRect(0,0,16,16);ctx.fillStyle='#888';ctx.fillRect(3,0,4,10);ctx.fillRect(9,0,4,10);ctx.fillStyle='#444';ctx.fillRect(0,10,16,6);},
    wolfHead:function(ctx){
      ctx.fillStyle='#888';ctx.fillRect(0,0,16,16);
      ctx.fillStyle='#aaa';ctx.fillRect(2,2,12,8);// museau clair
      ctx.fillStyle='#ffdd00';ctx.fillRect(3,3,3,3);ctx.fillRect(10,3,3,3);// yeux jaunes
      ctx.fillStyle='#222';ctx.fillRect(4,4,1,1);ctx.fillRect(11,4,1,1);// pupilles
      ctx.fillStyle='#c8b8a0';ctx.fillRect(4,11,8,4);// museau beige
      ctx.fillStyle='#cc2222';ctx.fillRect(6,13,4,2);// gueule
    },
    wolfpack:function(ctx){// Loup sauvage plus sombre
      ctx.fillStyle='#555';ctx.fillRect(0,0,16,16);
      ctx.fillStyle='#333';ctx.fillRect(0,0,7,5);ctx.fillRect(9,4,7,5);ctx.fillRect(0,9,6,7);ctx.fillRect(10,10,6,6);
      ctx.fillStyle='#777';ctx.fillRect(3,7,3,3);ctx.fillRect(10,3,3,3);
      ctx.fillStyle='#ff2200';ctx.fillRect(6,5,4,2);// cicatrice rouge
    },
    wolfpackHead:function(ctx){
      ctx.fillStyle='#3a3a3a';ctx.fillRect(0,0,16,16);
      ctx.fillStyle='#222';ctx.fillRect(0,0,16,5);
      ctx.fillStyle='#ff3300';ctx.fillRect(2,4,5,4);ctx.fillRect(9,4,5,4);
      ctx.fillStyle='#ffaa00';ctx.fillRect(3,5,2,2);ctx.fillRect(10,5,2,2);
      ctx.fillStyle='#111';ctx.fillRect(4,6,1,1);ctx.fillRect(11,6,1,1);
      ctx.fillStyle='#aa2200';ctx.fillRect(1,2,6,1); // cicatrice
      ctx.fillStyle='#c8b090';ctx.fillRect(4,10,8,5);
      ctx.fillStyle='#7a2010';ctx.fillRect(5,12,6,3);
      ctx.fillStyle='#f0e8d0';ctx.fillRect(5,11,1,3);ctx.fillRect(7,11,1,3);ctx.fillRect(9,11,1,3);
    },
    wolfpackLeg:function(ctx){ctx.fillStyle='#333';ctx.fillRect(0,0,16,16);ctx.fillStyle='#222';ctx.fillRect(0,10,16,6);ctx.fillStyle='#555';ctx.fillRect(4,0,3,10);},
    rabbit:function(ctx){
      ctx.fillStyle='#c8a870';ctx.fillRect(0,0,16,16);
      // Fourrure douce : variations
      ctx.fillStyle='#a88050';
      ctx.fillRect(0,0,5,5);ctx.fillRect(11,3,5,5);ctx.fillRect(2,11,5,5);ctx.fillRect(10,12,6,4);
      ctx.fillStyle='#e0c090';ctx.fillRect(4,4,8,8);// ventre clair
    },
    rabbitHead:function(ctx){
      ctx.fillStyle='#c8a870';ctx.fillRect(0,0,16,16);
      ctx.fillStyle='#e0c090';ctx.fillRect(3,8,10,6);// museau
      ctx.fillStyle='#ff6060';ctx.fillRect(5,4,2,2);ctx.fillRect(9,4,2,2);// yeux roses
      ctx.fillStyle='#cc8080';ctx.fillRect(7,10,2,2);// nez
    },
    rabbitEar:function(ctx){
      ctx.fillStyle='#c8a870';ctx.fillRect(0,0,16,16);
      ctx.fillStyle='#f0a0a0';ctx.fillRect(4,0,8,14);// intérieur rose
    },
    deer:function(ctx){
      ctx.fillStyle='#c07838';ctx.fillRect(0,0,16,16);
      // Taches blanches caractéristiques
      ctx.fillStyle='#e8c878';
      ctx.fillRect(2,2,3,3);ctx.fillRect(10,3,3,3);ctx.fillRect(4,8,3,3);ctx.fillRect(11,9,3,3);ctx.fillRect(7,13,4,3);
      ctx.fillStyle='#f0e0c0';ctx.fillRect(5,5,6,5);// ventre
    },
    deerLeg:function(ctx){ctx.fillStyle='#906028';ctx.fillRect(0,0,16,16);ctx.fillStyle='#c07838';ctx.fillRect(3,0,4,10);ctx.fillRect(9,0,4,10);ctx.fillStyle='#181008';ctx.fillRect(0,12,16,4);},
    deerHead:function(ctx){
      ctx.fillStyle='#c07838';ctx.fillRect(0,0,16,16);
      ctx.fillStyle='#f0e0c0';ctx.fillRect(4,10,8,5);// museau clair
      ctx.fillStyle='#201000';ctx.fillRect(4,4,3,3);ctx.fillRect(9,4,3,3);// yeux
      ctx.fillStyle='#222';ctx.fillRect(5,5,1,1);ctx.fillRect(10,5,1,1);// pupilles
      ctx.fillStyle='#e08070';ctx.fillRect(6,12,4,2);// truffe
    },
    chicken:function(ctx){
      ctx.fillStyle='#f8f0d0';ctx.fillRect(0,0,16,16);
      // Plumes : stries légères
      for(var i=0;i<8;i++){ctx.fillStyle='rgba(200,180,100,0.3)';ctx.fillRect(i*2,0,1,16);}
      ctx.fillStyle='#e8d8b0';ctx.fillRect(0,10,16,6);// ventre
    },
    chickenHead:function(ctx){
      ctx.fillStyle='#f8f0d0';ctx.fillRect(0,0,16,16);
      ctx.fillStyle='#ff8800';ctx.fillRect(3,8,10,6);// bec
      ctx.fillStyle='#ff2200';ctx.fillRect(5,4,6,4);// crête
      ctx.fillStyle='#ff4400';ctx.fillRect(4,3,8,3);
      ctx.fillStyle='#111';ctx.fillRect(4,6,3,3);ctx.fillRect(9,6,3,3);// yeux
      ctx.fillStyle='#ffaa00';ctx.fillRect(5,9,6,3);// bec détail
    },
    boar:function(ctx){
      ctx.fillStyle='#604838';ctx.fillRect(0,0,16,16);
      // Pelage rêche : taches sombres
      ctx.fillStyle='#402818';
      ctx.fillRect(0,0,6,5);ctx.fillRect(10,2,6,6);ctx.fillRect(2,10,5,6);ctx.fillRect(11,11,5,5);
      // Dos plus sombre (crinière)
      ctx.fillStyle='#281408';ctx.fillRect(0,0,16,4);
      // Ventre plus clair
      ctx.fillStyle='#806050';ctx.fillRect(4,12,8,4);
    },
    boarHead:function(ctx){
      ctx.fillStyle='#604838';ctx.fillRect(0,0,16,16);
      ctx.fillStyle='#402818';ctx.fillRect(0,0,16,4);// front sombre
      ctx.fillStyle='#ff2000';ctx.fillRect(3,4,3,3);ctx.fillRect(10,4,3,3);// yeux rouges
      ctx.fillStyle='#808080';ctx.fillRect(4,12,8,4);// groin
      ctx.fillStyle='#505050';ctx.fillRect(5,13,2,2);ctx.fillRect(9,13,2,2);// narines
      // Défenses
      ctx.fillStyle='#f0e8b0';ctx.fillRect(2,13,3,2);ctx.fillRect(11,13,3,2);
    },
    // ── MUTANT : peau pustuleuse, bras asymétrique ──────────
    mutant:function(ctx){
      // Peau verte malsaine avec veines
      ctx.fillStyle='#3d6a2a';ctx.fillRect(0,0,16,16);
      // Zones nécrosées
      ctx.fillStyle='#1a3a0a';ctx.fillRect(0,0,7,7);ctx.fillRect(9,8,7,8);
      ctx.fillStyle='#5a8a30';ctx.fillRect(3,3,5,5);ctx.fillRect(10,1,5,5);
      // Pustules jaune-vert
      ctx.fillStyle='#aacc20';ctx.fillRect(1,9,3,3);ctx.fillRect(8,2,2,2);ctx.fillRect(12,11,3,3);ctx.fillRect(5,13,2,2);
      ctx.fillStyle='#ccee40';ctx.fillRect(2,10,1,1);ctx.fillRect(13,12,1,1);
      // Veines sombres
      ctx.fillStyle='#0a2a05';ctx.fillRect(6,0,1,16);ctx.fillRect(11,6,1,8);
      // Chair exposée
      ctx.fillStyle='#c06040';ctx.fillRect(4,7,3,2);
    },
    mutantHead:function(ctx){
      ctx.fillStyle='#3d6a2a';ctx.fillRect(0,0,16,16);
      // Crâne déformé (asymétrique)
      ctx.fillStyle='#1a3a0a';ctx.fillRect(0,0,8,6);
      ctx.fillStyle='#5a8a30';ctx.fillRect(8,0,8,4);
      // Oeil gauche (rouge, grand) / droit (petit)
      ctx.fillStyle='#ff2200';ctx.fillRect(2,5,5,5);
      ctx.fillStyle='#cc0000';ctx.fillRect(3,6,3,3);
      ctx.fillStyle='#ff4400';ctx.fillRect(10,6,4,3);
      // Bouche déchirée
      ctx.fillStyle='#cc0000';ctx.fillRect(3,12,10,3);
      ctx.fillStyle='#f0f0e0';ctx.fillRect(4,12,2,2);ctx.fillRect(7,12,2,2);ctx.fillRect(11,12,2,2);// dents
      // Pustule front
      ctx.fillStyle='#aacc20';ctx.fillRect(11,1,3,3);ctx.fillRect(12,2,1,1);
    },
    mutantLeg:function(ctx){
      ctx.fillStyle='#3d6a2a';ctx.fillRect(0,0,16,16);
      ctx.fillStyle='#1a3a0a';ctx.fillRect(0,0,7,16);
      ctx.fillStyle='#5a8a30';ctx.fillRect(8,0,8,10);
      ctx.fillStyle='#aacc20';ctx.fillRect(2,6,3,3);ctx.fillRect(10,12,3,3);
    },
    // ── GUERRIER : armure bois/os, heaume, torse large ───
    guerrier:function(ctx){
      // Armure composée (os + cuir + terre)
      ctx.fillStyle='#6a3a18';ctx.fillRect(0,0,16,16);
      // Plaques d'os sur le torse
      ctx.fillStyle='#d8c898';ctx.fillRect(1,1,6,7);ctx.fillRect(9,1,6,7);ctx.fillRect(1,9,6,6);ctx.fillRect(9,9,6,6);
      ctx.fillStyle='#b8a878';ctx.fillRect(2,2,4,5);ctx.fillRect(10,2,4,5);ctx.fillRect(2,10,4,4);ctx.fillRect(10,10,4,4);
      // Jointures cuir sombre
      ctx.fillStyle='#3a1a08';ctx.fillRect(7,0,2,16);ctx.fillRect(0,7,16,2);
      // Ligatures
      ctx.fillStyle='#8a5a28';ctx.fillRect(0,3,2,2);ctx.fillRect(14,3,2,2);ctx.fillRect(0,11,2,2);ctx.fillRect(14,11,2,2);
      // Tache de sang séché
      ctx.fillStyle='#550010';ctx.fillRect(3,4,2,3);
    },
    guerrierHead:function(ctx){
      // Heaume fait de crânes et os
      ctx.fillStyle='#d0c090';ctx.fillRect(0,0,16,16);
      // Structure heaume
      ctx.fillStyle='#a09060';ctx.fillRect(0,0,16,5);ctx.fillRect(0,12,16,4);
      ctx.fillStyle='#c0a870';ctx.fillRect(1,1,14,3);
      // Fente pour les yeux (orange brillant)
      ctx.fillStyle='#222';ctx.fillRect(1,5,14,4);
      ctx.fillStyle='#ff6600';ctx.fillRect(2,6,5,2);ctx.fillRect(9,6,5,2);
      ctx.fillStyle='#ffaa00';ctx.fillRect(3,6,3,1);ctx.fillRect(10,6,3,1);
      // Déco crâne sur le front
      ctx.fillStyle='#1a1a1a';ctx.fillRect(6,0,4,4);
      ctx.fillStyle='#f0e8d0';ctx.fillRect(7,1,2,2);
      // Cicatrice
      ctx.fillStyle='#aa2200';ctx.fillRect(4,9,1,5);ctx.fillRect(5,10,1,3);
    },
    guerrierLeg:function(ctx){
      ctx.fillStyle='#6a3a18';ctx.fillRect(0,0,16,16);
      ctx.fillStyle='#d8c898';ctx.fillRect(1,0,6,9);ctx.fillRect(9,0,6,9);
      ctx.fillStyle='#b8a878';ctx.fillRect(2,1,4,7);ctx.fillRect(10,1,4,7);
      ctx.fillStyle='#3a1a08';ctx.fillRect(0,9,16,7);
      ctx.fillStyle='#8a5a28';ctx.fillRect(0,8,16,2);
    },
    // ── RÔDEUR : tenue de camouflage, silhouette basse ───
    rodeur:function(ctx){
      // Tenue déchirée sombre, bandes de camouflage
      ctx.fillStyle='#1e1e2e';ctx.fillRect(0,0,16,16);
      // Bandes camouflage
      ctx.fillStyle='#2a2a3e';ctx.fillRect(0,2,16,3);ctx.fillRect(0,9,16,3);
      ctx.fillStyle='#141420';ctx.fillRect(0,5,16,4);ctx.fillRect(0,12,16,4);
      // Détails chiffons
      ctx.fillStyle='#3a3a50';ctx.fillRect(1,0,3,2);ctx.fillRect(12,3,3,2);ctx.fillRect(2,14,4,2);
      // Reflets téal caractéristiques
      ctx.fillStyle='#006655';ctx.fillRect(7,0,2,16);// bande centrale
      ctx.fillStyle='#004444';ctx.fillRect(0,7,16,2);// bande horizontale
      // Taches luminescentes
      ctx.fillStyle='#00ffcc';ctx.fillRect(6,6,1,1);ctx.fillRect(9,6,1,1);ctx.fillRect(6,9,1,1);ctx.fillRect(9,9,1,1);
    },
    rodeurHead:function(ctx){
      // Masque intégral opaque, yeux lumineux
      ctx.fillStyle='#141420';ctx.fillRect(0,0,16,16);
      // Capuche texture chiffon
      ctx.fillStyle='#1e1e2e';ctx.fillRect(1,0,14,7);
      ctx.fillStyle='#0a0a18';ctx.fillRect(0,7,16,4);// ombre sous yeux
      // Yeux : lueur téal intense
      ctx.fillStyle='#00ffaa';ctx.fillRect(2,4,5,4);ctx.fillRect(9,4,5,4);
      ctx.fillStyle='#00cc88';ctx.fillRect(3,5,3,2);ctx.fillRect(10,5,3,2);
      ctx.fillStyle='#00ffee';ctx.fillRect(4,5,1,1);ctx.fillRect(11,5,1,1);// reflet
      // Bouche : fente avec dents
      ctx.fillStyle='#006655';ctx.fillRect(4,11,8,3);
      ctx.fillStyle='#00ffcc';ctx.fillRect(5,11,1,2);ctx.fillRect(7,11,1,2);ctx.fillRect(9,11,1,2);
    },
    rodeurLeg:function(ctx){
      ctx.fillStyle='#1e1e2e';ctx.fillRect(0,0,16,16);
      ctx.fillStyle='#141420';ctx.fillRect(0,0,7,16);
      ctx.fillStyle='#006655';ctx.fillRect(7,0,2,16);
      ctx.fillStyle='#00ffcc';ctx.fillRect(7,5,2,2);ctx.fillRect(7,11,2,2);
    },
    // ── CHASSEUR : grand, primitif, marqué de runes ──────
    chasseur:function(ctx){
      // Chair pâle cannibale + sang + runes
      ctx.fillStyle='#d0c8b8';ctx.fillRect(0,0,16,16);
      ctx.fillStyle='#b8b0a0';ctx.fillRect(0,0,16,4);ctx.fillRect(0,10,16,6);
      ctx.fillStyle='#8a1a10';
      ctx.fillRect(3,1,1,4);ctx.fillRect(2,2,3,1);
      ctx.fillRect(11,1,1,5);ctx.fillRect(10,3,3,1);
      ctx.fillRect(6,8,4,1);ctx.fillRect(7,6,2,5);
      ctx.fillStyle='#5a1010';ctx.fillRect(0,7,16,2);
      ctx.fillStyle='#efe6c8';ctx.fillRect(1,12,3,3);ctx.fillRect(12,4,3,3);
    },
    chasseurHead:function(ctx){
      ctx.fillStyle='#d8d0c4';ctx.fillRect(0,0,16,16);
      ctx.fillStyle='#1a0a00';ctx.fillRect(0,3,16,5);
      ctx.fillStyle='#ff5500';ctx.fillRect(2,4,5,4);ctx.fillRect(9,4,5,4);
      ctx.fillStyle='#ffcc44';ctx.fillRect(3,5,2,2);ctx.fillRect(10,5,2,2);
      ctx.fillStyle='#8a1a10';ctx.fillRect(0,8,4,2);ctx.fillRect(12,8,4,2);
      ctx.fillStyle='#3a1010';ctx.fillRect(3,11,10,5);
      ctx.fillStyle='#f8f0e0';ctx.fillRect(4,11,2,3);ctx.fillRect(7,11,2,4);ctx.fillRect(10,11,2,3);
      ctx.fillStyle='#8a1010';ctx.fillRect(5,14,6,2);
      ctx.fillStyle='#efe6c8';ctx.fillRect(4,0,8,3);
    },
    chasseurLeg:function(ctx){
      // Jambes avec ligatures et scarifications
      ctx.fillStyle='#7a4820';ctx.fillRect(0,0,16,16);
      ctx.fillStyle='#4a2808';ctx.fillRect(0,10,16,6);// jambières sombres
      ctx.fillStyle='#8a5828';ctx.fillRect(3,0,4,10);ctx.fillRect(9,0,4,10);
      // Ligatures
      ctx.fillStyle='#3a1a00';ctx.fillRect(0,5,16,1);ctx.fillRect(0,10,16,1);
      // Rune
      ctx.fillStyle='#e87830';ctx.fillRect(6,2,1,3);ctx.fillRect(5,3,3,1);
    },
    // ── BRUTE : colosse noir, cicatrices, blindage os ────
    brute:function(ctx){
      // Chair sombre, énorme, blindée d'os
      ctx.fillStyle='#111118';ctx.fillRect(0,0,16,16);
      // Plaques d'os (protection naturelle)
      ctx.fillStyle='#d0c890';ctx.fillRect(0,0,5,5);ctx.fillRect(11,0,5,5);ctx.fillRect(0,11,5,5);ctx.fillRect(11,11,5,5);
      ctx.fillStyle='#b0a870';ctx.fillRect(1,1,3,3);ctx.fillRect(12,1,3,3);ctx.fillRect(1,12,3,3);ctx.fillRect(12,12,3,3);
      // Chair noire avec cicatrices
      ctx.fillStyle='#1a1a22';ctx.fillRect(5,0,6,16);ctx.fillRect(0,5,16,6);
      // Cicatrices rougeoyantes
      ctx.fillStyle='#aa1100';ctx.fillRect(3,6,10,1);ctx.fillRect(6,3,1,10);
      ctx.fillStyle='#660a00';ctx.fillRect(2,8,12,1);ctx.fillRect(8,2,1,12);
      // Veines lumineuses (énergie corrompue)
      ctx.fillStyle='#550000';ctx.fillRect(7,0,2,16);ctx.fillRect(0,7,16,2);
    },
    bruteHead:function(ctx){
      // Crâne massif, cornes d'os, yeux rouge sang
      ctx.fillStyle='#0a0a10';ctx.fillRect(0,0,16,16);
      // Plaques d'os frontales
      ctx.fillStyle='#c8c088';ctx.fillRect(0,0,16,6);
      ctx.fillStyle='#a8a068';ctx.fillRect(1,1,14,4);
      // Cornes (pointes d'os)
      ctx.fillStyle='#d0c890';ctx.fillRect(1,0,3,3);ctx.fillRect(12,0,3,3);
      ctx.fillStyle='#b8b070';ctx.fillRect(2,0,2,2);ctx.fillRect(13,0,2,2);
      // Yeux : rouge sang, grands, intimidants
      ctx.fillStyle='#cc0000';ctx.fillRect(1,5,6,5);ctx.fillRect(9,5,6,5);
      ctx.fillStyle='#ff0000';ctx.fillRect(2,6,4,3);ctx.fillRect(10,6,4,3);
      ctx.fillStyle='#ff4400';ctx.fillRect(3,7,2,1);ctx.fillRect(11,7,2,1);
      // Pas de bouche visible (mastique sa proie)
      ctx.fillStyle='#1a0a00';ctx.fillRect(2,11,12,4);
      // Dents massives
      ctx.fillStyle='#d0c890';ctx.fillRect(3,11,2,3);ctx.fillRect(7,11,2,4);ctx.fillRect(11,11,2,3);
    },
    bruteLeg:function(ctx){
      // Jambes comme des troncs d'arbre
      ctx.fillStyle='#0a0a10';ctx.fillRect(0,0,16,16);
      ctx.fillStyle='#d0c890';ctx.fillRect(0,0,5,4);ctx.fillRect(11,0,5,4);// plaque d'os
      ctx.fillStyle='#1a1a22';ctx.fillRect(4,0,8,16);
      ctx.fillStyle='#aa1100';ctx.fillRect(3,6,10,1);ctx.fillRect(3,11,10,1);// cicatrices
      ctx.fillStyle='#550000';ctx.fillRect(7,0,2,16);// veine centrale
    },
    snake:function(ctx){
      ctx.fillStyle='#2a6a18';ctx.fillRect(0,0,16,16);
      // Écailles : motif losanges
      for(var i=0;i<4;i++)for(var j=0;j<4;j++){
        ctx.fillStyle=(i+j)%2===0?'#3a8a20':'#1a5010';
        ctx.fillRect(i*4,j*4,4,4);
      }
      // Liseré ventral plus clair
      ctx.fillStyle='#88cc44';ctx.fillRect(6,0,4,16);
    },
    snakeHead:function(ctx){
      ctx.fillStyle='#2a6a18';ctx.fillRect(0,0,16,16);
      ctx.fillStyle='#ff2200';ctx.fillRect(3,5,4,4);ctx.fillRect(9,5,4,4);// yeux rouges
      ctx.fillStyle='#ff6600';ctx.fillRect(4,6,2,2);ctx.fillRect(10,6,2,2);// pupilles
      // Langue fourchue
      ctx.fillStyle='#ff2222';ctx.fillRect(6,13,4,2);ctx.fillRect(5,14,2,2);ctx.fillRect(9,14,2,2);
    }
  };
  // Corps
  var bodyFn=fns[type]||fns.cow;
  t.body=makeAnimalTex(bodyFn);
  // Tête
  var headFn=fns[type+'Head']||bodyFn;
  t.head=makeAnimalTex(headFn);
  // Pattes
  var legFn=fns[type+'Leg']||fns[type]||fns.cow;
  t.leg=makeAnimalTex(legFn);
  ANIMAL_TEX[type]=t;
  return t;
}

// Texture d'ombre partagée (créée une seule fois)
var _shadowTexCache=null;
function _sharedShadowTex(){
  if(_shadowTexCache)return _shadowTexCache;
  var cv=document.createElement('canvas');cv.width=cv.height=64;
  var ctx=cv.getContext('2d');
  var g=ctx.createRadialGradient(32,32,0,32,32,28);
  g.addColorStop(0,'rgba(0,0,0,0.6)');g.addColorStop(0.5,'rgba(0,0,0,0.3)');g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(32,32,28,20,0,0,Math.PI*2);ctx.fill();
  _shadowTexCache=new THREE.CanvasTexture(cv);
  return _shadowTexCache;
}
function buildAnimalMesh(type){
  var def=MOB_DEF[type],group=new THREE.Group();
  var tex=getAnimalTex(type);
  group.userData.legs=[];
  group.userData.segments=[];
  group.userData.arms=[];
  group.userData.jaws=[];
  group.userData.glow=[];

  function boxTex(w,h,d,texture,x,y,z){
    var g=new THREE.BoxGeometry(w,h,d);
    var m=new THREE.MeshBasicMaterial({map:texture});
    var mesh=new THREE.Mesh(g,m);mesh.position.set(x,y,z);group.add(mesh);return mesh;
  }
  function boxCol(w,h,d,color,x,y,z){
    var g=new THREE.BoxGeometry(w,h,d);
    var m=new THREE.MeshBasicMaterial({color:color});
    var mesh=new THREE.Mesh(g,m);mesh.position.set(x,y,z);group.add(mesh);return mesh;
  }
  function addLeg(w,h,d,t,x,y,z){
    var m=boxTex(w,h,d,t||tex.leg,x,y,z);
    group.userData.legs.push(m);return m;
  }
  function addArm(w,h,d,t,x,y,z){
    var m=boxTex(w,h,d,t||tex.leg,x,y,z);
    group.userData.arms.push(m);return m;
  }
  function glow(w,h,d,color,x,y,z){
    var m=boxCol(w,h,d,color,x,y,z);
    group.userData.glow.push(m);return m;
  }
  function mkTex(draw){return makeAnimalTex(draw);}

  var y0=def.legH,W=def.w,H=def.h,D=def.d,eye=def.eyeColor;

  // ════════════════════════════════════════════════
  //  ANIMAUX — silhouettes lisibles, style voxel
  // ════════════════════════════════════════════════
  if(type==='rabbit'){
    // Lapin : corps rond, grandes oreilles, pompon
    boxTex(W*1.15,H*1.05,D*0.95,tex.body,0,y0+H*0.52,0.02);
    boxCol(W*0.7,H*0.45,D*0.55,0xf2e0c4,0,y0+H*0.38,0.06); // ventre crème
    boxTex(W*0.92,W*0.78,W*0.88,tex.head,0,y0+H*1.05,D*0.28);
    boxCol(W*0.28,W*0.22,W*0.18,0xf4c8c0,-W*0.38,y0+H*0.98,D*0.32); // joues
    boxCol(W*0.28,W*0.22,W*0.18,0xf4c8c0, W*0.38,y0+H*0.98,D*0.32);
    boxCol(0.07,0.07,0.04,0x3a2010,-W*0.18,y0+H*1.12,D*0.28+W*0.46);
    boxCol(0.07,0.07,0.04,0x3a2010, W*0.18,y0+H*1.12,D*0.28+W*0.46);
    boxCol(0.04,0.04,0.02,0xfff8f0,-W*0.16,y0+H*1.14,D*0.28+W*0.48);
    boxCol(0.04,0.04,0.02,0xfff8f0, W*0.16,y0+H*1.14,D*0.28+W*0.48);
    boxCol(0.08,0.06,0.08,0xf08090,0,y0+H*0.98,D*0.28+W*0.50);
    var earT=mkTex(function(ctx){
      ctx.fillStyle='#d4b07a';ctx.fillRect(0,0,16,16);
      ctx.fillStyle='#f6c8c0';ctx.fillRect(4,1,8,13);
      ctx.fillStyle='#e8a8a0';ctx.fillRect(6,3,4,9);
    });
    var eL=boxTex(W*0.18,H*1.45,W*0.10,earT,-W*0.18,y0+H*1.78,D*0.16);eL.rotation.z=0.18;
    var eR=boxTex(W*0.18,H*1.45,W*0.10,earT, W*0.18,y0+H*1.78,D*0.16);eR.rotation.z=-0.18;
    boxCol(W*0.38,H*0.38,D*0.32,0xfff6ee,0,y0+H*0.42,-D*0.55); // pompon
    addLeg(W*0.14,y0*0.7,W*0.14,tex.leg,-W*0.22,y0*0.38, D*0.22);
    addLeg(W*0.14,y0*0.7,W*0.14,tex.leg, W*0.22,y0*0.38, D*0.22);
    addLeg(W*0.28,y0*0.85,W*0.36,tex.leg,-W*0.2,y0*0.42,-D*0.18);
    addLeg(W*0.28,y0*0.85,W*0.36,tex.leg, W*0.2,y0*0.42,-D*0.18);
  }
  else if(type==='deer'){
    // Cerf : élancé, cou, bois, croupe blanche
    boxTex(W*0.62,H*0.48,D*0.95,tex.body,0,y0+H*0.52,0);
    boxCol(W*0.4,H*0.28,D*0.55,0xf0e0c0,0,y0+H*0.38,0.02);
    boxTex(W*0.22,H*0.62,W*0.22,tex.body,0,y0+H*0.92,D*0.32); // cou
    boxTex(W*0.38,W*0.32,W*0.72,tex.head,0,y0+H+0.08,D*0.55);
    boxCol(0.055,0.055,0.03,0x1a1008,-W*0.12,y0+H+0.16,D*0.55+W*0.28);
    boxCol(0.055,0.055,0.03,0x1a1008, W*0.12,y0+H+0.16,D*0.55+W*0.28);
    boxCol(0.03,0.03,0.02,0xfff8e8,-W*0.11,y0+H+0.18,D*0.55+W*0.30);
    boxCol(0.03,0.03,0.02,0xfff8e8, W*0.11,y0+H+0.18,D*0.55+W*0.30);
    boxCol(W*0.16,W*0.12,W*0.28,0xf4e0c8,0,y0+H-0.02,D*0.55+W*0.42);
    boxCol(W*0.12,W*0.18,W*0.08,0xc07838,-W*0.2,y0+H+0.22,D*0.42); // oreilles
    boxCol(W*0.12,W*0.18,W*0.08,0xc07838, W*0.2,y0+H+0.22,D*0.42);
    var ant=0x7a4a1c, ant2=0x9a6830;
    boxCol(0.05,0.62,0.05,ant,-W*0.14,y0+H+0.52,D*0.38);
    boxCol(0.28,0.05,0.05,ant,-W*0.26,y0+H+0.68,D*0.38);
    boxCol(0.05,0.22,0.05,ant2,-W*0.40,y0+H+0.78,D*0.38);
    boxCol(0.05,0.16,0.05,ant2,-W*0.16,y0+H+0.82,D*0.38);
    boxCol(0.05,0.62,0.05,ant, W*0.14,y0+H+0.52,D*0.38);
    boxCol(0.28,0.05,0.05,ant, W*0.26,y0+H+0.68,D*0.38);
    boxCol(0.05,0.22,0.05,ant2, W*0.40,y0+H+0.78,D*0.38);
    boxCol(0.05,0.16,0.05,ant2, W*0.16,y0+H+0.82,D*0.38);
    boxCol(W*0.32,H*0.22,D*0.18,0xf8f0e0,0,y0+H*0.48,-D*0.48); // croupe blanche
    boxCol(W*0.08,H*0.28,D*0.08,0xc07838,0,y0+H*0.55,-D*0.58);
    addLeg(W*0.10,y0,W*0.10,tex.leg,-W*0.18,y0/2, D*0.30);
    addLeg(W*0.10,y0,W*0.10,tex.leg, W*0.18,y0/2, D*0.30);
    addLeg(W*0.10,y0,W*0.10,tex.leg,-W*0.18,y0/2,-D*0.28);
    addLeg(W*0.10,y0,W*0.10,tex.leg, W*0.18,y0/2,-D*0.28);
  }
  else if(type==='chicken'){
    // Poule : corps rond, crête, bec, ailes
    boxTex(W*1.25,H*0.95,D*1.15,tex.body,0,y0+H*0.52,0);
    boxCol(W*0.85,H*0.4,D*0.7,0xfff6dc,0,y0+H*0.32,0.04);
    boxTex(W*0.62,W*0.58,W*0.62,tex.head,0,y0+H*1.08,D*0.22);
    boxCol(0.05,0.05,0.03,0x222,-W*0.14,y0+H*1.14,D*0.22+W*0.34);
    boxCol(0.05,0.05,0.03,0x222, W*0.14,y0+H*1.14,D*0.22+W*0.34);
    boxCol(W*0.16,W*0.12,W*0.36,0xf0a020,0,y0+H*1.00,D*0.22+W*0.48); // bec
    boxCol(W*0.10,W*0.08,W*0.16,0xff8800,0,y0+H*0.96,D*0.22+W*0.58);
    var crestT=mkTex(function(ctx){ctx.fillStyle='#e01018';ctx.fillRect(0,0,16,16);ctx.fillStyle='#ff3a28';ctx.fillRect(3,1,10,8);ctx.fillStyle='#ff6650';ctx.fillRect(5,0,6,4);});
    boxTex(W*0.16,W*0.48,W*0.12,crestT,0,y0+H*1.48,D*0.24);
    boxCol(W*0.14,W*0.22,W*0.08,0xcc2020,0,y0+H*0.90,D*0.22+W*0.18); // barbillon
    var wingT=mkTex(function(ctx){ctx.fillStyle='#efe0b8';ctx.fillRect(0,0,16,16);ctx.fillStyle='#d8c490';for(var i=0;i<6;i++)ctx.fillRect(0,2+i*2,16,1);});
    boxTex(W*0.10,H*0.5,D*0.62,wingT,-W*0.68,y0+H*0.55,0.02);
    boxTex(W*0.10,H*0.5,D*0.62,wingT, W*0.68,y0+H*0.55,0.02);
    boxCol(W*0.22,H*0.28,D*0.22,0xe8d8a8,0,y0+H*0.55,-D*0.58); // queue
    addLeg(W*0.08,y0,W*0.08,tex.leg,-W*0.12,y0/2,0.04);
    addLeg(W*0.08,y0,W*0.08,tex.leg, W*0.12,y0/2,0.04);
    boxCol(W*0.22,0.04,W*0.18,0xf0a020,-W*0.12,0.02,0.08); // pattes
    boxCol(W*0.22,0.04,W*0.18,0xf0a020, W*0.12,0.02,0.08);
  }
  else if(type==='cow'){
    // Vache : taches, museau rose, pis, cornes
    boxTex(W*1.08,H*0.88,D*1.05,tex.body,0,y0+H*0.52,0);
    boxTex(W*0.68,W*0.60,W*0.78,tex.head,0,y0+H*0.88,D*0.55);
    boxCol(0.07,0.07,0.03,0x1a1208,-W*0.18,y0+H*0.98,D*0.55+W*0.40);
    boxCol(0.07,0.07,0.03,0x1a1208, W*0.18,y0+H*0.98,D*0.55+W*0.40);
    boxCol(0.03,0.03,0.02,0xfff,-W*0.16,y0+H*1.00,D*0.55+W*0.42);
    boxCol(0.03,0.03,0.02,0xfff, W*0.16,y0+H*1.00,D*0.55+W*0.42);
    boxCol(W*0.42,W*0.24,W*0.32,0xf4b8a8,0,y0+H*0.70,D*0.55+W*0.50);
    boxCol(0.05,0.04,0.03,0xc08078,-W*0.08,y0+H*0.68,D*0.55+W*0.66);
    boxCol(0.05,0.04,0.03,0xc08078, W*0.08,y0+H*0.68,D*0.55+W*0.66);
    boxCol(W*0.16,W*0.22,W*0.08,0xf4e8d0,-W*0.32,y0+H*1.16,D*0.42);
    boxCol(W*0.16,W*0.22,W*0.08,0xf4e8d0, W*0.32,y0+H*1.16,D*0.42);
    boxCol(W*0.08,W*0.16,W*0.08,0xf0e8d8,-W*0.22,y0+H*1.22,D*0.38); // cornes
    boxCol(W*0.08,W*0.16,W*0.08,0xf0e8d8, W*0.22,y0+H*1.22,D*0.38);
    boxCol(W*0.32,H*0.28,D*0.28,0xf4c8c0,0,y0+H*0.16,-D*0.08); // pis
    boxCol(W*0.08,H*0.12,D*0.08,0xe8a8a0,-W*0.1,y0+H*0.04,-D*0.08);
    boxCol(W*0.08,H*0.12,D*0.08,0xe8a8a0, W*0.1,y0+H*0.04,-D*0.08);
    boxCol(W*0.08,H*0.32,D*0.08,0x5a4010,0,y0+H*0.55,-D*0.58);
    boxCol(W*0.14,H*0.12,D*0.10,0x3a2808,0,y0+H*0.38,-D*0.62);
    addLeg(W*0.18,y0,W*0.18,tex.leg,-W*0.32,y0/2, D*0.32);
    addLeg(W*0.18,y0,W*0.18,tex.leg, W*0.32,y0/2, D*0.32);
    addLeg(W*0.18,y0,W*0.18,tex.leg,-W*0.32,y0/2,-D*0.32);
    addLeg(W*0.18,y0,W*0.18,tex.leg, W*0.32,y0/2,-D*0.32);
  }
  else if(type==='sheep'){
    // Mouton : laine bouffante, petite tête
    var woolT=mkTex(function(ctx){
      ctx.fillStyle='#f6f4f0';ctx.fillRect(0,0,16,16);
      for(var i=0;i<16;i+=4)for(var j=0;j<16;j+=4){
        ctx.fillStyle=((i+j)%8===0)?'#e4ddd4':'#ffffff';
        ctx.beginPath();ctx.arc(i+2,j+2,2.4,0,Math.PI*2);ctx.fill();
      }
    });
    boxTex(W*1.22,H*1.12,D*1.15,woolT,0,y0+H*0.55,0);
    boxTex(W*0.95,H*0.7,D*0.85,woolT,0,y0+H*0.62,0.08);
    boxTex(W*0.85,H*0.55,D*0.7,woolT,0,y0+H*0.48,-0.08);
    boxTex(W*0.42,W*0.42,W*0.50,tex.head,0,y0+H*0.68,D*0.62);
    boxCol(0.05,0.05,0.03,0x1a1208,-W*0.10,y0+H*0.76,D*0.62+W*0.28);
    boxCol(0.05,0.05,0.03,0x1a1208, W*0.10,y0+H*0.76,D*0.62+W*0.28);
    boxCol(W*0.24,W*0.16,W*0.20,0xf0c8c0,0,y0+H*0.56,D*0.62+W*0.36);
    boxCol(W*0.12,W*0.18,W*0.06,0xeee,-W*0.20,y0+H*0.90,D*0.52);
    boxCol(W*0.12,W*0.18,W*0.06,0xeee, W*0.20,y0+H*0.90,D*0.52);
    addLeg(W*0.14,y0,W*0.14,tex.leg,-W*0.26,y0/2, D*0.26);
    addLeg(W*0.14,y0,W*0.14,tex.leg, W*0.26,y0/2, D*0.26);
    addLeg(W*0.14,y0,W*0.14,tex.leg,-W*0.26,y0/2,-D*0.26);
    addLeg(W*0.14,y0,W*0.14,tex.leg, W*0.26,y0/2,-D*0.26);
  }
  else if(type==='wolf'||type==='wolfpack'){
    var dark=type==='wolfpack';
    var fur=dark?0x3a3a3a:0x9aa0a8, belly=dark?0x6a5a48:0xe8e0d0;
    boxTex(W*0.78,H*0.62,D*1.12,tex.body,0,y0+H*0.48,0);
    boxCol(W*0.55,H*0.32,D*0.7,belly,0,y0+H*0.32,0.04);
    boxTex(W*0.48,W*0.38,W*0.85,tex.head,0,y0+H*0.78,D*0.52);
    boxCol(0.07,0.07,0.03,eye,-W*0.14,y0+H*0.88,D*0.52+W*0.28);
    boxCol(0.07,0.07,0.03,eye, W*0.14,y0+H*0.88,D*0.52+W*0.28);
    boxCol(0.03,0.03,0.02,0x111,-W*0.14,y0+H*0.88,D*0.52+W*0.30);
    boxCol(0.03,0.03,0.02,0x111, W*0.14,y0+H*0.88,D*0.52+W*0.30);
    boxCol(W*0.20,W*0.16,W*0.42,belly,0,y0+H*0.66,D*0.52+W*0.52); // museau
    boxCol(W*0.12,W*0.06,W*0.10,dark?0xaa2222:0x333,0,y0+H*0.60,D*0.52+W*0.70);
    boxCol(W*0.14,W*0.28,W*0.08,fur,-W*0.20,y0+H*1.08,D*0.38);
    boxCol(W*0.14,W*0.28,W*0.08,fur, W*0.20,y0+H*1.08,D*0.38);
    boxCol(W*0.08,W*0.16,W*0.05,0xf0c8c0,-W*0.20,y0+H*1.02,D*0.42);
    boxCol(W*0.08,W*0.16,W*0.05,0xf0c8c0, W*0.20,y0+H*1.02,D*0.42);
    boxCol(W*0.16,H*0.22,D*0.62,fur,0,y0+H*0.58,-D*0.62); // queue
    boxCol(W*0.22,H*0.16,D*0.22,dark?0x888:0xddd,0,y0+H*0.62,-D*0.88);
    addLeg(W*0.14,y0,W*0.14,tex.leg,-W*0.24,y0/2, D*0.32);
    addLeg(W*0.14,y0,W*0.14,tex.leg, W*0.24,y0/2, D*0.32);
    addLeg(W*0.14,y0,W*0.14,tex.leg,-W*0.24,y0/2,-D*0.32);
    addLeg(W*0.14,y0,W*0.14,tex.leg, W*0.24,y0/2,-D*0.32);
    var collar=boxCol(W+0.06,0.08,D*0.38,0xff2222,0,y0+H*0.78,D*0.10);
    collar.visible=false;group.userData.collarMesh=collar;
  }
  else if(type==='boar'){
    // Sanglier : trapu, groin, défenses, crinière
    boxTex(W*1.12,H*0.82,D*1.08,tex.body,0,y0+H*0.42,0.04);
    boxCol(W*0.7,H*0.28,D*0.7,0x8a6a50,0,y0+H*0.22,0.04);
    boxTex(W*0.78,H*0.58,W*0.92,tex.head,0,y0+H*0.52,D*0.52);
    boxCol(0.06,0.06,0.03,0x1a1008,-W*0.20,y0+H*0.70,D*0.52+W*0.22);
    boxCol(0.06,0.06,0.03,0x1a1008, W*0.20,y0+H*0.70,D*0.52+W*0.22);
    boxCol(W*0.36,W*0.24,W*0.28,0x8a7060,0,y0+H*0.38,D*0.52+W*0.52); // groin
    boxCol(0.05,0.04,0.03,0x3a2a20,-W*0.08,y0+H*0.36,D*0.52+W*0.66);
    boxCol(0.05,0.04,0.03,0x3a2a20, W*0.08,y0+H*0.36,D*0.52+W*0.66);
    var tuskT=mkTex(function(ctx){ctx.fillStyle='#f8f0dc';ctx.fillRect(0,0,16,16);ctx.fillStyle='#ddd4b8';ctx.fillRect(0,10,16,6);});
    var tL=boxTex(W*0.07,W*0.07,W*0.40,tuskT,-W*0.24,y0+H*0.30,D*0.52+W*0.40);tL.rotation.z=0.50;
    var tR=boxTex(W*0.07,W*0.07,W*0.40,tuskT, W*0.24,y0+H*0.30,D*0.52+W*0.40);tR.rotation.z=-0.50;
    boxCol(W*0.16,W*0.18,W*0.08,0x4a3020,-W*0.28,y0+H*0.82,D*0.42);
    boxCol(W*0.16,W*0.18,W*0.08,0x4a3020, W*0.28,y0+H*0.82,D*0.42);
    boxCol(W*0.55,H*0.16,D*0.85,0x1a0c04,0,y0+H*0.88,0.02); // crinière
    boxCol(W*0.12,H*0.18,D*0.18,0x4a3020,0,y0+H*0.42,-D*0.58);
    addLeg(W*0.18,y0,W*0.20,tex.leg,-W*0.30,y0/2, D*0.28);
    addLeg(W*0.18,y0,W*0.20,tex.leg, W*0.30,y0/2, D*0.28);
    addLeg(W*0.18,y0,W*0.20,tex.leg,-W*0.30,y0/2,-D*0.28);
    addLeg(W*0.18,y0,W*0.20,tex.leg, W*0.30,y0/2,-D*0.28);
  }
  else if(type==='snake'){
    var scT=mkTex(function(ctx){
      for(var i=0;i<4;i++)for(var j=0;j<4;j++){ctx.fillStyle=(i+j)%2===0?'#48a838':'#1e6a14';ctx.fillRect(i*4,j*4,4,4);}
      ctx.fillStyle='#c8e868';ctx.fillRect(6,0,4,16);
    });
    var segs=[
      [W*0.85,H*0.95,D*0.32, 0,y0+H*0.70, D*0.42],
      [W*1.05,H*1.10,D*0.38, 0,y0+H*0.58, D*0.12],
      [W*1.15,H*1.15,D*0.40, 0,y0+H*0.55, -D*0.18],
      [W*0.95,H*0.95,D*0.34, 0,y0+H*0.48, -D*0.46],
      [W*0.70,H*0.70,D*0.28, 0,y0+H*0.38, -D*0.70],
      [W*0.45,H*0.45,D*0.22, 0,y0+H*0.28, -D*0.90]
    ];
    for(var si=0;si<segs.length;si++){
      var sg=segs[si];
      var sm=boxTex(sg[0],sg[1],sg[2],scT,sg[3],sg[4],sg[5]);
      group.userData.segments.push(sm);
    }
    boxTex(W*1.05,W*0.72,W*1.15,tex.head,0,y0+H*1.05,D*0.62);
    boxCol(0.08,0.08,0.03,0xffcc33,-W*0.14,y0+H*1.12,D*0.62+W*0.52);
    boxCol(0.08,0.08,0.03,0xffcc33, W*0.14,y0+H*1.12,D*0.62+W*0.52);
    boxCol(0.03,0.06,0.02,0x111,-W*0.14,y0+H*1.12,D*0.62+W*0.54);
    boxCol(0.03,0.06,0.02,0x111, W*0.14,y0+H*1.12,D*0.62+W*0.54);
    boxCol(0.03,0.03,0.16,0xff3355,0,y0+H*0.88,D*0.62+W*0.72);
    boxCol(0.02,0.02,0.10,0xff3355,-0.04,y0+H*0.86,D*0.62+W*0.86);
    boxCol(0.02,0.02,0.10,0xff3355, 0.04,y0+H*0.86,D*0.62+W*0.86);
  }

  // ════════════════════════════════════════════════
  //  ENNEMIS — cannibales humanoïdes (The Forest)
  // ════════════════════════════════════════════════
  else if(type==='rodeur'||type==='chasseur'||type==='brute'||type==='mutant'||type==='guerrier'){
    var kind=type;
    var skin=0xc9b396, skinD=0xa89070, skinS=0xe2d0b4;
    var cloth=0x3a2a1c, clothD=0x241810, paint=0x8a1a12, bone=0xe8dcc4, hair=0x1a1410, dirt=0x6a5840;
    if(kind==='rodeur'){skin=0xd8cfc0;skinD=0xb8b0a0;skinS=0xeee6d8;cloth=0x2a2218;hair=0x2a2418;}
    if(kind==='chasseur'){skin=0xc4a888;paint=0xf2ead8;hair=0x1c120c;}
    if(kind==='guerrier'){skin=0xb89670;paint=0xa01010;hair=0x0e0a08;cloth=0x4a2010;}
    if(kind==='brute'){skin=0xbba07e;skinD=0x8a7058;cloth=0x3a1810;hair=0x2a1a10;}
    if(kind==='mutant'){skin=0xc8d0b8;skinD=0x8a9a78;skinS=0xe8f0d8;cloth=0x3a4028;hair=0x4a6040;paint=0x5a2010;}

    var hunched=(kind==='rodeur'||kind==='mutant')?0.22:0.06;
    var scaleY=(kind==='brute')?1.05:(kind==='chasseur')?1.18:(kind==='rodeur')?0.92:1.0;
    var scaleX=(kind==='brute')?1.35:(kind==='rodeur')?0.78:(kind==='mutant')?1.12:1.0;
    var torsoH=0.52*scaleY, torsoW=0.40*scaleX, torsoD=0.26*scaleX;
    var hipY=y0+0.18;
    var chestY=hipY+torsoH*0.55;

    // bassin + pagne
    boxCol(torsoW*1.05,0.16,torsoD*1.1,cloth,0,hipY,0);
    boxCol(torsoW*0.7,0.20,torsoD*0.55,clothD,0,hipY-0.10,torsoD*0.12);
    // lanières
    boxCol(0.05,0.28,0.04,0x5a4030,-torsoW*0.28,hipY+0.06,torsoD*0.42);
    boxCol(0.05,0.28,0.04,0x5a4030, torsoW*0.28,hipY+0.06,torsoD*0.42);

    // ventre / thorax
    var belly=(kind==='brute')?1.45:1.0;
    boxCol(torsoW*belly,torsoH*0.72,torsoD*belly,skin,0,chestY-hunched*0.15,0.02);
    boxCol(torsoW*0.92,torsoH*0.22,torsoD*0.9,skinD,0,chestY+torsoH*0.28-hunched*0.1,0.01);
    // pecs / côtes
    boxCol(torsoW*0.28,0.10,0.06,skinS,-torsoW*0.22,chestY+torsoH*0.12,torsoD*0.42);
    boxCol(torsoW*0.28,0.10,0.06,skinS, torsoW*0.22,chestY+torsoH*0.12,torsoD*0.42);
    if(kind==='rodeur'||kind==='mutant'){
      for(var ri=0;ri<3;ri++) boxCol(torsoW*0.7,0.03,0.03,bone,0,chestY-0.06+ri*0.07,torsoD*0.48);
    }
    // peinture tribale
    if(kind==='guerrier'||kind==='chasseur'){
      boxCol(0.05,torsoH*0.5,0.04,paint,-torsoW*0.08,chestY,torsoD*0.5);
      boxCol(0.05,torsoH*0.35,0.04,paint, torsoW*0.16,chestY+0.04,torsoD*0.5);
    }
    if(kind==='brute'){
      boxCol(torsoW*1.15,torsoH*0.42,torsoD*1.2,skinD,0,chestY-0.12,0.04);
    }

    // tête
    var headS=(kind==='brute')?0.40:(kind==='rodeur')?0.30:0.34;
    var headY=chestY+torsoH*0.48+headS*0.55-hunched*0.25;
    var headZ=0.08+hunched*0.35;
    boxCol(headS,headS*1.12,headS*0.95,skin,0,headY,headZ);
    // orbites
    boxCol(0.10,0.08,0.04,0x1a120c,-headS*0.22,headY+headS*0.08,headZ+headS*0.46);
    boxCol(0.10,0.08,0.04,0x1a120c, headS*0.22,headY+headS*0.08,headZ+headS*0.46);
    glow(0.06,0.05,0.03,eye,-headS*0.22,headY+headS*0.08,headZ+headS*0.50);
    glow(0.06,0.05,0.03,eye, headS*0.22,headY+headS*0.08,headZ+headS*0.50);
    // nez / pommettes
    boxCol(0.06,0.07,0.05,skinD,0,headY-0.02,headZ+headS*0.48);
    // bouche
    boxCol(0.16,0.05,0.03,0x4a2018,0,headY-headS*0.28,headZ+headS*0.46);
    boxCol(0.12,0.03,0.02,bone,0,headY-headS*0.24,headZ+headS*0.48);
    // cheveux / crâne rasé + mèches
    if(kind==='brute'){
      boxCol(headS*1.05,0.08,headS,hair,0,headY+headS*0.52,headZ);
    } else {
      boxCol(headS*1.02,0.10,headS*0.9,hair,0,headY+headS*0.55,headZ-0.02);
      boxCol(0.08,0.22,0.08,hair,-headS*0.28,headY+headS*0.4,headZ-headS*0.2);
      boxCol(0.07,0.18,0.07,hair, headS*0.30,headY+headS*0.35,headZ-headS*0.15);
    }
    // peinture faciale
    if(kind==='guerrier'){
      boxCol(headS*0.9,0.05,0.03,paint,0,headY+headS*0.22,headZ+headS*0.48);
      boxCol(0.04,headS*0.7,0.03,paint,0,headY,headZ+headS*0.48);
    }
    if(kind==='chasseur'){
      boxCol(headS*0.5,0.04,0.03,0xf0e8d8,-headS*0.1,headY+0.06,headZ+headS*0.48);
    }
    // os dans les cheveux / collier
    boxCol(0.22,0.04,0.04,bone,0,chestY+torsoH*0.42,torsoD*0.35);
    boxCol(0.05,0.10,0.05,bone,-0.08,chestY+torsoH*0.32,torsoD*0.42);
    boxCol(0.05,0.10,0.05,bone, 0.08,chestY+torsoH*0.32,torsoD*0.42);

    // jambes
    var legH2=y0+0.02;
    var legW=(kind==='brute')?0.16:0.11;
    var lL=boxCol(legW,legH2,legW,skinD,-torsoW*0.22,legH2*0.5, 0.04);
    var rL=boxCol(legW,legH2,legW,skinD, torsoW*0.22,legH2*0.5, 0.04);
    group.userData.legs.push(lL,rL);
    // pieds
    boxCol(legW*1.4,0.07,legW*2.1,skinD,-torsoW*0.22,0.04,0.08);
    boxCol(legW*1.4,0.07,legW*2.1,skinD, torsoW*0.22,0.04,0.08);
    // genouillères os
    boxCol(legW*1.3,0.06,legW*1.3,bone,-torsoW*0.22,legH2*0.55,0.08);
    boxCol(legW*1.3,0.06,legW*1.3,bone, torsoW*0.22,legH2*0.55,0.08);

    // bras
    var armL=(kind==='chasseur')?0.58:(kind==='rodeur')?0.62:(kind==='mutant')?0.70:0.50;
    var armW=(kind==='brute')?0.16:0.10;
    var shoulderY=chestY+torsoH*0.28-hunched*0.15;
    var lA=boxCol(armW,armL,armW,skin,-torsoW*0.62,shoulderY-armL*0.35+hunched*0.1,0.04);
    var rA=boxCol(armW,armL,armW,skin, torsoW*0.62,shoulderY-armL*0.35+hunched*0.1,0.04);
    group.userData.arms.push(lA,rA);
    // mains
    boxCol(armW*1.2,0.10,armW*1.3,skin,-torsoW*0.62,shoulderY-armL*0.72,0.06);
    boxCol(armW*1.2,0.10,armW*1.3,skin, torsoW*0.62,shoulderY-armL*0.72,0.06);

    // arme dans la main droite (suit le bras)
    var wep=new THREE.Group();
    rA.add(wep);
    wep.position.set(armW*1.05,-armL*0.42,armW*0.7);
    wep.rotation.x=0.45;
    function wbox(w,h,d,col,x,y,z){
      var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:col}));
      m.position.set(x,y,z);wep.add(m);return m;
    }
    if(kind==='rodeur'){
      wbox(0.045,0.88,0.045,0x6a4a24,0,0.18,0);
      wbox(0.055,0.10,0.055,0x4a3010,0,-0.22,0);
      wbox(0.07,0.08,0.07,0x8a8880,0,0.58,0);
    } else if(kind==='brute'){
      wbox(0.13,0.52,0.13,0x4a3018,0,0.02,0);
      wbox(0.28,0.34,0.28,0x3a220e,0,0.40,0);
      wbox(0.08,0.14,0.08,bone,0.13,0.48,0.08);
      wbox(0.08,0.14,0.08,bone,-0.12,0.50,0.05);
      wbox(0.10,0.16,0.10,0x2a1a0c,0,0.55,0);
      wbox(0.11,0.12,0.11,0x5a4030,0,-0.24,0);
    } else {
      var axH=(kind==='chasseur')?0.80:0.64;
      wbox(0.05,axH,0.05,0x6a4428,0,0.06,0);
      wbox(0.30,0.16,0.08,0x8a8a82,0.14,axH*0.40,0);
      wbox(0.12,0.18,0.06,0x5a5a54,0.02,axH*0.40,0);
      wbox(0.22,0.05,0.05,0x6a6a64,0.18,axH*0.40,0);
      wbox(0.06,0.08,0.06,0x5a4030,0,-0.20,0);
    }
    group.userData.held=wep;

    // mutant : 3e bras
    if(kind==='mutant'){
      var eA=boxCol(0.09,0.55,0.09,skinD,0.05,chestY-0.05, -torsoD*0.55);
      group.userData.arms.push(eA);
      boxCol(0.11,0.09,0.11,skin,0.05,chestY-0.32,-torsoD*0.55);
    }
  }

  else {
    // fallback générique (ne devrait pas arriver)
    boxTex(W,H,D,tex.body,0,y0+H/2,0);
    boxTex(W*0.7,W*0.7,W*0.7,tex.head,0,y0+H+W*0.35,D*0.3);
    boxCol(0.07,0.07,0.01,eye,-W*0.22,y0+H+W*0.42,D*0.3+W*0.35);
    boxCol(0.07,0.07,0.01,eye, W*0.22,y0+H+W*0.42,D*0.3+W*0.35);
    addLeg(W*0.22,y0,W*0.22,tex.leg,-W*0.28,y0/2, D*0.3);
    addLeg(W*0.22,y0,W*0.22,tex.leg, W*0.28,y0/2, D*0.3);
    addLeg(W*0.22,y0,W*0.22,tex.leg,-W*0.28,y0/2,-D*0.3);
    addLeg(W*0.22,y0,W*0.22,tex.leg, W*0.28,y0/2,-D*0.3);
  }

  var hbCanvas=document.createElement('canvas');hbCanvas.width=64;hbCanvas.height=8;
  var hbTex=new THREE.CanvasTexture(hbCanvas);
  var hbMesh=new THREE.Mesh(new THREE.PlaneGeometry(1.0,0.12),new THREE.MeshBasicMaterial({map:hbTex,transparent:true}));
  hbMesh.position.set(0,y0+H+W*0.95,0);
  group.add(hbMesh);group.userData.hbMesh=hbMesh;group.userData.hbCanvas=hbCanvas;group.userData.hbTex=hbTex;
  return group;
}
function updateHealthBar(a){var def=MOB_DEF[a.type],hbCanvas=a.mesh.userData.hbCanvas;if(!hbCanvas)return;var ctx=hbCanvas.getContext('2d');ctx.clearRect(0,0,64,8);ctx.fillStyle='#333';ctx.fillRect(0,0,64,8);var frac=Math.max(0,a.hp/def.hp);ctx.fillStyle=frac>0.5?'#4f4':'#fa0';if(frac<0.25)ctx.fillStyle='#f44';ctx.fillRect(1,1,Math.round(62*frac),6);if(a.mesh.userData.hbTex)a.mesh.userData.hbTex._glTex=null;}
var animals=[];
var _playerShadowMesh=null;function _initPlayerShadow(){}
function spawnAnimal(type,wx,wy,wz){var def=MOB_DEF[type],mesh=buildAnimalMesh(type);mesh.position.set(wx,wy,wz);scene.add(mesh);var initYaw=Math.random()*Math.PI*2,a={type:type,mesh:mesh,pos:new THREE.Vector3(wx,wy,wz),vel:new THREE.Vector3(),hp:def.hp,maxHp:def.hp,onGround:false,tamed:false,yaw:initYaw,wanderTimer:0,wanderDir:new THREE.Vector3(Math.sin(initYaw),0,Math.cos(initYaw)),panicTimer:0,hitFlash:0,dead:false,dying:false,deathTimer:0,deathRot:0,deathRotTarget:0,loot:null,aiState:'wander',attackTimer:0,alertTimer:0,hunger:10+Math.random()*4,hungerTimer:0,eatTimer:0,sleepTimer:0,warnTimer:0,preyTarget:null,patrolRoute:null,patrolIdx:0,patrolWaitTimer:0,groupId:null};animals.push(a);updateHealthBar(a);return a;}
var spawnedChunks=new Set();
function trySpawnAnimalsInChunk(cx,cz){
  if(animals.length>=PERF.maxAnimals)return;
  var key=ckey(cx,cz);
  if(spawnedChunks.has(key))return;
  var chunkCx=cx*CHUNK_SIZE+8,chunkCz=cz*CHUNK_SIZE+8,isl=getIsland(chunkCx,chunkCz);
  if(isl===0){spawnedChunks.add(key);return;}
  spawnedChunks.add(key);
  if(hash(cx*7.3,cz*4.9,SEED+321)>0.62)return;
  var types=isl===1
    ?['cow','cow','sheep','sheep','sheep','sheep','sheep','rabbit','rabbit','rabbit','deer','deer','chicken','chicken','boar','wolf']
    :['cow','sheep','sheep','sheep','rabbit','rabbit','chicken'];
  var n=1+Math.floor(hash(cx,cz,SEED+888)*2);
  if(!isMobile&&hash(cx,cz,SEED+889)>0.55)n++;
  for(var si=0;si<n;si++){
    if(animals.length>=PERF.maxAnimals)break;
    var type=types[Math.floor(hash(cx*3.1+si,cz*6.7,SEED+555)*types.length)];
    var lx=2+Math.floor(hash(cx,cz+si,SEED+111)*12),lz=2+Math.floor(hash(cx+si,cz,SEED+222)*12);
    var ax=cx*CHUNK_SIZE+lx,az=cz*CHUNK_SIZE+lz,ay=getH(Math.floor(ax),Math.floor(az));
    if(ay<SEA_LEVEL||ay>SEA_LEVEL+60||isLake(ax,az))continue;
    spawnAnimal(type,ax,ay+2,az);
  }
}
var _pebbles=[],_pebbleSpawned={};
var _hasPouch=false,_pouchAmmo=0,_hasQuiver=false,_quiverAmmo=0;
function pourLooseAmmo(){
  if(_hasPouch){
    for(var i=0;i<INV.length&&_pouchAmmo<PEBBLE_POUCH_MAX;i++){
      if(!INV[i]||INV[i].id!==ITEM_PEBBLE||!INV[i].qty)continue;
      var add=Math.min(PEBBLE_POUCH_MAX-_pouchAmmo,INV[i].qty);
      _pouchAmmo+=add;INV[i].qty-=add;if(INV[i].qty<=0)INV[i]={id:0,qty:0};
    }
  }
  if(_hasQuiver){
    for(var j=0;j<INV.length&&_quiverAmmo<QUIVER_MAX;j++){
      if(!INV[j]||INV[j].id!==ITEM_ARROW||!INV[j].qty)continue;
      var add2=Math.min(QUIVER_MAX-_quiverAmmo,INV[j].qty);
      _quiverAmmo+=add2;INV[j].qty-=add2;if(INV[j].qty<=0)INV[j]={id:0,qty:0};
    }
  }
}
function migrateBagsFromInv(){
  for(var i=0;i<INV.length;i++){
    var it=INV[i];if(!it)continue;
    if(it.id===ITEM_PEBBLE_POUCH){
      _hasPouch=true;_pouchAmmo=Math.min(PEBBLE_POUCH_MAX,_pouchAmmo+(it.ammo||0));
      INV[i]={id:0,qty:0,ammo:0};
    } else if(it.id===ITEM_QUIVER){
      _hasQuiver=true;_quiverAmmo=Math.min(QUIVER_MAX,_quiverAmmo+(it.ammo||0));
      INV[i]={id:0,qty:0,ammo:0};
    }
  }
  pourLooseAmmo();
  if(typeof updateAmmoHud==='function')updateAmmoHud();
}
function grantBag(kind){
  if(kind==='pouch'){
    if(_hasPouch)showPopup('Pochette déjà équipée',player.pos.clone().add(new THREE.Vector3(0,1.5,0)));
    else { _hasPouch=true; showPopup('Pochette équipée — stockage extra',player.pos.clone().add(new THREE.Vector3(0,1.5,0))); }
  } else {
    if(_hasQuiver)showPopup('Carquois déjà équipé',player.pos.clone().add(new THREE.Vector3(0,1.5,0)));
    else { _hasQuiver=true; showPopup('Carquois équipé — stockage extra',player.pos.clone().add(new THREE.Vector3(0,1.5,0))); }
  }
  pourLooseAmmo();
  if(typeof updateAmmoHud==='function')updateAmmoHud();
  if(typeof syncHotbar==='function')syncHotbar();
  if(typeof saveGame==='function')saveGame(false);
}
function hasPebbleAmmo(){
  if(_hasPouch&&_pouchAmmo>0)return true;
  for(var i=0;i<INV.length;i++)if(INV[i]&&INV[i].id===ITEM_PEBBLE&&INV[i].qty>0)return true;
  return false;
}
function hasArrowAmmo(){
  if(_hasQuiver&&_quiverAmmo>0)return true;
  for(var i=0;i<INV.length;i++)if(INV[i]&&INV[i].id===ITEM_ARROW&&INV[i].qty>0)return true;
  return false;
}
function consumePebbleAmmo(){
  if(_hasPouch&&_pouchAmmo>0){_pouchAmmo--;if(typeof updateAmmoHud==='function')updateAmmoHud();return true;}
  for(var i=0;i<INV.length;i++){
    if(INV[i]&&INV[i].id===ITEM_PEBBLE&&INV[i].qty>0){
      INV[i].qty--;if(INV[i].qty<=0)INV[i]={id:0,qty:0};
      return true;
    }
  }
  return false;
}
function consumeArrowAmmo(){
  if(_hasQuiver&&_quiverAmmo>0){_quiverAmmo--;if(typeof updateAmmoHud==='function')updateAmmoHud();return true;}
  for(var i=0;i<INV.length;i++){
    if(INV[i]&&INV[i].id===ITEM_ARROW&&INV[i].qty>0){
      INV[i].qty--;if(INV[i].qty<=0)INV[i]={id:0,qty:0};
      return true;
    }
  }
  return false;
}
function updateAmmoHud(){
  var p=document.getElementById('ammo-pouch'),q=document.getElementById('ammo-quiver');
  if(p){
    p.style.display=_hasPouch?'flex':'none';
    var b=p.querySelector('b');if(b)b.textContent=String(_pouchAmmo);
    var cv=p.querySelector('canvas');
    if(cv&&_hasPouch&&typeof paintItemToCanvas==='function')paintItemToCanvas(cv,ITEM_PEBBLE_POUCH,32);
    p.style.opacity=_pouchAmmo>0?'1':'0.45';
  }
  if(q){
    q.style.display=_hasQuiver?'flex':'none';
    var b2=q.querySelector('b');if(b2)b2.textContent=String(_quiverAmmo);
    var cv2=q.querySelector('canvas');
    if(cv2&&_hasQuiver&&typeof paintItemToCanvas==='function')paintItemToCanvas(cv2,ITEM_QUIVER,32);
    q.style.opacity=_quiverAmmo>0?'1':'0.45';
  }
}
function makePebbleMesh(){
  var g=new THREE.Group();
  var a=new THREE.MeshBasicMaterial({color:0x8a8680});
  var b=new THREE.MeshBasicMaterial({color:0x6a6660});
  var c=new THREE.MeshBasicMaterial({color:0xa8a298});
  var m1=new THREE.Mesh(new THREE.BoxGeometry(0.15,0.08,0.13),a);
  m1.position.set(0,0.04,0);
  var m2=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.06,0.10),b);
  m2.position.set(0.07,0.03,0.04);
  var m3=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.05,0.07),c);
  m3.position.set(-0.05,0.025,-0.03);
  g.add(m1);g.add(m2);g.add(m3);
  return g;
}
function pebbleGroundY(x,z,fallback){
  var wx=Math.floor(x),wz=Math.floor(z);
  var start=70;
  if(typeof getH==='function')start=getH(wx,wz)+6;
  if(typeof CHUNK_HEIGHT==='number'&&start>CHUNK_HEIGHT-1)start=CHUNK_HEIGHT-1;
  for(var y=start;y>=0;y--){
    var b=getBlock(wx,y,wz);
    if(!b||b===B_AIR||b===B_WATER||b===B_LEAF)continue;
    if(b===B_BERRY_BUSH||b===B_BERRY_EMPTY||b===B_HERB_BLOCK||b===B_NETTLES||b===B_MUSHROOM_BLOCK||b===B_SAPLING)return y;
    return y;
  }
  if(typeof getH==='function')return getH(wx,wz);
  return Math.floor(fallback||0);
}
function spawnPebblesInChunk(cx,cz){
  var key=ckey(cx,cz);
  if(_pebbleSpawned[key])return;
  _pebbleSpawned[key]=1;
  var ox=cx*CHUNK_SIZE,oz=cz*CHUNK_SIZE;
  if(getIsland(ox+8,oz+8)===0)return;
  var data=chunks.get(key);if(!data)return;
  var CS=CHUNK_SIZE,CH=CHUNK_HEIGHT;
  for(var lx=0;lx<CS;lx++)for(var lz=0;lz<CS;lz++){
    if(hash(ox+lx,oz+lz,SEED+6008)<=0.987)continue;
    var sy=-1,ground=0;
    for(var y=CH-1;y>=0;y--){
      var b=data[lx+CS*(y+CH*lz)];
      if(!b||b===B_AIR||b===B_LEAF)continue;
      if(b===B_WATER)break;
      if(b===B_BERRY_BUSH||b===B_BERRY_EMPTY||b===B_HERB_BLOCK||b===B_NETTLES||b===B_MUSHROOM_BLOCK||b===B_SAPLING)continue;
      ground=b;sy=y;break;
    }
    if(sy<1)continue;
    if(ground!==B_GRASS&&ground!==B_DIRT&&ground!==B_SAND&&ground!==B_GRAVEL)continue;
    var wx=ox+lx+0.35+hash(ox+lx,oz+lz,SEED+4121)*0.3;
    var wz=oz+lz+0.35+hash(oz+lz,ox+lx,SEED+4122)*0.3;
    var py=sy+1;
    var g=makePebbleMesh();
    g.position.set(wx,py,wz);
    g.rotation.y=hash(ox+lx,oz+lz,SEED+4113)*6.28;
    scene.add(g);
    _pebbles.push({mesh:g,x:wx,y:py,z:wz});
  }
}
function pickupPebble(pb){
  if(!pb)return;
  var i=_pebbles.indexOf(pb);
  if(i<0)return;
  var r=giveItem(ITEM_PEBBLE,1);
  if(r===false||(typeof r==='number'&&r>=1))return;
  try{scene.remove(pb.mesh);}catch(e){}
  _pebbles.splice(i,1);
  var btn=document.getElementById('pebble-float-btn');
  if(btn){btn.style.display='none';btn._pebble=null;}
}
function harvestBerryBush(x,y,z){
  if(getBlock(x,y,z)!==B_BERRY_BUSH)return false;
  setBlock(x,y,z,B_BERRY_EMPTY);
  var n=1+(Math.random()<0.5?1:0);
  var bid=(Math.random()<0.22)?ITEM_BERRY_TOXIC:ITEM_BERRY;
  giveOrDrop(bid,bid===ITEM_BERRY?n:1,x+0.5,y+0.4,z+0.5);
  showPopup('Baies cueillies',new THREE.Vector3(x+0.5,y+1.2,z+0.5));
  _regrowQueue.push({type:'berryRipe',wx:x,wy:y,wz:z,timer:80+Math.random()*100});
  return true;
}
function pickupMushroomAt(x,y,z){
  if(getBlock(x,y,z)!==B_MUSHROOM_BLOCK)return false;
  setBlock(x,y,z,B_AIR);
  var mid=(Math.random()<0.35)?ITEM_MUSHROOM_TOXIC:ITEM_MUSHROOM;
  giveOrDrop(mid,1,x+0.5,y+0.2,z+0.5);
  return true;
}
function updatePebbles(){
  var btn=document.getElementById('pebble-float-btn');
  var px=player.pos.x,pz=player.pos.z,py=player.pos.y;
  var best=null,bestD=2.4*2.4,kind='pebble';
  for(var i=_pebbles.length-1;i>=0;i--){
    var pb=_pebbles[i];
    if(pb.mesh)pb.mesh.position.y=pb.y;
    var dx=pb.x-px,dz=pb.z-pz;
    var d2=dx*dx+dz*dz;
    if(d2<bestD){bestD=d2;best=pb;kind='pebble';}
  }
  for(var si=0;si<_spentAmmo.length;si++){
    var am=_spentAmmo[si];
    var dx=am.x-px,dz=am.z-pz,dy=am.y-py;
    var d2=dx*dx+dz*dz+dy*dy;
    if(d2<bestD){bestD=d2;best=am;kind='ammo';}
  }
  var ipx=Math.floor(px),ipy=Math.floor(py),ipz=Math.floor(pz);
  for(var dx=-2;dx<=2;dx++)for(var dz=-2;dz<=2;dz++)for(var dy=-1;dy<=2;dy++){
    var mx=ipx+dx,my=ipy+dy,mz=ipz+dz;
    var gb=getBlock(mx,my,mz);
    if(gb!==B_MUSHROOM_BLOCK&&gb!==B_BERRY_BUSH)continue;
    var d2=(mx+0.5-px)*(mx+0.5-px)+(mz+0.5-pz)*(mz+0.5-pz)+(my-py)*(my-py);
    if(d2<bestD){bestD=d2;best={x:mx,y:my,z:mz};kind=gb===B_BERRY_BUSH?'berry':'mush';}
  }
  if(!btn)return;
  var blocked=invOpen||lootModalOpen||(document.getElementById('chest-modal')&&document.getElementById('chest-modal').classList.contains('open'));
  if(!best||blocked){btn.style.display='none';btn._pebble=null;btn._mush=null;return;}
  btn._kind=kind;
  btn._pebble=kind==='pebble'?best:null;
  btn._mush=kind==='mush'?best:null;
  btn._ammo=kind==='ammo'?best:null;
  btn._berry=kind==='berry'?best:null;
  btn.innerHTML=kind==='berry'?'&#x1F347; Cueillir':kind==='mush'?'&#x1F344; Ramasser':kind==='ammo'?(best.id===ITEM_ARROW?'&#x1F3F9; Ramasser':'&#x1FAA8; Ramasser'):'&#x1FAA8; Ramasser';
  var wp=new THREE.Vector3((kind==='mush'||kind==='berry')?best.x+0.5:best.x,((kind==='mush'||kind==='berry')?best.y:best.y)+0.35,(kind==='mush'||kind==='berry')?best.z+0.5:best.z);
  var sv=wp.clone().project(camera);
  btn.style.display='block';
  if(sv.z<1){
    btn.style.left=(sv.x*0.5+0.5)*window.innerWidth+'px';
    btn.style.top=(1-(sv.y*0.5+0.5))*window.innerHeight+'px';
  }
}
function spawnInitialAnimals(){var pcx=Math.floor(player.pos.x/CHUNK_SIZE),pcz=Math.floor(player.pos.z/CHUNK_SIZE);for(var ddx=-RENDER_DIST;ddx<=RENDER_DIST;ddx++)for(var ddz=-RENDER_DIST;ddz<=RENDER_DIST;ddz++)trySpawnAnimalsInChunk(pcx+ddx,pcz+ddz);if(typeof spawnPebblesInChunk==='function')spawnPebblesInChunk(pcx+ddx,pcz+ddz);}

// ════════════════════════════════════════════════════════
//  SYSTÈME ÉCOLOGIQUE
// ════════════════════════════════════════════════════════
var _ecoWoodCut=0;     // arbres coupés (sans replanter)
var _ecoFishTaken=0;   // poissons pêchés
var _ecoIdleTime=0;    // temps sans actions destructrices (secondes)
var _ecoMsg='';        // message affiché
var _ecoMsgTimer=0;

// File d'attente repousse : {type, wx, wz, timer}
var _regrowQueue=[];
var _regrowTimer=0;

function scheduleTreeRegrowth(wx,wz){
  // Timer 10-30 minutes de jeu (600-1800s)
  _regrowQueue.push({type:'tree',wx:wx,wz:wz,timer:600+Math.random()*1200});
}
function schedulePlantRegrowth(wx,wy,wz,blockType){
  var timers={};
  timers[B_BERRY_BUSH]=120+Math.random()*60;    // baies : 2-3 min
  timers[B_MUSHROOM_BLOCK]=200+Math.random()*100; // champignons : 3-5 min
  timers[B_HERB_BLOCK]=400+Math.random()*200;   // herbes : 6-10 min
  timers[B_NETTLES]=80+Math.random()*40;        // orties : 1-2 min
  var t=timers[blockType]||180;
  _regrowQueue.push({type:'plant',wx:wx,wy:wy,wz:wz,block:blockType,timer:t});
}

function growTreeAt(nx,nz){
  var nh=getH(nx,nz);
  if(nh<SEA_LEVEL||nh>SEA_LEVEL+60||isLake(nx,nz))return;
  var th=4+Math.floor(Math.random()*4);
  for(var ty=nh;ty<nh+th&&ty<CHUNK_HEIGHT;ty++)setBlockRaw(nx,ty,nz,B_WOOD);
  for(var ldx=-2;ldx<=2;ldx++)for(var ldy=-1;ldy<=2;ldy++)for(var ldz=-2;ldz<=2;ldz++){
    if(Math.abs(ldx)+Math.abs(ldz)+Math.abs(ldy)>3)continue;
    var lly=nh+th+ldy;if(lly<0||lly>=CHUNK_HEIGHT)continue;
    if(getBlock(nx+ldx,lly,nz+ldz)===B_AIR)setBlockRaw(nx+ldx,lly,nz+ldz,B_LEAF);
  }
  rebuildC(Math.floor(nx/CHUNK_SIZE),Math.floor(nz/CHUNK_SIZE));
}

// Sapling planté → pousse en arbre après 5 min
function scheduleSaplingGrowth(wx,wy,wz){
  _regrowQueue.push({type:'sapling',wx:wx,wy:wy,wz:wz,timer:300+Math.random()*120});
}

function updateRegrowth(dt){
  _regrowTimer+=dt;

  // Traiter la file de repousse
  for(var i=_regrowQueue.length-1;i>=0;i--){
    _regrowQueue[i].timer-=dt;
    if(_regrowQueue[i].timer>0)continue;
    var rw=_regrowQueue[i];_regrowQueue.splice(i,1);

    if(rw.type==='tree'){
      // Repousse d'arbre : dans le biome forêt/plaine autour du point coupé
      var ang=Math.random()*Math.PI*2,dist=20+Math.random()*60;
      var nx=Math.floor(rw.wx+Math.cos(ang)*dist),nz=Math.floor(rw.wz+Math.sin(ang)*dist);
      var biome=getBiome(nx,nz);
      if(biome==='forest'||biome==='plain'){
        // Remplacer la souche si elle est encore là
        if(getBlock(rw.wx,getH(rw.wx,rw.wz),rw.wz)===B_STUMP){
          setBlock(rw.wx,getH(rw.wx,rw.wz),rw.wz,B_AIR);
        }
        growTreeAt(nx,nz);
        _ecoWoodCut=Math.max(0,_ecoWoodCut-1);
      }
    } else if(rw.type==='plant'){
      // Repousse d'une plante sauvage
      if(getBlock(rw.wx,rw.wy,rw.wz)===B_AIR){
        setBlock(rw.wx,rw.wy,rw.wz,rw.block);
        rebuildC(Math.floor(rw.wx/CHUNK_SIZE),Math.floor(rw.wz/CHUNK_SIZE));
      }
    } else if(rw.type==='berryRipe'){
      if(getBlock(rw.wx,rw.wy,rw.wz)===B_BERRY_EMPTY){
        setBlock(rw.wx,rw.wy,rw.wz,B_BERRY_BUSH);
      }
    } else if(rw.type==='sapling'){
      // Pousse d'arbre plantée par le joueur
      if(getBlock(rw.wx,rw.wy,rw.wz)===B_SAPLING){
        setBlock(rw.wx,rw.wy,rw.wz,B_AIR);
        growTreeAt(rw.wx,rw.wz);
        showPopup('🌳 Arbre poussé!',new THREE.Vector3(rw.wx+0.5,rw.wy+2,rw.wz+0.5));
      }
    }
  }

  // ── Temps d'inactivité : nature reprend ses droits ───────
  // Si le joueur n'a pas coupé depuis longtemps → régénération accélérée
  var playerActive=(_sprintDrainTimer>0||breaking.progress>0);
  if(!playerActive){_ecoIdleTime+=dt;}else{_ecoIdleTime=0;}

  // Après 3 min d'inactivité → une plante aléatoire repousse spontanément
  if(_ecoIdleTime>180){
    _ecoIdleTime=0;
    var px0=Math.floor(player.pos.x),pz0=Math.floor(player.pos.z);
    var ox=px0+Math.floor((Math.random()-0.5)*60),oz=pz0+Math.floor((Math.random()-0.5)*60);
    var nh=getH(ox,oz),biome=getBiome(ox,oz);
    if(nh>SEA_LEVEL&&!isLake(ox,oz)){
      var naturePlants=[B_BERRY_BUSH,B_MUSHROOM_BLOCK,B_HERB_BLOCK];
      var pick=naturePlants[Math.floor(Math.random()*naturePlants.length)];
      if(getBlock(ox,nh,oz)===B_AIR){
        setBlock(ox,nh,oz,pick);
        rebuildC(Math.floor(ox/CHUNK_SIZE),Math.floor(oz/CHUNK_SIZE));
      }
    }
  }

  // ── Densité forestière et animaux ────────────────────────
  if(_regrowTimer<90)return;_regrowTimer=0;
  var cowCount=0,sheepCount=0,rabbitCount=0,deerCount=0;
  for(var ai=0;ai<animals.length;ai++){
    var at=animals[ai].type;
    if(at==='cow')cowCount++;else if(at==='sheep')sheepCount++;
    else if(at==='rabbit')rabbitCount++;else if(at==='deer')deerCount++;
  }
  // Moins d'animaux si forêt dégradée (beaucoup d'arbres coupés)
  var forestPenalty=Math.min(1,_ecoWoodCut/10);
  var targetCow=Math.max(2,Math.round(5*(1-forestPenalty*0.5)));
  var targetSheep=Math.max(2,Math.round(5*(1-forestPenalty*0.5)));
  var targetRabbit=Math.max(2,Math.round(4*(1-forestPenalty*0.7)));
  var targetDeer=Math.max(1,Math.round(3*(1-forestPenalty)));

  // HUD écologique : avertissement si dégradation
  if(_ecoWoodCut>=5&&_ecoMsgTimer<=0){
    var msgs=['🌲 La forêt se raréfie...','🦌 Les animaux fuient la zone dégradée.','🌱 Replante des arbres pour restaurer l\'écosystème.'];
    showPopup(msgs[Math.floor(Math.random()*msgs.length)],player.pos.clone().add(new THREE.Vector3(0,2.5,0)));
    _ecoMsgTimer=120;
  }
  if(_ecoMsgTimer>0)_ecoMsgTimer-=90;

  function trySpawnPassive(type,target,current){
    if(current>=target)return;
    for(var tries=0;tries<20;tries++){
      var ra=Math.random()*Math.PI*2,rd=80+Math.random()*400;
      var rx=Math.floor(Math.cos(ra)*rd+player.pos.x),rz=Math.floor(Math.sin(ra)*rd+player.pos.z);
      var rb=getBiome(rx,rz),rh=getH(rx,rz);
      if((rb==='plain'||rb==='forest')&&rh>SEA_LEVEL&&!isLake(rx,rz)){spawnAnimal(type,rx,rh+2,rz);return;}
    }
  }
  trySpawnPassive('cow',targetCow,cowCount);
  trySpawnPassive('sheep',targetSheep,sheepCount);
  trySpawnPassive('rabbit',targetRabbit,rabbitCount);
  trySpawnPassive('deer',targetDeer,deerCount);
}

var legPhase=0;
// ═══════════════════════════════════════════════════════════
//  IA ANIMAUX — 4 états : wander / eat / flee / attack
// ═══════════════════════════════════════════════════════════
function updateAnimals(dt){
  legPhase+=dt*6;
  var ppos=player.pos;
  var wx_mods=getWeatherMods();
  var isNight=(phase==='night'||phase==='dusk');
  var isRaining=wx_mods.rain;
  var isColdW=wx_mods.cold;

  for(var i=animals.length-1;i>=0;i--){
    var a=animals[i];
    var adx=a.pos.x-ppos.x,adz=a.pos.z-ppos.z;
    if(isMobile && !a.dying && (adx*adx+adz*adz)>PERF.animalDist2){
      if(a.mesh)a.mesh.visible=false;
      continue;
    }
    if(a.mesh)a.mesh.visible=true;

    // ── Mort / disparition ──────────────────────────────────
    if(a.dying){
      if(a.deathRot<a.deathRotTarget){a.deathRot=Math.min(a.deathRotTarget,a.deathRot+dt*3);a.mesh.rotation.z=a.deathRot;a.mesh.position.y=a.pos.y-Math.sin(a.deathRot)*0.3;}
      a.deathTimer-=dt;
      if(a.deathTimer<=0){if(activeLoot===a){closeLootModal();activeLoot=null;}scene.remove(a.mesh);animals.splice(i,1);continue;}
      if(lootModalOpen&&activeLoot===a)document.getElementById('loot-timer-txt').textContent=Math.ceil(a.deathTimer);
      continue;
    }
    if(a.dead){scene.remove(a.mesh);animals.splice(i,1);continue;}

    // ── Flash rouge si blessé ───────────────────────────────
    if(a.hitFlash>0)a.hitFlash-=dt;
    if(a.swingTimer>0){
      a.swingTimer-=dt;
      var sw=a.mesh&&a.mesh.userData.arms;
      if(sw&&sw[1])sw[1].rotation.x=-0.9*(a.swingTimer/0.18);
    }

    var def=MOB_DEF[a.type];
    var dx=ppos.x-a.pos.x,dz=ppos.z-a.pos.z,dist=Math.sqrt(dx*dx+dz*dz);

    // ── Distances effectives (nuit = plus dangereux) ────────
    var nightMult=isNight?1.8:1.0;
    var det=detectPlayer(a,dist,dx,dz);
    a.see=det.see;
    var effectiveAggro=det.range||0.01;
    if(a.see===0&&(a.aiState==='observe'||a.aiState==='alert')&&dist>1.8)a.aiState='wander';
    if(a.see===0&&a.aiState==='attack'&&dist>2.4)a.aiState='wander';

    // Météo : pluie → passifs cherchent couvert (bougent moins)
    var weatherSpeedMult=1.0;
    if(isRaining&&!def.hostile)weatherSpeedMult=0.45;
    if(isColdW&&!def.hostile)weatherSpeedMult*=0.6;

    // ── Timers généraux ─────────────────────────────────────
    if(!a.attackTimer)a.attackTimer=0;
    if(!a.alertTimer)a.alertTimer=0;
    if(!a.hungerTimer)a.hungerTimer=0;
    if(!a.eatTimer)a.eatTimer=0;
    if(!a.warnTimer)a.warnTimer=0;
    if(!a.sleepTimer)a.sleepTimer=0;
    if(!a.preyTarget)a.preyTarget=null;
    if(!a.hunger)a.hunger=8;

    a.attackTimer=Math.max(0,a.attackTimer-dt);
    a.warnTimer=Math.max(0,a.warnTimer-dt);

    // ── Faim des animaux ─────────────────────────────────────
    a.hungerTimer+=dt;
    if(a.hungerTimer>=30){a.hungerTimer=0;a.hunger=Math.max(0,a.hunger-1);}

    // Manger (broutage) : régénère la faim
    if(a.aiState==='eat'){
      a.eatTimer-=dt;
      a.vel.x*=0.2;a.vel.z*=0.2; // quasi immobile
      if(a.eatTimer<=0){
        a.hunger=Math.min(14,a.hunger+4);
        a.aiState='wander';a.wanderTimer=0;
      }
    }

    // ── Direction de déplacement (wander) ────────────────────
    a.wanderTimer-=dt;
    if(a.wanderTimer<=0&&a.aiState==='wander'){
      a.wanderTimer=2+Math.random()*4;
      var wa=Math.random()*Math.PI*2;
      a.wanderDir.set(Math.sin(wa),0,Math.cos(wa));
      if(!def.hostile&&!a.tamed)a.yaw=wa;

      // Chance de brouter si pas hostile et affamé
      if(!def.hostile&&!a.tamed&&a.hunger<6&&Math.random()<0.35){
        a.aiState='eat';a.eatTimer=2.5+Math.random()*2;
      }
      // Nuit : passifs dorment
      if(isNight&&!def.hostile&&!a.tamed&&Math.random()<0.25){
        a.aiState='sleep';a.sleepTimer=20+Math.random()*30;
      }
    }

    // ── SOMMEIL (nuit) ────────────────────────────────────────
    if(a.aiState==='sleep'){
      a.sleepTimer-=dt;
      a.vel.x*=0.1;a.vel.z*=0.1;
      // Se réveille si joueur trop proche ou aube
      if(a.sleepTimer<=0||(!isNight)||dist<6){
        a.aiState='wander';a.wanderTimer=0;
        if(!def.hostile&&!a.tamed&&a.see>=1)a.aiState='flee';
      }
    }

    // ════════════════════════════════════════════════════════
    //  COMPORTEMENTS PAR TYPE
    // ════════════════════════════════════════════════════════

    if(def.hostile){
      // ══════════════════════════════════════════════════════
      //  IA CANNIBALE — 5 états : wander/observe/alert/attack/flee
      // ══════════════════════════════════════════════════════

      // Initialisation des nouveaux états
      if(!a.observeTimer)a.observeTimer=0;
      if(!a.canAttack)a.canAttack=false;

      // Conditions pour décider d'attaquer
      // Attaque si : joueur faible (HP<35% ou stamina<25%) OU assez nombreux
      var playerWeak=(player.hp/player.maxHp<0.35)||(player.stamina/player.maxStamina<0.25);
      var nearbyAllies=0;
      for(var ni=0;ni<animals.length;ni++){
        if(animals[ni]===a||!MOB_DEF[animals[ni].type]||!MOB_DEF[animals[ni].type].hostile)continue;
        var nd=Math.sqrt(Math.pow(animals[ni].pos.x-a.pos.x,2)+Math.pow(animals[ni].pos.z-a.pos.z,2));
        if(nd<14)nearbyAllies++;
      }
      var groupStrong=(nearbyAllies>=2); // attaque si 2+ alliés proches
      a.canAttack=playerWeak||groupStrong||def.unstoppable||(a.type==='chasseur');
      if(typeof isSafeCave==='function'&&isSafeCave(Math.floor(player.pos.x),Math.floor(player.pos.z))){
        a.canAttack=false;if(a.aiState==='attack'||a.aiState==='alert')a.aiState='wander';
      }

      // ── WANDER / PATROL ──────────────────────────────────
      if(a.aiState==='wander'||a.aiState==='patrol'){
        // Rôdeurs : fuient la lumière
        if(def.lightShy&&getPlayerLightLevel()&&dist<effectiveAggro*1.5){
          var fleeAng=Math.atan2(-dx,-dz);
          a.vel.x=Math.sin(fleeAng)*def.speed*0.8;
          a.vel.z=Math.cos(fleeAng)*def.speed*0.8;
          a.yaw=fleeAng;
        } else if(dist<effectiveAggro){
          // Entre en mode OBSERVE (s'arrête, regarde à distance)
          a.aiState='observe';
          a.observeTimer=2.5+Math.random()*3.0;
        } else if(a.patrolRoute&&a.patrolRoute.length>=2){
          // ── SUIVI DE ROUTE DE PATROUILLE ──────────────────
          a.patrolWaitTimer-=dt;
          if(a.patrolWaitTimer>0){
            // Attente au waypoint : regarde autour (surveillance)
            a.vel.x*=0.1;a.vel.z*=0.1;
            a.yaw+=dt*0.8; // rotation lente sur place
          } else {
            var wp=a.patrolRoute[a.patrolIdx];
            var wdx=wp.x-a.pos.x,wdz=wp.z-a.pos.z;
            var wdist=Math.sqrt(wdx*wdx+wdz*wdz);
            if(wdist<1.5){
              // Waypoint atteint → passer au suivant
              a.patrolIdx=(a.patrolIdx+1)%a.patrolRoute.length;
              // Pause à ce waypoint (0-3s, variable selon type)
              a.patrolWaitTimer=(a.type==='rodeur')?Math.random()*2:Math.random()*1;
            } else {
              // Se déplacer vers le waypoint
              var wang=Math.atan2(wdx,wdz);
              var patrolSpeed=def.speed*(weatherSpeedMult||1)*0.55;
              a.vel.x=Math.sin(wang)*patrolSpeed;
              a.vel.z=Math.cos(wang)*patrolSpeed;
              a.yaw=wang;
            }
          }
        } else {
          a.vel.x=a.wanderDir.x*def.speed*0.4*weatherSpeedMult;
          a.vel.z=a.wanderDir.z*def.speed*0.4*weatherSpeedMult;
          a.yaw=Math.atan2(a.vel.x,a.vel.z)||a.yaw;
        }

      // ── OBSERVE : cannibale à distance, regarde, jauge le joueur ──
      } else if(a.aiState==='observe'){
        a.observeTimer-=dt;
        // Tourne face au joueur, s'approche lentement (rôde autour)
        var angO=Math.atan2(dx,dz);a.yaw=angO;
        // Cercle lent autour du joueur à distance safe
        var keepDist=effectiveAggro*0.75;
        if(dist>keepDist+2){
          // Se rapproche doucement
          a.vel.x=Math.sin(angO)*def.speed*0.25;
          a.vel.z=Math.cos(angO)*def.speed*0.25;
        } else if(dist<keepDist-2){
          // Recule si trop proche
          a.vel.x=-Math.sin(angO)*def.speed*0.2;
          a.vel.z=-Math.cos(angO)*def.speed*0.2;
        } else {
          // Rôde sur le côté (mouvement circulaire)
          var sideAng=angO+Math.PI*0.5;
          a.vel.x=Math.sin(sideAng)*def.speed*0.2;
          a.vel.z=Math.cos(sideAng)*def.speed*0.2;
        }
        // Fin d'observation : attaque ou fuit
        if(a.observeTimer<=0){
          if(a.canAttack){
            a.aiState='alert';a.alertTimer=0.5;
          } else {
            // Recule / fuit — le cannibale n'est pas sûr de lui
            a.aiState='flee_back';
            if(!a.fleeTimer)a.fleeTimer=0;
            a.fleeTimer=3+Math.random()*2;
          }
        }
        // Si joueur attaque → passe direct en alert
        if(a.hitFlash>0.1){a.aiState='alert';a.alertTimer=0.3;}
        // Si joueur s'éloigne → retour wander
        if(dist>effectiveAggro*1.8)a.aiState='wander';

      // ── ALERT : tension avant l'attaque ─────────────────
      } else if(a.aiState==='alert'){
        a.alertTimer-=dt;
        var angA=Math.atan2(dx,dz);a.yaw=angA;
        a.vel.x*=0.3;a.vel.z*=0.3;
        if(a.alertTimer<=0){
          if(a.canAttack){a.aiState='attack';}
          else{a.aiState='observe';a.observeTimer=2+Math.random()*2;}
        }
        if(dist>effectiveAggro*1.8)a.aiState='wander';

      // ── ATTACK ───────────────────────────────────────────
      } else if(a.aiState==='attack'){
        // Réévalue si peut encore attaquer
        if(!a.canAttack&&dist>3){a.aiState='observe';a.observeTimer=1.5;}
        if(dist>effectiveAggro*2.2)a.aiState='wander';
        var angB=Math.atan2(dx,dz);
        a.vel.x=Math.sin(angB)*def.speed;a.vel.z=Math.cos(angB)*def.speed;a.yaw=angB;
        if(dist<1.5&&a.attackTimer<=0){
          a.attackTimer=1.2;
          hurtPlayer(def.dmg,'Attaqué par '+def.label+'!',a);
          showPopup('-'+def.dmg+'❤️',ppos.clone().add(new THREE.Vector3(0,1.5,0)));
          if(def.venomous){player_poisoned=Math.max(player_poisoned,45);showPopup('☠️ Venin!',ppos.clone().add(new THREE.Vector3(0,2,0)));}
          if(def.bleed&&Math.random()<0.5){player_bleeding=Math.max(player_bleeding,30);showPopup('🩸 Saignement!',ppos.clone().add(new THREE.Vector3(0,2,0)));}
        }
        // Si joueur tue un allié proche → peut fuir
        if(!a.canAttack&&Math.random()<0.3){a.aiState='flee_back';a.fleeTimer=4;}

      // ── FLEE_BACK : recule dans l'obscurité ──────────────
      } else if(a.aiState==='flee_back'){
        if(!a.fleeTimer)a.fleeTimer=0;
        a.fleeTimer-=dt;
        var fleeA=Math.atan2(-dx,-dz);
        a.vel.x=Math.sin(fleeA)*def.speed*0.9;
        a.vel.z=Math.cos(fleeA)*def.speed*0.9;
        a.yaw=fleeA;
        if(a.fleeTimer<=0||dist>effectiveAggro*2.5)a.aiState='wander';
      }

    } else if(a.type==='wolf'&&!a.tamed){
      // ── Loup : passif jour, chasse la nuit ─────────────────
      // Chasse les lapins/cerfs en permanence (faim)
      if(a.hunger<4&&a.preyTarget===null){
        // Chercher une proie passive dans le voisinage
        var closest=null,closestDist=20;
        for(var pi=0;pi<animals.length;pi++){
          var prey=animals[pi];
          if(prey===a||prey.dead||prey.dying)continue;
          var preyDef=MOB_DEF[prey.type];
          if(!preyDef||preyDef.hostile)continue;
          if(prey.type==='wolf'||prey.type==='wolfpack')continue;
          var pd=Math.sqrt(Math.pow(prey.pos.x-a.pos.x,2)+Math.pow(prey.pos.z-a.pos.z,2));
          if(pd<closestDist){closestDist=pd;closest=prey;}
        }
        if(closest)a.preyTarget=closest;
      }
      // Chasser la proie
      if(a.preyTarget&&!a.preyTarget.dead&&!a.preyTarget.dying){
        var pdx=a.preyTarget.pos.x-a.pos.x,pdz=a.preyTarget.pos.z-a.pos.z;
        var pdist=Math.sqrt(pdx*pdx+pdz*pdz);
        var angPrey=Math.atan2(pdx,pdz);
        a.vel.x=Math.sin(angPrey)*def.speed*1.1;a.vel.z=Math.cos(angPrey)*def.speed*1.1;a.yaw=angPrey;
        if(pdist<1.2){
          // Attraper la proie
          a.preyTarget.hp-=3;a.preyTarget.hitFlash=0.2;
          if(a.preyTarget.hp<=0){
            a.preyTarget.dying=true;a.preyTarget.deathTimer=15;
            a.preyTarget.deathRotTarget=Math.PI/2;a.preyTarget.loot=[];
            var pdef=MOB_DEF[a.preyTarget.type];
            if(pdef&&pdef.drops)pdef.drops.forEach(function(d){a.preyTarget.loot.push({id:d.id,qty:d.qty});});
            a.hunger=Math.min(14,a.hunger+6);a.preyTarget=null;
          }
          updateHealthBar(a.preyTarget);
        }
      } else {
        a.preyTarget=null;
        if(isNight){
          // Nuit : attaque le joueur dans un grand rayon
          if(!a.attackTimer)a.attackTimer=0;a.attackTimer=Math.max(0,a.attackTimer-dt);
          if(dist<effectiveAggro){
            var angW2=Math.atan2(dx,dz);a.vel.x=Math.sin(angW2)*def.speed*1.3;a.vel.z=Math.cos(angW2)*def.speed*1.3;a.yaw=angW2;
            if(dist<1.5&&a.attackTimer<=0){a.attackTimer=1.5;hurtPlayer(2,'Mordu par un loup!',a);if(Math.random()<0.3){player_bleeding=Math.max(player_bleeding,20);showPopup('🩸 Morsure!',ppos.clone().add(new THREE.Vector3(0,1.5,0)));}}
          } else {a.vel.x=a.wanderDir.x*def.speed*0.4;a.vel.z=a.wanderDir.z*def.speed*0.4;}
        } else {
          // Jour : rôde, s'approche légèrement du joueur
          if(dist<12){var angW=Math.atan2(dx,dz);a.vel.x=Math.sin(angW)*def.speed*0.5;a.vel.z=Math.cos(angW)*def.speed*0.5;a.yaw=angW;}
          else{a.vel.x=a.wanderDir.x*def.speed*0.4*weatherSpeedMult;a.vel.z=a.wanderDir.z*def.speed*0.4*weatherSpeedMult;}
        }
      }

    } else if(a.type==='boar'){
      // ── Sanglier : neutre → grogne → charge ────────────────
      a.attackTimer=Math.max(0,a.attackTimer-dt);
      var boarAggro=effectiveAggro||6;
      if(a.panicTimer>0){
        // RAGE : fonce sur le joueur
        a.panicTimer=Math.max(0,a.panicTimer-dt);
        var angBo=Math.atan2(dx,dz);a.vel.x=Math.sin(angBo)*def.speed*1.4;a.vel.z=Math.cos(angBo)*def.speed*1.4;a.yaw=angBo;
        if(dist<1.4&&a.attackTimer<=0){
          a.attackTimer=1.0;hurtPlayer(def.dmg||2,'Chargé par un sanglier!',a);
          showPopup('-'+(def.dmg||2)+'❤️',ppos.clone().add(new THREE.Vector3(0,1.5,0)));
          if(Math.random()<0.3){player_bleeding=Math.max(player_bleeding,15);showPopup('🩸 Défenses!',ppos.clone().add(new THREE.Vector3(0,2,0)));}
        }
      } else if(dist<boarAggro*0.6){
        // AVERTISSEMENT : grogne (warnTimer évite le spam)
        if(a.warnTimer<=0){showPopup('🐗 Grr!',a.pos.clone().add(new THREE.Vector3(0,2,0)));a.warnTimer=4;}
        a.vel.x*=0.2;a.vel.z*=0.2; // ralentit
      } else {
        // ERRANCE paisible
        a.vel.x=a.wanderDir.x*def.speed*0.35*weatherSpeedMult;
        a.vel.z=a.wanderDir.z*def.speed*0.35*weatherSpeedMult;
      }

    } else if(a.type==='snake'){
      // ── Serpent : agressif à vue dans petit rayon ───────────
      a.attackTimer=Math.max(0,a.attackTimer-dt);
      var snakeAggro=effectiveAggro||2.5;
      if(dist<snakeAggro){
        var angSn=Math.atan2(dx,dz);a.vel.x=Math.sin(angSn)*def.speed;a.vel.z=Math.cos(angSn)*def.speed;a.yaw=angSn;
        if(dist<0.8&&a.attackTimer<=0){
          a.attackTimer=2.0;hurtPlayer(1,'Mordu par un serpent!',a);
          player_poisoned=Math.max(player_poisoned,45);
          showPopup('☠️ Venin de serpent!',ppos.clone().add(new THREE.Vector3(0,1.2,0)));
        }
      } else {
        a.vel.x=a.wanderDir.x*def.speed*0.25*weatherSpeedMult;
        a.vel.z=a.wanderDir.z*def.speed*0.25*weatherSpeedMult;
      }

    } else if(a.aiState==='flee'||(a.panicTimer>0)){
      // ── FUITE : lapin, cerf, poule, vache, mouton ──────────
      a.panicTimer=Math.max(0,a.panicTimer-dt);
      // Distance de fuite selon l'animal
      var fleeRadius={rabbit:12,deer:15,chicken:6,cow:10,sheep:8};
      var fr=fleeRadius[a.type]||8;
      if(dist<fr){
        var angF=Math.atan2(-dx,-dz)+(Math.random()-0.5)*0.6;
        a.vel.x=Math.sin(angF)*def.speed*1.3;a.vel.z=Math.cos(angF)*def.speed*1.3;a.yaw=angF;
      } else {
        a.aiState='wander';a.panicTimer=0;
      }
    } else {
      // ── ERRANCE (wander / eat / sleep) ─────────────────────
      if(a.aiState==='eat'||a.aiState==='sleep'){
        // déjà géré au-dessus
      } else {
        if(a.tamed&&dist>4){
          var angT=Math.atan2(dx,dz);a.vel.x=Math.sin(angT)*def.speed;a.vel.z=Math.cos(angT)*def.speed;a.yaw=angT;
        } else {
          a.vel.x=a.wanderDir.x*def.speed*0.4*weatherSpeedMult;
          a.vel.z=a.wanderDir.z*def.speed*0.4*weatherSpeedMult;
        }
      }
      // Déclenchement fuite passive si joueur trop proche
      var fleeR2={rabbit:12,deer:15,chicken:6,cow:10,sheep:8};
      if(def.flee&&dist<(fleeR2[a.type]||8)){a.aiState='flee';a.panicTimer=3;}
    }

    // ── Physique et déplacement ─────────────────────────────
    a.vel.y-=20*dt;
    var nx2=a.pos.x+a.vel.x*dt,ny2=a.pos.y+a.vel.y*dt,nz2=a.pos.z+a.vel.z*dt;
    var lowY=a.pos.y+0.2,highY=a.pos.y+def.h*0.8;
    if(isSolid(nx2,lowY,a.pos.z)||isSolid(nx2,highY,a.pos.z)){nx2=a.pos.x;a.vel.x=0;var wa3=Math.random()*Math.PI*2;a.wanderDir.set(Math.sin(wa3),0,Math.cos(wa3));a.wanderTimer=1;}
    if(isSolid(a.pos.x,lowY,nz2)||isSolid(a.pos.x,highY,nz2)){nz2=a.pos.z;a.vel.z=0;var wa4=Math.random()*Math.PI*2;a.wanderDir.set(Math.sin(wa4),0,Math.cos(wa4));a.wanderTimer=1;}
    a.onGround=false;
    if(a.vel.y<=0&&isSolid(nx2,ny2-0.05,nz2)){ny2=Math.ceil(ny2-0.05);a.vel.y=0;a.onGround=true;}
    else if(a.vel.y>0&&isSolid(nx2,ny2+def.h+def.legH,nz2))a.vel.y=0;
    if(a.onGround&&(Math.abs(a.vel.x)>0.01||Math.abs(a.vel.z)>0.01)&&isSolid(a.pos.x+a.vel.x*0.5,a.pos.y+0.5,a.pos.z+a.vel.z*0.5))a.vel.y=5;
    a.pos.set(nx2,ny2,nz2);a.mesh.position.copy(a.pos);a.mesh.rotation.y=a.yaw;


    // ── Animation pattes ────────────────────────────────────
    var moving=Math.abs(a.vel.x)>0.05||Math.abs(a.vel.z)>0.05;
    var lp=Math.sin(legPhase*(a.type==='rodeur'||a.type==='chasseur'?1.25:1));
    if(moving){
      var legs=a.mesh.userData.legs;
      if(legs&&legs.length>=2){
        var amp=(a.type==='brute')?0.28:(a.type==='rodeur')?0.55:0.42;
        for(var li=0;li<legs.length;li++){if(legs[li])legs[li].rotation.x=lp*amp*((li%2===0)?1:-1);}
      }
      var arms=a.mesh.userData.arms;
      if(arms&&arms.length){
        for(var ai=0;ai<arms.length;ai++){if(arms[ai]&&!(ai===1&&a.swingTimer>0))arms[ai].rotation.x=-lp*0.5*((ai%2===0)?1:-1);}
      }
      if(a.mesh.userData.held&&a.mesh.userData.held.parent===a.mesh&&arms&&arms[1]){
        a.mesh.userData.held.rotation.x=arms[1].rotation.x;
      }
      var segs=a.mesh.userData.segments;
      if(segs&&segs.length){
        for(var si=0;si<segs.length;si++){if(segs[si])segs[si].position.x=Math.sin(legPhase*1.4+si*0.9)*0.07;}
      }
    }
    var jaws=a.mesh.userData.jaws;
    if(jaws&&jaws.length){
      var jn=0.35+0.18*Math.sin(legPhase*0.7);
      if(a.aiState==='attack')jn=0.55+0.25*Math.sin(legPhase*2.2);
      for(var ji=0;ji<jaws.length;ji++)if(jaws[ji])jaws[ji].rotation.x=jn;
    }
    // Orienter la barre de vie vers la caméra
    var hbm=a.mesh.userData.hbMesh;
    if(hbm)hbm.rotation.y=-a.yaw+Math.atan2(a.pos.x-camera.position.x,a.pos.z-camera.position.z);
  }
  updatePopups(dt);
}
// ════════════════════════════════════════════════════════
//  SYSTÈME ENNEMIS NOCTURNES — 3 rôles + nuits spéciales
// ════════════════════════════════════════════════════════
var _enemySpawnTimer=0;
var _nightDanger=1.0;     // multiplicateur de danger (monte au fil de la nuit)
var _dangerNight=false;   // nuit dangereuse spéciale
var _nightCounter=0;      // compteur de nuits passées
var _bruteWarned=false;   // avertissement brute

function startNight(){
  _nightCounter++;
  // Nuit dangereuse : toutes les 3 nuits + mauvais temps
  var wx=getWeatherMods();
  _dangerNight=(_nightCounter%3===0)||(wx.rain||wx.cold);
  _nightDanger=_dangerNight?1.8:1.0;
  _bruteWarned=false;
  if(_dangerNight){
    setTimeout(function(){
      if(phase==='night'||phase==='dusk')
        showPopup('🌕 Nuit dangereuse...',player.pos.clone().add(new THREE.Vector3(0,2.5,0)));
    },3000);
  }
}

// Compter le passage au crépuscule
var _lastPhase='day';
function checkNightTransition(){
  if(_lastPhase!=='dusk'&&(phase==='dusk'||phase==='night'))startNight();
  _lastPhase=phase;
}

// Lumière autour du joueur (torches + feux de camp dans rayon 5)
function getPlayerLightLevel(){
  var px=Math.floor(player.pos.x),py=Math.floor(player.pos.y),pz=Math.floor(player.pos.z);
  for(var tx=-5;tx<=5;tx++)for(var ty=-2;ty<=2;ty++)for(var tz=-5;tz<=5;tz++){
    var b=getBlock(px+tx,py+ty,pz+tz);
    if(b===B_TORCH||b===B_CAMPFIRE||b===B_GRILL)return true;
  }
  return false;
}

// Messages d'ambiance nocturne
var _ambianceTimer=0,_ambianceMsgs=[
  '👁 Vous vous sentez observé...',
  '🌿 Un bruissement dans les buissons.',
  '🩸 Un cri retentit au loin...',
  '👣 Des pas dans l\'obscurité.',
  '🌑 Quelque chose bouge derrière vous.',
  '💀 Un râle grave au loin...',
  '🎋 Les arbres semblent plus proches.',
  '🔥 Votre feu attire des regards.',
  '👁 Vous n\'êtes pas seul ici.'
];
function updateAmbianceMessages(dt){
  if(phase!=='night'&&phase!=='dusk')return;
  _ambianceTimer-=dt;
  if(_ambianceTimer>0)return;
  // Intervalle : 30-90s, plus court si ennemi proche
  var nearEnemy=animals.some(function(a){
    if(!MOB_DEF[a.type]||!MOB_DEF[a.type].hostile)return false;
    var dd=Math.sqrt(Math.pow(a.pos.x-player.pos.x,2)+Math.pow(a.pos.z-player.pos.z,2));
    return dd<30;
  });
  _ambianceTimer=nearEnemy?(15+Math.random()*20):(40+Math.random()*50);
  // Afficher message
  var msg=_ambianceMsgs[Math.floor(Math.random()*_ambianceMsgs.length)];
  // Popup centré discret (pas au-dessus d'un ennemi)
  var textEl=document.createElement('div');
  textEl.style.cssText='position:fixed;bottom:28%;left:50%;transform:translateX(-50%);color:rgba(200,180,160,0.85);font-size:13px;font-family:Courier New,monospace;text-shadow:0 0 8px rgba(0,0,0,0.9);pointer-events:none;z-index:28;animation:fadeInOut 4s forwards;';
  textEl.textContent=msg;
  document.body.appendChild(textEl);
  setTimeout(function(){if(textEl.parentNode)textEl.parentNode.removeChild(textEl);},4000);
}

// ════════════════════════════════════════════════════════
//  SYSTÈME DE PATROUILLE — routes et groupes
// ════════════════════════════════════════════════════════
var _patrolGroupId=0;

// Génère une route circulaire/polygonale autour d'un point central
function generatePatrolRoute(cx,cz,radius,numPoints){
  var pts=[];
  for(var i=0;i<numPoints;i++){
    var angle=(i/numPoints)*Math.PI*2 + (Math.random()-0.5)*0.5;
    var r=radius*(0.7+Math.random()*0.6); // rayon variable
    var px=Math.floor(cx+Math.cos(angle)*r);
    var pz=Math.floor(cz+Math.sin(angle)*r);
    var py=getH(px,pz)+1;
    if(py>SEA_LEVEL)pts.push({x:px,y:py,z:pz});
  }
  return pts.length>=2?pts:null;
}

// Spawn un groupe de patrouille avec route partagée
function spawnPatrolGroup(type,numMembers,cx,cz,routeRadius,numRoutePoints){
  var gid=++_patrolGroupId;
  var route=generatePatrolRoute(cx,cz,routeRadius,numRoutePoints||5);
  if(!route)return;
  var spawnOffset=0.4;
  for(var m=0;m<numMembers;m++){
    var sx=Math.floor(cx+(Math.random()-0.5)*4);
    var sz=Math.floor(cz+(Math.random()-0.5)*4);
    var sy=getH(sx,sz)+1;
    if(sy<=SEA_LEVEL)continue;
    var animal=spawnAnimal(type,sx,sy,sz);
    animal.patrolRoute=route;
    animal.patrolIdx=Math.floor(Math.random()*route.length); // départ décalé
    animal.patrolWaitTimer=Math.random()*2; // délai initial aléatoire
    animal.groupId=gid;
    animal.aiState='patrol';
  }
  return gid;
}

function spawnNightEnemies(dt){
  if(isMobile && animals.length>=PERF.maxAnimals){checkNightTransition();updateAmbianceMessages(dt);return;}
  checkNightTransition();
  updateAmbianceMessages(dt);

  // ── Rôdeurs de jour : rares, solitaires, observateurs ─────
  if(phase==='day'||phase==='dawn'){
    if(!spawnNightEnemies._dayTimer)spawnNightEnemies._dayTimer=0;
    spawnNightEnemies._dayTimer-=dt;
    if(spawnNightEnemies._dayTimer<=0){
      spawnNightEnemies._dayTimer=90+Math.random()*120; // toutes les 1.5-3.5 min
      var dayEc=0;
      for(var di=0;di<animals.length;di++)if(animals[di].type==='rodeur')dayEc++;
      if(dayEc<2){ // max 2 rôdeurs de jour
        var dayAngle=Math.random()*Math.PI*2;
        var dayDist=20+Math.random()*12;
        var drx=Math.floor(player.pos.x+Math.sin(dayAngle)*dayDist);
        var drz=Math.floor(player.pos.z+Math.cos(dayAngle)*dayDist);
        var dry=getH(drx,drz)+1;
        if(dry>SEA_LEVEL){
          var dr=spawnAnimal('rodeur',drx,dry,drz);
          // Rôdeur de jour : commence en mode observe (plus discret)
          dr.aiState='observe';
          dr.observeTimer=5+Math.random()*5;
        }
      }
    }
    return;
  }

  if(phase!=='night'&&phase!=='dusk')return;

  _enemySpawnTimer-=dt;if(_enemySpawnTimer>0)return;

  // Intervalle selon danger + progression de nuit
  var nightProgress=(phase==='night')?Math.min(1,dayTime/300):0;
  var interval=(_dangerNight?8:14)*(1-nightProgress*0.4);
  _enemySpawnTimer=interval+Math.random()*8;

  // Compter hostiles en vie
  var ec=0;
  for(var i=0;i<animals.length;i++)if(MOB_DEF[animals[i].type]&&MOB_DEF[animals[i].type].hostile)ec++;
  var maxEnemies=_dangerNight?12:7;
  if(ec>=maxEnemies)return;

  var hasLight=getPlayerLightLevel();
  var angle=Math.random()*Math.PI*2;
  var spawnDist=16+Math.random()*10;

  // ── Rôdeurs : groupe de patrouille avec route circulaire ──
  if(Math.random()<0.45){
    var numRodeurs=2+(_dangerNight?Math.floor(Math.random()*2):0);
    // Centre de la route = entre le joueur et le spawn
    var rcx=Math.floor(player.pos.x+Math.sin(angle)*spawnDist*0.6);
    var rcz=Math.floor(player.pos.z+Math.cos(angle)*spawnDist*0.6);
    spawnPatrolGroup('rodeur',numRodeurs,rcx,rcz,spawnDist*0.5,5);
    return;
  }

  // ── Chasseurs : seul ou duo, attirés par lumière ───────────
  if(Math.random()<0.30){
    // Si le joueur est près d'une lumière, le chasseur est attiré
    var chAngle=hasLight?(angle+Math.PI*(0.8+Math.random()*0.4)):angle; // arrive face au feu
    var csx=Math.floor(player.pos.x+Math.sin(chAngle)*(spawnDist+5));
    var csz=Math.floor(player.pos.z+Math.cos(chAngle)*(spawnDist+5));
    var csy=getH(csx,csz)+1;
    if(csy>SEA_LEVEL){
      spawnAnimal('chasseur',csx,csy,csz);
      if(_dangerNight&&Math.random()<0.4){// duo la nuit dangereuse
        spawnAnimal('chasseur',csx+2,csy,csz+2);
      }
    }
    return;
  }

  // ── Brute : très rare, une seule par nuit, avertissement ──
  var hasBrute=animals.some(function(a){return a.type==='brute';});
  if(!hasBrute&&(_dangerNight?Math.random()<0.15:Math.random()<0.04)){
    var bsx=Math.floor(player.pos.x+Math.sin(angle)*(spawnDist+8));
    var bsz=Math.floor(player.pos.z+Math.cos(angle)*(spawnDist+8));
    var bsy=getH(bsx,bsz)+1;
    if(bsy>SEA_LEVEL){
      spawnAnimal('brute',bsx,bsy,bsz);
      if(!_bruteWarned){
        _bruteWarned=true;
        showPopup('💀 Quelque chose approche...',player.pos.clone().add(new THREE.Vector3(0,2.5,0)));
      }
    }
    return;
  }

  // ── Fallback : wolfpack / mutant ──────────────────────────
  var fallback=['wolfpack','wolfpack','mutant','guerrier'];
  var type=fallback[Math.floor(Math.random()*fallback.length)];
  var fsx=Math.floor(player.pos.x+Math.sin(angle)*spawnDist);
  var fsz=Math.floor(player.pos.z+Math.cos(angle)*spawnDist);
  var fsy=getH(fsx,fsz)+1;
  if(fsy>SEA_LEVEL)spawnAnimal(type,fsx,fsy,fsz);
  if(type==='wolfpack'&&Math.random()<0.5){
    var a2=angle+0.4;
    spawnAnimal('wolfpack',Math.floor(player.pos.x+Math.sin(a2)*spawnDist),getH(Math.floor(player.pos.x+Math.sin(a2)*spawnDist),Math.floor(player.pos.z+Math.cos(a2)*spawnDist))+1,Math.floor(player.pos.z+Math.cos(a2)*spawnDist));
  }
}

