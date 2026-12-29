/* =====================================================================
   TUDO QUE MUDA DE UM CLIENTE PARA OUTRO FICA NESTE ARQUIVO.
   Este é o casal FICTÍCIO da demonstração: Theo (a) e Lia (b).
   scene: pc | onibus | sofa | liberdade | jacarei | roda | alianca | festa | casa | viagem | bicho
   pose : lado | sentados | abraco        pontos: carinho, risada, aventura, grana
   ===================================================================== */
var CASAL = {
  id:"demo",                       /* único por cliente: separa as salas e o que fica salvo */
  nomes:{ a:"Theo", b:"Lia" },
  bonecos:{                        /* [imagem, largura, altura] no palco */
    a:["assets/urso.webp",88,102], b:["assets/coelho.webp",58,102],
    abraco:null                    /* imagem dos dois abraçados; sem ela, os dois se encostam */
  },
  papel:"Para nós dois:<br>um jogo sobre<br>a gente ♥",
  placaSofa:"BIBLIOTECA",
  placaFesta:"2 anos",
  fotoFinal:"",                    /* ex.: "fotos/3.webp" */
  assinatura:"Com amor, Theo ♥",
  cartaFinal:[
    "Lia, tudo começou com um livro emprestado que eu demorei três meses para devolver.",
    "Obrigado por rir das minhas piadas, até das ruins.",
    "Que venham os próximos capítulos. Te amo."
  ]
};

var CHAPTERS = [
  { tag:"o começo", title:"A partida online", scene:"pc", pose:"lado",
    story:"Um time aleatório, um microfone aberto e uma risada que não saiu da cabeça.",
    say:{a:"quem tá rindo?", b:"joga direito!"},
    q:"Quem puxou assunto primeiro?",
    opts:[["Theo",{carinho:2}],["Lia",{carinho:2}],["Foi sem querer",{risada:3}]] },
  { tag:"primeiro encontro", title:"O ônibus errado", scene:"onibus", pose:"sentados",
    story:"O plano era um café. O ônibus tinha outros planos.",
    say:{a:"é esse sim", b:"não é não"},
    q:"De quem foi a culpa?",
    opts:[["Theo",{risada:2}],["Lia",{risada:2}],["Do aplicativo",{aventura:3}]] },
  { tag:"ficou sério", title:"O sofá da biblioteca", scene:"sofa", pose:"sentados",
    story:"Era para estudar. Falaram do futuro a tarde inteira.",
    say:{a:"e se...", b:"eu topo"},
    q:"Qual plano vem primeiro?",
    opts:[["Nossa casa",{grana:2,carinho:1}],["Viajar muito",{aventura:3}],["Ficar juntos",{carinho:3}]] },
  { tag:"lá no alto", title:"A roda-gigante", scene:"roda", pose:"abraco",
    story:"A cidade lá embaixo e ninguém olhando para ela.",
    say:{a:"não balança", b:"sorri!"},
    q:"Quem ficou com mais medo?",
    opts:[["Theo",{risada:2}],["Lia",{risada:2}],["Ninguém",{aventura:3}]] },
  { tag:"2 anos", title:"Dois anos de nós", scene:"festa", pose:"abraco",
    story:"Dois anos, muitas risadas e um livro finalmente devolvido.",
    say:{a:"feliz 2 anos", b:"e o livro?"},
    q:"Quem atura mais quem?",
    opts:[["Lia atura Theo",{risada:2}],["Theo atura Lia",{risada:3}],["Empate",{carinho:3}]] },
  { tag:"o futuro", title:"A nossa casa", scene:"casa", pose:"lado", future:true,
    story:"Chegou a hora de escolher o cantinho.",
    q:"Como é a nossa casa?",
    opts:[["Apê aconchegante",{carinho:2,grana:1}],["Casa com quintal",{aventura:1,grana:-2,carinho:2}],["Quarto gamer pra dois",{risada:3,grana:-1}]] },
  { tag:"o futuro", title:"Mais um na família", scene:"bicho", pose:"lado", future:true,
    story:"Tem alguém arranhando a porta.",
    q:"Quem vai morar com a gente?",
    opts:[["Um gatinho",{carinho:3}],["Um cachorrinho",{aventura:3}],["Os dois",{risada:3,grana:-2}]] }
];
