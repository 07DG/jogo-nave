var SOM_EXPLOSAO = new Audio();
SOM_EXPLOSAO.src = 'explosao.mp3';
SOM_EXPLOSAO.volume = 0.4;
SOM_EXPLOSAO.load();

function Explosao(context, imagem, x, y) {
  this.context = context;
  this.imagem = imagem;
  this.spritesheet = new Spritesheet(context, imagem, 1, 5);
  this.spritesheet.intervalo = 60; // ligeiramente mais lento e suave
  this.x = x;
  this.y = y;
  this.animando = true;
  this.alpha = 1;
  this.escala = 1;
  this.tempoTotal = 0;
  this.duracao = 400; // duração total da animação (ms)

  var explosao = this;
  this.fimDaExplosao = null;

  this.spritesheet.fimDoCiclo = function() {
    explosao.animacao.excluirSprite(explosao);
    if (explosao.fimDaExplosao) explosao.fimDaExplosao();
  };

  SOM_EXPLOSAO.currentTime = 0.0;
  SOM_EXPLOSAO.play();
}

Explosao.prototype = {
  atualizar: function() {
    if (!this.animacao) return;
    var decorrido = this.animacao.decorrido;
    this.tempoTotal += decorrido;

    // aumenta escala e reduz opacidade ao longo do tempo
    var progresso = this.tempoTotal / this.duracao;
    this.escala = 1 + progresso * 0.5; // cresce 50%
    this.alpha = 1 - progresso * 1.2; // esvai gradualmente

    if (this.alpha <= 0) {
      this.animacao.excluirSprite(this);
      if (this.fimDaExplosao) this.fimDaExplosao();
    }
  },

  desenhar: function() {
    var ctx = this.context;
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.alpha);

    // centraliza e aplica escala
    var largura = this.imagem.width / 5; // 5 colunas no spritesheet
    var altura = this.imagem.height;
    var x = this.x - (largura * this.escala) / 2;
    var y = this.y - (altura * this.escala) / 2;

    ctx.translate(this.x, this.y);
    ctx.scale(this.escala, this.escala);
    ctx.translate(-this.x, -this.y);

    this.spritesheet.desenhar(x, y);
    this.spritesheet.proximoQuadro();

    ctx.restore();
  }
};
