function VidaExtra(context, imagem) {
  this.context = context;
  this.imagem = imagem;
  this.x = 0;
  this.y = 0;
  this.velocidade = 100;
}

VidaExtra.prototype = {
  atualizar: function() {
    // Movimento suave para baixo
    this.y += this.velocidade * this.animacao.decorrido / 1000;

    // Remove se sair da tela
    if (this.y > this.context.canvas.height) {
      this.animacao.excluirSprite(this);
      this.colisor.excluirSprite(this);
    }
  },

  desenhar: function() {
    this.context.drawImage(this.imagem, this.x, this.y, this.imagem.width, this.imagem.height);
  },

  retangulosColisao: function() {
    return [
      { x: this.x, y: this.y, largura: this.imagem.width, altura: this.imagem.height }
    ];
  },

  colidiuCom: function(outro) {
    // Quando colide com a nave
    if (outro instanceof Nave) {
      this.animacao.excluirSprite(this);
      this.colisor.excluirSprite(this);

      // Aumenta uma vida
      outro.vidasExtras++;

      // (Opcional) Mostra um texto de feedback
      const ctx = this.context;
      ctx.save();
      ctx.fillStyle = 'lime';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('+1 VIDA!', outro.x, outro.y - 10);
      ctx.restore();
    }
  }
};
