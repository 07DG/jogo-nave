function Nave(context, teclado, imagem, imgExplosao) {
  this.context = context;
  this.teclado = teclado;
  this.imagem = imagem;
  this.x = 0;
  this.y = 0;
  this.velocidade = 0;
  this.spritesheet = new Spritesheet(context, imagem, 3, 2);
  this.spritesheet.linha = 0;
  this.spritesheet.intervalo = 100;
  this.imgExplosao = imgExplosao;
  this.acabaramVidas = null;
  this.vidasExtras = 3;
}

Nave.prototype = {
  atualizar: function () {
    var incremento = this.velocidade * this.animacao.decorrido / 1000;

    if (this.teclado.pressionada(SETA_ESQUERDA) && this.x > 0)
      this.x -= incremento;

    if (this.teclado.pressionada(SETA_DIREITA) &&
      this.x < this.context.canvas.width - 36)
      this.x += incremento;

    if (this.teclado.pressionada(SETA_ACIMA) && this.y > 0)
      this.y -= incremento;

    if (this.teclado.pressionada(SETA_ABAIXO) &&
      this.y < this.context.canvas.height - 48)
      this.y += incremento;
  },

  desenhar: function () {
    if (this.teclado.pressionada(SETA_ESQUERDA))
      this.spritesheet.linha = 1;
    else if (this.teclado.pressionada(SETA_DIREITA))
      this.spritesheet.linha = 2;
    else
      this.spritesheet.linha = 0;

    this.spritesheet.desenhar(this.x, this.y);
    this.spritesheet.proximoQuadro();
  },

  // 🔫 Três tiros simultâneos (centro e diagonais)
  atirar: function () {
    var tiroCentro = new Tiro(this.context, this, 0, -1);
    this.animacao.novoSprite(tiroCentro);
    this.colisor.novoSprite(tiroCentro);

    var tiroEsquerda = new Tiro(this.context, this, -0.5, -1);
    this.animacao.novoSprite(tiroEsquerda);
    this.colisor.novoSprite(tiroEsquerda);

    var tiroDireita = new Tiro(this.context, this, 0.5, -1);
    this.animacao.novoSprite(tiroDireita);
    this.colisor.novoSprite(tiroDireita);
  },

  // 🧩 Retângulo de colisão mais realista
  retangulosColisao: function () {
    var larguraFrame = this.imagem.width / 2;  // 2 colunas
    var alturaFrame = this.imagem.height / 3;  // 3 linhas

    // Margem pequena para suavizar
    var margemX = larguraFrame * 0.15;
    var margemY = alturaFrame * 0.10;

    return [{
      x: this.x + margemX,
      y: this.y + margemY,
      largura: larguraFrame - 2 * margemX,
      altura: alturaFrame - 2 * margemY
    }];
  },

  colidiuCom: function (outro) {
    // 💥 Colisão com meteoro
    if (typeof Meteoro !== 'undefined' && outro instanceof Meteoro) {
      this.animacao.excluirSprite(this);
      this.colisor.excluirSprite(this);

      var exp1 = new Explosao(this.context, this.imgExplosao, this.x, this.y);
      this.animacao.novoSprite(exp1);

      var nave = this;
      exp1.fimDaExplosao = function () {
        nave.vidasExtras--;

        if (nave.vidasExtras < 0) {
          if (nave.acabaramVidas) nave.acabaramVidas();
        } else {
          nave.colisor.novoSprite(nave);
          nave.animacao.novoSprite(nave);
          nave.posicionar();
        }
      };

      if (outro && !outro.destruido) {
        outro.animacao.excluirSprite(outro);
        outro.colisor.excluirSprite(outro);
        outro.destruido = true;
      }
    }

    // 🛸 Compatibilidade com Ovni
    else if (typeof Ovni !== 'undefined' && outro instanceof Ovni) {
      this.animacao.excluirSprite(this);
      this.animacao.excluirSprite(outro);
      this.colisor.excluirSprite(this);
      this.colisor.excluirSprite(outro);

      var exp1 = new Explosao(this.context, this.imgExplosao, this.x, this.y);
      var exp2 = new Explosao(this.context, this.imgExplosao, outro.x, outro.y);

      this.animacao.novoSprite(exp1);
      this.animacao.novoSprite(exp2);

      var nave = this;
      exp1.fimDaExplosao = function () {
        nave.vidasExtras--;

        if (nave.vidasExtras < 0) {
          if (nave.acabaramVidas) nave.acabaramVidas();
        } else {
          nave.colisor.novoSprite(nave);
          nave.animacao.novoSprite(nave);
          nave.posicionar();
        }
      };
    }

    // 💚 Colisão com Vida Extra
    if (typeof VidaExtra !== 'undefined' && outro instanceof VidaExtra) {
      outro.animacao.excluirSprite(outro);
      outro.colisor.excluirSprite(outro);

      // Recupera uma vida (máx. 3)
      this.vidasExtras++;
      if (this.vidasExtras > 3) this.vidasExtras = 3;

      // Efeito de brilho na nave
      var ctx = this.context;
      var brilho = 1.0;
      var nave = this;
      var fade = setInterval(function () {
        ctx.save();
        ctx.globalAlpha = brilho;
        ctx.drawImage(nave.imagem, nave.x - 5, nave.y - 5, 46, 58);
        ctx.restore();
        brilho -= 0.2;
        if (brilho <= 0) clearInterval(fade);
      }, 40);
    }
  },

  posicionar: function () {
    var canvas = this.context.canvas;
    this.x = canvas.width / 2 - 18;
    this.y = canvas.height - 48;
  }
};
