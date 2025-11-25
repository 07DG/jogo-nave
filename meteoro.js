function Meteoro(context, imagem, imgExplosao) {
  this.context = context;
  this.imagem = imagem;
  this.x = 0;
  this.y = 0;
  this.velocidade = 0;
  this.imgExplosao = imgExplosao;
  this.destruido = false;

  // 🧩 Ative para ver o círculo de colisão
  /*
  this.debug = true;
  */
  }

Meteoro.prototype = {
  atualizar: function () {
    this.y += this.velocidade * this.animacao.decorrido / 1000;

    if (this.y > this.context.canvas.height + this.imagem.height) {
      this.animacao.excluirSprite(this);
      this.colisor.excluirSprite(this);
    }
  },

  desenhar: function () {
    const ctx = this.context;
    ctx.drawImage(this.imagem, this.x, this.y, this.imagem.width, this.imagem.height);

    // 🟥 Visualização da área de colisão
    if (this.debug) {
      const c = this.retangulosColisao()[0];
      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = "rgba(255, 0, 0, 0.9)";
      ctx.fillStyle = "rgba(255, 0, 0, 0.25)";
      ctx.lineWidth = 1.2;
      ctx.arc(c._cx, c._cy, c._raio, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  },

  // 🎯 Área de colisão menor (12%) e ajustada levemente para cima e à direita
  retangulosColisao: function () {
    const largura = this.imagem.width;
    const altura = this.imagem.height;

    // Raio pequeno (12% do tamanho da imagem)
    const raio = Math.min(largura, altura) * 0.10;

    // 🔧 Deslocamentos sutis
    const deslocamentoX = largura * 0.001;  // 6% para a direita
    const deslocamentoY = -altura * 0.06;  // 6% para cima

    // Centro da colisão ajustado
    const cx = this.x + largura / 2 + deslocamentoX;
    const cy = this.y + altura / 2 + deslocamentoY;

    return [{
      x: cx - raio,
      y: cy - raio,
      largura: raio * 2,
      altura: raio * 2,
      _raio: raio,
      _cx: cx,
      _cy: cy
    }];
  },

  // 🧮 Colisão circular precisa com a nave
  _colideComCirculo: function (outro) {
    const meteoroRect = this.retangulosColisao()[0];
    const naveRect = outro.retangulosColisao()[0];

    const naveCx = naveRect.x + naveRect.largura / 2;
    const naveCy = naveRect.y + naveRect.altura / 2;
    const distX = meteoroRect._cx - naveCx;
    const distY = meteoroRect._cy - naveCy;
    const distancia = Math.sqrt(distX * distX + distY * distY);

    const naveRaio = Math.min(naveRect.largura, naveRect.altura) / 2.2;
    return distancia < (meteoroRect._raio + naveRaio);
  },

  colidiuCom: function (outro) {
    if (this.destruido) return;

    // 💥 Colisão com tiro
    if (outro instanceof Tiro) {
      this.animacao.excluirSprite(this);
      this.colisor.excluirSprite(this);
      this.animacao.excluirSprite(outro);
      this.colisor.excluirSprite(outro);

      const xExplosao = this.x + this.imagem.width / 2;
      const yExplosao = this.y + this.imagem.height / 2;
      const explosao = new Explosao(this.context, this.imgExplosao, xExplosao, yExplosao);

      this.animacao.novoSprite(explosao);
      this.destruido = true;
    }

    // 🚀 Colisão com nave — só explode se encostar o núcleo deslocado
    if (typeof Nave !== "undefined" && outro instanceof Nave) {
      if (this._colideComCirculo(outro)) {
        this.destruido = true;
      }
    }
  }
};
