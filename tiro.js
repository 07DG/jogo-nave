// Som do tiro (mantido igual ao original)
var SOM_TIRO = new Audio();
SOM_TIRO.src = 'tiro.mp3';
SOM_TIRO.volume = 0.2;
SOM_TIRO.load();

// Construtor do Tiro - estilizado visualmente com rastro de partículas
function Tiro(context, nave, direcaoX, direcaoY) {
   this.context = context;
   this.nave = nave;

   this.direcaoX = direcaoX || 0;
   this.direcaoY = direcaoY || -1;

   this.largura = 6;
   this.altura = 18;

   // Calcula o ponto do bico central da nave
   const larguraFrame = nave.imagem.width / 2;
   const alturaFrame = nave.imagem.height / 3;
   const centroNaveX = nave.x + larguraFrame / 2;
   const pontaNaveY = nave.y; // topo do frame (bico da nave)

   // Centraliza o tiro nesse ponto
   this.x = centroNaveX - this.largura / 2;
   this.y = pontaNaveY - this.altura;

   this.velocidade = 600;
   this.cor = '#ff4d4d';

   this.trail = [];
   this.trailMax = 18;
   this.trailSpawnRate = 1;
   this.trailDecay = 0.025;

   // 🔊 Mantém o som original
   SOM_TIRO.currentTime = 0.0;
   SOM_TIRO.play();
}
Tiro.prototype = {
   atualizar: function() {
      // Movimento com base nas direções
      this.x += this.direcaoX * this.velocidade * this.animacao.decorrido / 1000;
      this.y += this.direcaoY * this.velocidade * this.animacao.decorrido / 1000;

      // Gera partículas do rastro atrás do tiro
      for (var i = 0; i < this.trailSpawnRate; i++) {
         if (this.trail.length >= this.trailMax) break;
         this.trail.push({
            x: this.x + this.largura / 2 + (Math.random() - 0.5) * 4,
            y: this.y + this.altura / 2 + (Math.random() - 0.5) * 4,
            alpha: 0.9 + Math.random() * 0.1,
            tamanho: 1 + Math.random() * 3,
            decay: this.trailDecay + Math.random() * 0.01,
            vy: (Math.random() * 10 - 5) // leve variação vertical
         });
      }

      // Atualiza partículas existentes (desaparecem)
      for (var i = this.trail.length - 1; i >= 0; i--) {
         var p = this.trail[i];
         p.alpha -= p.decay * (this.animacao.decorrido / 16); // ajusta por delta time
         p.x += (this.direcaoX * -20) * (this.animacao.decorrido / 1000); // efeito de arrasto relativo
         p.y += p.vy * (this.animacao.decorrido / 1000);
         if (p.alpha <= 0) this.trail.splice(i, 1);
      }

      // Excluir quando sair da tela
      if (this.y < -this.altura || this.x < -this.largura || this.x > this.context.canvas.width) {
         this.animacao.excluirSprite(this);
         this.colisor.excluirSprite(this);
      }
   },

   desenhar: function() {
      var ctx = this.context;

      // Desenha rastro (por trás do tiro) - partículas com gradiente circular suave
      ctx.save();
      for (var i = 0; i < this.trail.length; i++) {
         var p = this.trail[i];
         var radius = p.tamanho;
         // gradiente radial para cada partícula
         var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius * 4);
         g.addColorStop(0, 'rgba(255,180,0,' + (p.alpha * 0.9) + ')');
         g.addColorStop(0.4, 'rgba(255,90,0,' + (p.alpha * 0.6) + ')');
         g.addColorStop(1, 'rgba(0,0,0,0)');
         ctx.fillStyle = g;
         ctx.beginPath();
         ctx.arc(p.x, p.y, radius * 3, 0, Math.PI * 2);
         ctx.fill();
      }
      ctx.restore();

      // Desenha o corpo do tiro com glow/gradiente
      ctx.save();
      // Glow: sombra fora do tiro
      ctx.shadowColor = 'rgba(255, 140, 0, 0.9)';
      ctx.shadowBlur = 14;

      // Gradiente linear no corpo do tiro (de cima pra baixo)
      var gx = this.x;
      var gy = this.y;
      var gw = this.largura;
      var gh = this.altura;
      var grad = ctx.createLinearGradient(gx, gy, gx, gy + gh);
      grad.addColorStop(0, '#ffffff');          // ponta brilhante
      grad.addColorStop(0.3, this.cor);         // corpo
      grad.addColorStop(1, '#990000');          // base escura

      ctx.fillStyle = grad;

      // Retângulo arredondado (mente um projétil estilizado)
      var r = Math.min(6, this.largura); // raio de arredondamento
      var x = this.x, y = this.y, w = this.largura, h = this.altura;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.fill();

      // Ponta mais brilhante (triângulo apontando na direção Y negativa)
      ctx.fillStyle = 'rgba(255,230,150,0.9)';
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y - (h * 0.18)); // leve ponta à frente
      ctx.lineTo(x + w * 0.9, y + h * 0.25);
      ctx.lineTo(x + w * 0.1, y + h * 0.25);
      ctx.closePath();
      ctx.fill();

      // Sutileza: contorno fino
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.restore();
   },

   retangulosColisao: function() {
      return [
         {x: this.x, y: this.y, largura: this.largura, altura: this.altura}
      ];
   },

   colidiuCom: function(outro) {
      // Deixe vazio ou adicione efeitos se colidir
      // opcional: gerar pequena explosão visual (não sonora) ao colidir
      // por enquanto, mantemos vazio para não tocar som.
   }
};
