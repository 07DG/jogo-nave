function Fundo(context) {
  this.context = context;
  this.estrelas = [];
  this.numEstrelas = 150;

  for (let i = 0; i < this.numEstrelas; i++) {
    this.estrelas.push({
      x: Math.random() * this.context.canvas.width,
      y: Math.random() * this.context.canvas.height,
      raio: Math.random() * 1.5 + 0.5,
      velocidade: Math.random() * 40 + 20,
      brilho: Math.random()
    });
  }
}

Fundo.prototype = {
  atualizar: function() {
    const delta = this.animacao ? this.animacao.decorrido / 1000 : 1/60;
    for (let e of this.estrelas) {
      e.y += e.velocidade * delta;
      e.brilho += (Math.random() - 0.5) * 0.05;
      if (e.brilho < 0.3) e.brilho = 0.3;
      if (e.brilho > 1) e.brilho = 1;
      if (e.y > this.context.canvas.height) e.y = 0;
    }
  },

  desenhar: function() {
    const ctx = this.context;
    const canvas = ctx.canvas;

    // Fundo em gradiente azul escuro → preto
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, "#0b0f3a");
    grad.addColorStop(1, "#000000");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Estrelas
    for (let e of this.estrelas) {
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${e.brilho})`;
      ctx.arc(e.x, e.y, e.raio, 0, Math.PI * 2);
      ctx.fill();
    }

    // Nebulosas suaves (aleatórias)
    for (let i = 0; i < 3; i++) {
      const gradNeb = ctx.createRadialGradient(
        canvas.width * Math.random(),
        canvas.height * Math.random(),
        0,
        canvas.width * Math.random(),
        canvas.height * Math.random(),
        300
      );
      gradNeb.addColorStop(0, "rgba(80, 0, 120, 0.08)");
      gradNeb.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = gradNeb;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Texto de instruções
    
    
  }
};
